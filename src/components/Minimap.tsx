import { useEffect, useRef } from 'react';
import type { BoardState } from '@/engine/types';

interface MinimapProps {
  board: BoardState;
  activeCell: { x: number; y: number } | null;
  onJumpTo: (x: number, y: number) => void;
}

export function Minimap({ board, activeCell, onJumpTo }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boundsRef = useRef({ minX: 0, minY: 0, offsetX: 0, offsetY: 0, scale: 1, pad: 2 });

  const cells = Array.from(board.cells.values());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || cells.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 112;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const c of cells) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }

    const pad = 2;
    const spanX = Math.max(1, maxX - minX + 1 + pad * 2);
    const spanY = Math.max(1, maxY - minY + 1 + pad * 2);
    const scale = size / Math.max(spanX, spanY);
    const offsetX = (size - spanX * scale) / 2;
    const offsetY = (size - spanY * scale) / 2;
    boundsRef.current = { minX, minY, offsetX, offsetY, scale, pad };

    const styles = getComputedStyle(document.documentElement);
    const activeColor = styles.getPropertyValue('--tile-cursor').trim();
    const solvedColor = styles.getPropertyValue('--tile-solved').trim();
    const defaultColor = styles.getPropertyValue('--muted-foreground').trim();

    ctx.clearRect(0, 0, size, size);

    for (const c of cells) {
      const allSolved = c.wordIds.every((wid) => board.words.get(wid)?.solved);
      const isActive = activeCell?.x === c.x && activeCell?.y === c.y;
      const x = offsetX + (c.x - minX + pad) * scale;
      const y = offsetY + (c.y - minY + pad) * scale;
      const w = Math.max(2.5, scale * 0.82);
      ctx.fillStyle = isActive ? activeColor : allSolved ? solvedColor : defaultColor;
      ctx.globalAlpha = isActive || allSolved ? 1 : 0.45;
      ctx.fillRect(x, y, w, w);
    }
    ctx.globalAlpha = 1;
  }, [board, activeCell, cells]);

  if (cells.length === 0) return null;

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { minX, minY, offsetX, offsetY, scale, pad } = boundsRef.current;
    const gx = Math.round((px - offsetX) / scale + minX - pad);
    const gy = Math.round((py - offsetY) / scale + minY - pad);
    onJumpTo(gx, gy);
  };

  return (
    <div
      className="fixed right-4 bottom-28 z-10 hidden rounded-2xl border border-border bg-card/90 p-2 shadow-lg backdrop-blur-md md:block"
      title="Tap minimap to jump"
    >
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="block size-28 cursor-pointer rounded-lg"
      />
    </div>
  );
}
