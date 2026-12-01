import { ArrowRight, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PlacedWord } from '@/engine/types';

interface ClueBarProps {
  word: PlacedWord | null;
  onCycleClue: () => void;
  onNextUnsolved: () => void;
}

export function ClueBar({ word, onCycleClue, onNextUnsolved }: ClueBarProps) {
  if (!word) return null;

  const clue = word.clues[word.activeClueIdx] ?? word.clues[0];

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur-md">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {word.direction} · {word.text.length} letters
          </span>
          {word.solved && (
            <Badge
              variant="secondary"
              className="rounded-full bg-tile-solved/20 px-2 py-0 text-[11px] font-semibold text-jade"
            >
              Bloomed
            </Badge>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {word.clues.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCycleClue}
              title="Switch to an alternate clue (Alt+C)"
              className="h-7 gap-1 rounded-full border-border bg-secondary/70 px-2.5 text-xs font-semibold tabular-nums text-foreground hover:bg-accent"
            >
              <RefreshCw className="size-3" />
              <span>
                {word.activeClueIdx + 1}/{word.clues.length}
              </span>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={onNextUnsolved}
            title="Jump to next unsolved word (Tab)"
            aria-label="Next unsolved word"
            className="h-7 gap-1 rounded-full border-border bg-secondary/70 px-2.5 text-xs font-semibold text-foreground hover:bg-accent"
          >
            <span>Next</span>
            <ArrowRight className="size-3" />
          </Button>
        </div>
      </div>

      <p className="text-sm font-medium leading-snug text-foreground sm:text-base">{clue}</p>
    </div>
  );
}
