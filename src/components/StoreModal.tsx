import { useEffect, useState } from 'react';
import { Check, Crown, Lock, Palette, PlayCircle, Sparkles, X } from 'lucide-react';
import type { BoardThemeId, PlayerProfile, ProductId } from '../services/economy';
import { fetchLocalizedPrices, getInitialPrices, type LocalizedPrices } from '../services/pricing';

interface StoreModalProps {
  profile: PlayerProfile;
  adLoading: boolean;
  onClose: () => void;
  onSelectTheme: (theme: BoardThemeId) => void;
  onPurchase: (productId: ProductId) => void;
  onWatchAdForHint: () => void;
}

const THEMES: Array<{ id: BoardThemeId; name: string; pro: boolean; swatch: string }> = [
  { id: 'broadsheet', name: 'Broadsheet', pro: false, swatch: '#F7F4EE' },
  { id: 'study', name: 'Late-Night Study', pro: false, swatch: '#141311' },
  { id: 'sepia', name: 'Sepia', pro: true, swatch: '#EFE4D0' },
  { id: 'forest', name: 'Forest', pro: true, swatch: '#0F1F18' },
];

export function StoreModal({
  profile,
  adLoading,
  onClose,
  onSelectTheme,
  onPurchase,
  onWatchAdForHint,
}: StoreModalProps) {
  const [prices, setPrices] = useState<LocalizedPrices>(getInitialPrices);

  useEffect(() => {
    let active = true;
    fetchLocalizedPrices().then((p) => {
      if (active) setPrices(p);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Crown size={18} color="var(--star)" />
            <h2 className="editorial-heading">Themes &amp; Chill Pass</h2>
          </div>
          <button className="hud-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="modal-section">
          <div className="modal-label">
            <Palette size={13} /> Board Themes
          </div>
          <div className="theme-row">
            {THEMES.map((t) => {
              const locked = t.pro && !profile.isPro;
              return (
                <button
                  key={t.id}
                  className={`theme-chip ${profile.activeTheme === t.id ? 'selected' : ''}`}
                  onClick={() => (locked ? onPurchase('chill_pass_lifetime') : onSelectTheme(t.id))}
                >
                  <span className="theme-swatch" style={{ background: t.swatch }} />
                  <span>{t.name}</span>
                  {locked && <Lock size={11} />}
                  {profile.activeTheme === t.id && <Check size={12} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="modal-section">
          <div className="modal-label">
            <Sparkles size={13} /> Hints, Gems &amp; Chill Pass ({profile.hintTokens} hints · {profile.gems} gems)
          </div>

          {!profile.isPro ? (
            <button
              className="pro-banner"
              onClick={() => onPurchase('chill_pass_lifetime')}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Chill Pass — Lifetime Pro</div>
                <div style={{ fontSize: 12, opacity: 0.82 }}>
                  No ads · All Themes · +25 Hints &amp; +150 Gems
                </div>
              </div>
              <span className="badge star" style={{ fontSize: 13 }}>{prices.chillPass}</span>
            </button>
          ) : (
            <div className="pro-banner active">
              <div style={{ fontWeight: 700, fontSize: 14 }}>Chill Pass Active</div>
              <span className="badge solved">Pro Unlocked</span>
            </div>
          )}

          <div className="modal-grid-3" style={{ marginTop: 10 }}>
            <button className="option-card" onClick={onWatchAdForHint} disabled={adLoading}>
              <PlayCircle size={15} color="var(--star)" />
              <div className="option-title">+1 Hint</div>
              <div className="option-sub">{adLoading ? 'Loading…' : 'Watch Ad'}</div>
            </button>
            <button className="option-card" onClick={() => onPurchase('gems_100')}>
              <div className="option-title">+100 Gems</div>
              <div className="option-sub">{prices.gems100}</div>
            </button>
            <button className="option-card" onClick={() => onPurchase('hints_50')}>
              <div className="option-title">+50 Hints</div>
              <div className="option-sub">{prices.hints50}</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
