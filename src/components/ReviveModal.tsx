import { Gem, HeartCrack, PlayCircle, RotateCcw } from 'lucide-react';
import { REVIVE_GEM_COST } from '../services/economy';

interface ReviveModalProps {
  solvedCount: number;
  gems: number;
  adLoading: boolean;
  onReviveWithAd: () => void;
  onReviveWithGems: () => void;
  onResetWorld: () => void;
}

export function ReviveModal({
  solvedCount,
  gems,
  adLoading,
  onReviveWithAd,
  onReviveWithGems,
  onResetWorld,
}: ReviveModalProps) {
  const canAffordGems = gems >= REVIVE_GEM_COST;

  return (
    <div className="modal-backdrop">
      <div className="modal-card revive-card">
        <div className="revive-icon">
          <HeartCrack size={28} color="var(--error)" />
        </div>
        <h2 className="editorial-heading" style={{ textAlign: 'center', marginBottom: 6 }}>
          Out of Lives
        </h2>
        <p className="revive-sub">
          Your current world ({solvedCount} {solvedCount === 1 ? 'word' : 'words'} solved) is about
          to be erased. Restore 3 lives to keep expanding.
        </p>

        <div className="revive-actions">
          <button
            className="landing-primary-btn"
            onClick={onReviveWithAd}
            disabled={adLoading}
          >
            <div className="landing-primary-top">
              <PlayCircle size={16} />
              <span>{adLoading ? 'Loading Ad…' : 'Watch Ad · Restore 3 Lives'}</span>
            </div>
          </button>

          <button
            className="landing-secondary-btn revive-gem-btn"
            onClick={onReviveWithGems}
            disabled={!canAffordGems}
          >
            <Gem size={15} color="var(--accent)" />
            <span>
              Spend {REVIVE_GEM_COST} Gems (You have {gems})
            </span>
          </button>

          <button className="revive-reset-btn" onClick={onResetWorld}>
            <RotateCcw size={13} />
            <span>Delete World &amp; Start Fresh</span>
          </button>
        </div>
      </div>
    </div>
  );
}
