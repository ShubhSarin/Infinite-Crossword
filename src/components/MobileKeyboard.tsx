import { ArrowLeftRight, Delete } from 'lucide-react';

interface MobileKeyboardProps {
  onLetter: (char: string) => void;
  onBackspace: () => void;
  onToggleDirection: () => void;
}

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export function MobileKeyboard({
  onLetter,
  onBackspace,
  onToggleDirection,
}: MobileKeyboardProps) {
  return (
    <div
      className="w-full max-w-xl rounded-2xl border border-border bg-card/95 p-2 shadow-lg backdrop-blur-md"
      role="group"
      aria-label="Crossword keyboard"
    >
      <div className="flex flex-col gap-1.5">
        {ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex justify-center gap-1">
            {rowIdx === 2 && (
              <button
                type="button"
                onClick={onToggleDirection}
                aria-label="Flip Across or Down"
                className="flex h-10 min-w-10 items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground transition-transform active:scale-95 active:bg-accent"
              >
                <ArrowLeftRight className="size-4" />
              </button>
            )}

            {row.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => onLetter(letter)}
                className="flex h-10 max-w-10 flex-1 items-center justify-center rounded-lg border border-border bg-key font-display text-sm font-semibold text-key-foreground transition-transform active:scale-95 active:bg-tile-word active:text-tile-word-foreground"
              >
                {letter}
              </button>
            ))}

            {rowIdx === 2 && (
              <button
                type="button"
                onClick={onBackspace}
                aria-label="Backspace"
                className="flex h-10 min-w-10 items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground transition-transform active:scale-95 active:bg-accent"
              >
                <Delete className="size-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
