import type { BoardState } from '../engine/types';

interface MinimapProps {
  board: BoardState;
  activeCell: { x: number; y: number } | null;
  onJumpTo: (x: number, y: number) => void;
}

export function Minimap({ board, activeCell, onJumpTo }: MinimapProps) {
  const cells = Array.from(board.cells.values());
  if (cells.length === 0) return null;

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
  const size = 112;
  const scale = size / Math.max(spanX, spanY);
  const offsetX = (size - spanX * scale) / 2;
  const offsetY = (size - spanY * scale) / 2;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const gx = Math.round((px - offsetX) / scale + minX - pad);
    const gy = Math.round((py - offsetY) / scale + minY - pad);
    onJumpTo(gx, gy);
  };

  return (
    <div className="minimap-card" title="Tap minimap to jump">
      <svg width={size} height={size} onClick={handleClick} style={{ display: 'block', cursor: 'pointer' }}>
        {cells.map((c) => {
          const allSolved = c.wordIds.every((wid) => board.words.get(wid)?.solved);
          const isActive = activeCell?.x === c.x && activeCell?.y === c.y;
          const x = offsetX + (c.x - minX + pad) * scale;
          const y = offsetY + (c.y - minY + pad) * scale;
          const w = Math.max(2.5, scale * 0.85);
          const fill = isActive ? '#6366f1' : allSolved ? '#10b981' : '#64748b';
          return <rect key={`${c.x},${c.y}`} x={x} y={y} width={w} height={w} rx={1} fill={fill} />;
        })}
      </svg>
    </div>
  );
}
