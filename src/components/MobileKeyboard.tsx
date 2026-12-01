import { ArrowLeftRight, Delete, SkipForward } from 'lucide-react';

interface MobileKeyboardProps {
  onLetter: (char: string) => void;
  onBackspace: () => void;
  onToggleDirection: () => void;
  onNextWord: () => void;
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
  onNextWord,
}: MobileKeyboardProps) {
  return (
    <div className="mobile-keyboard" role="group" aria-label="Crossword keyboard">
      {ROWS.map((row, rowIdx) => (
        <div key={rowIdx} className="kb-row">
          {rowIdx === 2 && (
            <button
              type="button"
              className="kb-key kb-action"
              onClick={onToggleDirection}
              aria-label="Toggle direction"
            >
              <ArrowLeftRight size={16} />
            </button>
          )}
          {row.map((letter) => (
            <button
              key={letter}
              type="button"
              className="kb-key"
              onClick={() => onLetter(letter)}
            >
              {letter}
            </button>
          ))}
          {rowIdx === 2 && (
            <>
              <button
                type="button"
                className="kb-key kb-action"
                onClick={onBackspace}
                aria-label="Backspace"
              >
                <Delete size={17} />
              </button>
              <button
                type="button"
                className="kb-key kb-action"
                onClick={onNextWord}
                aria-label="Next word"
              >
                <SkipForward size={16} />
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
