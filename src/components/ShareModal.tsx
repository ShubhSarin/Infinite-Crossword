import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import type { BoardState } from '../engine/types';
import { formatDuration } from '../hooks/useChillTimer';
import { getEditorialRank } from '../services/economy';

interface ShareModalProps {
  board: BoardState;
  activeSeconds: number;
  dailyStreak: number;
  isDailyMode: boolean;
  onClose: () => void;
}

export function ShareModal({
  board,
  activeSeconds,
  dailyStreak,
  isDailyMode,
  onClose,
}: ShareModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  const rank = getEditorialRank(board.solvedCount);
  const pace =
    board.solvedCount > 0
      ? `${(activeSeconds / 60 / board.solvedCount).toFixed(1)} min/word`
      : '—';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 400;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#1A1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 22);
    ctx.lineTo(W - 28, 22);
    ctx.stroke();

    ctx.fillStyle = '#1A1917';
    ctx.font = '700 26px "Newsreader", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE INFINITE CROSSWORD', W / 2, 54);

    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    ctx.fillStyle = '#5E584F';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${isDailyMode ? 'DAILY EDITION' : 'ENDLESS EDITION'}  ·  ${dateStr.toUpperCase()}  ·  RANK: ${rank.toUpperCase()}`,
      W / 2,
      74,
    );

    ctx.strokeStyle = '#D8D2C5';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, 86);
    ctx.lineTo(W - 28, 86);
    ctx.stroke();

    const cells = Array.from(board.cells.values());
    if (cells.length > 0) {
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const c of cells) {
        if (c.x < minX) minX = c.x;
        if (c.x > maxX) maxX = c.x;
        if (c.y < minY) minY = c.y;
        if (c.y > maxY) maxY = c.y;
      }
      const boxW = W - 80;
      const boxH = 220;
      const spanX = Math.max(1, maxX - minX + 1);
      const spanY = Math.max(1, maxY - minY + 1);
      const scale = Math.min(boxW / spanX, boxH / spanY, 22);
      const ox = (W - spanX * scale) / 2;
      const oy = 104 + (boxH - spanY * scale) / 2;

      for (const c of cells) {
        const solved = c.wordIds.every((wid) => board.words.get(wid)?.solved);
        ctx.fillStyle = solved ? '#2F5D50' : '#D8D2C5';
        ctx.fillRect(
          ox + (c.x - minX) * scale,
          oy + (c.y - minY) * scale,
          Math.max(3, scale - 2),
          Math.max(3, scale - 2),
        );
      }
    }

    ctx.strokeStyle = '#D8D2C5';
    ctx.beginPath();
    ctx.moveTo(28, 344);
    ctx.lineTo(W - 28, 344);
    ctx.stroke();

    ctx.fillStyle = '#1A1917';
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `SOLVED ${board.solvedCount}/${board.words.size}   ·   TIME ${formatDuration(activeSeconds)}   ·   PACE ${pace}   ·   STREAK ${dailyStreak}D`,
      W / 2,
      370,
    );
  }, [board, activeSeconds, dailyStreak, isDailyMode, pace, rank]);

  const summaryText = `The Infinite Crossword (${isDailyMode ? 'Daily' : 'Endless'}) — ${board.solvedCount} words solved · ${formatDuration(activeSeconds)} (${pace}) · Rank: ${rank}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'infinite-crossword-clipping.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Share2 size={16} color="var(--accent)" />
            <h2 className="editorial-heading">Share Clipping</h2>
          </div>
          <button className="hud-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <canvas
          ref={canvasRef}
          style={{ width: '100%', borderRadius: 6, border: '1px solid var(--border)', marginBottom: 14 }}
        />

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="hud-btn" onClick={handleCopy}>
            {copied ? <Check size={14} color="var(--solved)" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy Summary'}
          </button>
          <button className="hud-btn hud-btn-ad" onClick={handleDownload}>
            <Download size={14} />
            Save Clipping PNG
          </button>
        </div>
      </div>
    </div>
  );
}
