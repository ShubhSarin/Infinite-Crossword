import { ArrowRight, RefreshCw } from 'lucide-react';
import type { PlacedWord } from '../engine/types';

interface ClueBarProps {
  word: PlacedWord | null;
  onCycleClue: () => void;
  onNextUnsolved: () => void;
}

export function ClueBar({ word, onCycleClue, onNextUnsolved }: ClueBarProps) {
  if (!word) return null;

  const clue = word.clues[word.activeClueIdx] ?? word.clues[0];

  return (
    <div className="clue-dock">
      <div className="clue-header-row">
        <div className="clue-meta">
          <span>
            {word.direction} · {word.text.length} letters
          </span>
          {word.solved && <span className="clue-solved-tag">· solved</span>}
        </div>

        <div className="clue-header-actions">
          {word.clues.length > 1 && (
            <button
              className="clue-alt-btn"
              onClick={onCycleClue}
              title="Switch to an alternate clue (Alt+C)"
            >
              <RefreshCw size={12} />
              <span>
                {word.activeClueIdx + 1}/{word.clues.length}
              </span>
            </button>
          )}
          <button
            className="clue-alt-btn"
            onClick={onNextUnsolved}
            title="Jump to next unsolved word (Tab)"
            aria-label="Next unsolved word"
          >
            <span>Next</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

      <div className="clue-text">{clue}</div>
    </div>
  );
}
