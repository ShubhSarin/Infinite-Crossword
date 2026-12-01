import { useLayoutEffect, useRef, useState } from 'react';
import { cellKey, getWordCells } from '@/engine/crosswordEngine';
import type { BoardState, PlacedWord } from '@/engine/types';
import { cn } from '@/lib/utils';

export const CELL_STEP = 52;

interface InfiniteBoardProps {
  board: BoardState;
  activeCell: { x: number; y: number } | null;
  activeWord: PlacedWord | null;
  pan: { x: number; y: number };
  zoom: number;
  onPanChange: (next: { x: number; y: number }) => void;
  onZoomChange: (next: number) => void;
  onCellClick: (x: number, y: number) => void;
  recentSpawnTimestamp: number;
  showCheckErrors: boolean;
  errorWordId: string | null;
}

export function InfiniteBoard({
  board,
  activeCell,
  activeWord,
  pan,
  zoom,
  onPanChange,
  onZoomChange,
  onCellClick,
  recentSpawnTimestamp,
  showCheckErrors,
  errorWordId,
}: InfiniteBoardProps) {
  const [dragging, setDragging] = useState(false);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    panX: number;
    panY: number;
    midX: number;
    midY: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (layerRef.current) {
      layerRef.current.style.transform = `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`;
    }
  }, [pan.x, pan.y, zoom]);

  const activeWordKeys = new Set<string>();
  if (activeWord) {
    for (const c of getWordCells(activeWord)) {
      activeWordKeys.add(cellKey(c.x, c.y));
    }
  }

  const errorWordKeys = new Set<string>();
  if (errorWordId) {
    const errWord = board.words.get(errorWordId);
    if (errWord) {
      for (const c of getWordCells(errWord)) {
        errorWordKeys.add(cellKey(c.x, c.y));
      }
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      pinchStartRef.current = null;
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
        moved: false,
      };
    } else if (pointersRef.current.size === 2) {
      dragStartRef.current = null;
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = e.currentTarget.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left - rect.width / 2;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top - rect.height / 2;
      pinchStartRef.current = { dist, zoom, panX: pan.x, panY: pan.y, midX, midY };
      setDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const start = pinchStartRef.current;
      if (start.dist > 0) {
        const nextZoom = Math.min(1.8, Math.max(0.45, start.zoom * (dist / start.dist)));
        const ratio = nextZoom / start.zoom;
        onZoomChange(nextZoom);
        onPanChange({
          x: start.midX - (start.midX - start.panX) * ratio,
          y: start.midY - (start.midY - start.panY) * ratio,
        });
      }
      return;
    }

    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) > 5) {
      start.moved = true;
      setDragging(true);
    }
    if (start.moved) {
      onPanChange({ x: start.panX + dx, y: start.panY + dy });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
      setDragging(false);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    const nextZoom = Math.min(1.8, Math.max(0.45, zoom * factor));
    if (nextZoom === zoom) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left - rect.width / 2;
    const my = e.clientY - rect.top - rect.height / 2;
    const ratio = nextZoom / zoom;

    onPanChange({
      x: mx - (mx - pan.x) * ratio,
      y: my - (my - pan.y) * ratio,
    });
    onZoomChange(nextZoom);
  };

  const cells = Array.from(board.cells.values());

  return (
    <div
      className={cn(
        'relative h-full w-full touch-none overflow-hidden bg-background garden-dots-bg',
        dragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    >
      <div ref={layerRef} className="board-world-layer">
        {cells.map((cell) => {
          const key = cellKey(cell.x, cell.y);
          const isActive = activeCell?.x === cell.x && activeCell?.y === cell.y;
          const inActiveWord = activeWordKeys.has(key);
          const allSolved = cell.wordIds.every((wid) => board.words.get(wid)?.solved);
          const isNewlySpawned =
            recentSpawnTimestamp > 0 &&
            cell.wordIds.some((wid) => board.words.get(wid)?.spawnedAt === recentSpawnTimestamp);

          const isWrong =
            showCheckErrors &&
            cell.userInput.length > 0 &&
            cell.userInput.toUpperCase() !== cell.letter;
          const isWordErrorFlash = errorWordKeys.has(key);

          return (
            <button
              key={key}
              type="button"
              ref={(el) => {
                if (el) {
                  el.style.left = `${cell.x * CELL_STEP}px`;
                  el.style.top = `${cell.y * CELL_STEP}px`;
                }
              }}
              aria-label={`Square ${cell.x}, ${cell.y}${cell.userInput ? `, ${cell.userInput}` : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (!dragging) onCellClick(cell.x, cell.y);
              }}
              className={cn(
                'absolute flex size-12 cursor-pointer items-center justify-center rounded-lg border font-display text-xl font-bold tracking-wide transition-colors duration-150',
                'border-tile-border bg-tile text-tile-foreground shadow-sm hover:border-ring/70',
                inActiveWord &&
                  !allSolved &&
                  'border-tile-word bg-tile-word text-tile-word-foreground',
                allSolved &&
                  'border-tile-solved bg-tile-solved text-tile-solved-foreground shadow-md',
                isActive &&
                  'z-10 border-2 border-primary bg-tile-cursor text-tile-cursor-foreground shadow-md',
                cell.revealed && !isActive && !allSolved && 'text-rain',
                (isWrong || isWordErrorFlash) &&
                  'border-2 border-destructive bg-destructive text-destructive-foreground',
                isWordErrorFlash && 'animate-tile-shake',
                isNewlySpawned && 'animate-tile-sprout',
              )}
            >
              {cell.userInput}
            </button>
          );
        })}
      </div>
    </div>
  );
}
