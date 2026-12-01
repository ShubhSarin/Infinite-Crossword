interface OnboardingModalProps {
  onStart: () => void;
}

export function OnboardingModal({ onStart }: OnboardingModalProps) {
  return (
    <div className="modal-backdrop" onClick={onStart}>
      <div
        className="modal-card onboarding-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="onboarding-kicker">Welcome to</div>
        <h2 id="onboarding-title" className="onboarding-title">
          Infinite Crossword
        </h2>
        <p className="onboarding-lead">
          An endless broadsheet puzzle that grows with every word you solve.
        </p>

        <ul className="onboarding-list">
          <li>
            Tap any square to type; tap again to switch <strong>Across</strong> /{' '}
            <strong>Down</strong>.
          </li>
          <li>
            Hidden frontier words organically unfurl new branches of an endless board when solved.
          </li>
          <li>
            Tap the <span className="onboarding-chip">1/3</span> clue button anytime for an
            alternate clue, or use Hint tokens if stuck.
          </li>
        </ul>

        <button className="onboarding-start-btn" onClick={onStart}>
          Start Solving
        </button>
      </div>
    </div>
  );
}
