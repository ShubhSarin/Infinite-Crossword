import { Calendar, Crown, Flame, Gem, Heart, Play } from 'lucide-react';
import { getEditorialRank, MAX_LIVES, type PlayerProfile } from '../services/economy';

interface LandingPageProps {
  profile: PlayerProfile;
  solvedCount: number;
  totalWords: number;
  lives: number;
  onPlayEndless: () => void;
  onPlayDaily: () => void;
  onOpenStore: () => void;
}

export function LandingPage({
  profile,
  solvedCount,
  totalWords,
  lives,
  onPlayEndless,
  onPlayDaily,
  onOpenStore,
}: LandingPageProps) {
  const rank = getEditorialRank(solvedCount);
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const hasProgress = solvedCount > 0;

  return (
    <main className="landing-page">
      <div className="landing-sheet">
        <div className="landing-masthead">
          <div className="landing-kicker">{dateStr}</div>
          <h1 className="landing-title">The Infinite Crossword</h1>
          <p className="landing-subtitle">
            An endless broadsheet puzzle that grows with every word you solve.
          </p>
        </div>

        <div className="landing-stats-strip" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="landing-stat">
            <span className="landing-stat-label">Rank</span>
            <span className="landing-stat-val">{rank}</span>
          </div>
          <div className="landing-stat">
            <span className="landing-stat-label">Gems</span>
            <span className="landing-stat-val">
              <Gem size={13} color="var(--accent)" /> {profile.gems}
            </span>
          </div>
          <div className="landing-stat">
            <span className="landing-stat-label">Streak</span>
            <span className="landing-stat-val">
              <Flame size={13} color="var(--accent)" /> {profile.dailyStreak}d
            </span>
          </div>
        </div>

        <div className="landing-actions">
          <button className="landing-primary-btn" onClick={onPlayEndless}>
            <div className="landing-primary-top">
              <Play size={16} fill="currentColor" />
              <span>{hasProgress ? 'Continue Current World' : 'Start New World'}</span>
            </div>
            <div className="landing-primary-meta">
              <span>
                {solvedCount}/{totalWords} words solved
              </span>
              <span className="landing-hearts" aria-label={`${lives} of ${MAX_LIVES} lives`}>
                {Array.from({ length: MAX_LIVES }).map((_, i) => (
                  <Heart
                    key={i}
                    size={12}
                    fill={i < lives ? 'currentColor' : 'none'}
                    opacity={i < lives ? 1 : 0.35}
                  />
                ))}
              </span>
            </div>
          </button>

          <div className="landing-secondary-row">
            <button className="landing-secondary-btn" onClick={onPlayDaily}>
              <Calendar size={15} />
              <span>Daily Edition</span>
            </button>
            <button className="landing-secondary-btn" onClick={onOpenStore}>
              <Crown size={15} color="var(--star)" />
              <span>Themes &amp; Shop</span>
            </button>
          </div>
        </div>

        <div className="landing-rules">
          <div className="landing-rule">
            <strong>Endless Frontier</strong> — Hidden words unfurl new branches of the board when solved.
          </div>
          <div className="landing-rule">
            <strong>Three Lives</strong> — Filling a word with a mistake costs a heart. Survive with Gems or an Ad before your world resets.
          </div>
          <div className="landing-rule">
            <strong>Alternate Clues</strong> — Tap the clue counter anytime for a fresh angle, or earn Gems with every solve.
          </div>
        </div>
      </div>
    </main>
  );
}
