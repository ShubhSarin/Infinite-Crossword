import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { BoardState } from '@/engine/types';
import { formatDuration } from '@/hooks/useChillTimer';
import { getEditorialRank } from '@/services/economy';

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

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--background').trim();
    const ink = styles.getPropertyValue('--foreground').trim();
    const muted = styles.getPropertyValue('--muted-foreground').trim();
    const solvedColor = styles.getPropertyValue('--tile-solved').trim();
    const rainColor = styles.getPropertyValue('--rain').trim();
    const borderColor = styles.getPropertyValue('--border').trim();

    const W = 640;
    const H = 400;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    ctx.fillStyle = ink;
    ctx.font = '700 24px "Quicksand", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Infinite Crossword', W / 2, 60);

    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    ctx.fillStyle = muted;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${isDailyMode ? 'DAILY SEED' : 'ENDLESS GARDEN'}  ·  ${dateStr.toUpperCase()}  ·  ${rank.toUpperCase()}`,
      W / 2,
      82,
    );

    const cells = Array.from(board.cells.values());
    if (cells.length > 0) {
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
      const boxW = W - 100;
      const boxH = 210;
      const spanX = Math.max(1, maxX - minX + 1);
      const spanY = Math.max(1, maxY - minY + 1);
      const scale = Math.min(boxW / spanX, boxH / spanY, 22);
      const ox = (W - spanX * scale) / 2;
      const oy = 104 + (boxH - spanY * scale) / 2;

      for (const c of cells) {
        const solved = c.wordIds.every((wid) => board.words.get(wid)?.solved);
        ctx.fillStyle = solved ? solvedColor : rainColor;
        ctx.globalAlpha = solved ? 1 : 0.35;
        ctx.beginPath();
        ctx.arc(
          ox + (c.x - minX) * scale + scale / 2,
          oy + (c.y - minY) * scale + scale / 2,
          Math.max(3, scale * 0.32),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = ink;
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${board.solvedCount}/${board.words.size} WORDS   ·   ${formatDuration(activeSeconds)}   ·   ${pace.toUpperCase()}   ·   ${dailyStreak}D STREAK`,
      W / 2,
      354,
    );
  }, [board, activeSeconds, dailyStreak, isDailyMode, pace, rank]);

  const summaryText = `Infinite Crossword (${isDailyMode ? 'Daily Seed' : 'Endless Garden'}) — ${board.solvedCount} words bloomed · ${formatDuration(activeSeconds)} · ${dailyStreak}d streak · Rank: ${rank}`;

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
    link.download = 'infinite-crossword-postcard.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-3xl border-border bg-card p-5 text-card-foreground sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="flex items-center gap-2 font-display text-xl font-bold">
            <Share2 className="size-5 text-rain" />
            <span>Share Garden Postcard</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Spoiler-free constellation snapshot of your current garden.
          </DialogDescription>
        </DialogHeader>

        <canvas
          ref={canvasRef}
          className="w-full rounded-2xl border border-border bg-background"
        />

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button
            variant="outline"
            onClick={handleCopy}
            className="rounded-full border-border bg-secondary/60 text-xs font-semibold"
          >
            {copied ? <Check className="size-4 text-jade" /> : <Copy className="size-4" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </Button>
          <Button
            onClick={handleDownload}
            className="rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Download className="size-4" />
            <span>Save Postcard</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
