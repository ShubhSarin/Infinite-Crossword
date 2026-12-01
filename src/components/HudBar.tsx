import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCheck,
  Compass,
  Crown,
  Heart,
  Lightbulb,
  MoreHorizontal,
  PlayCircle,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '../hooks/useChillTimer';
import { getEditorialRank, MAX_LIVES } from '../services/economy';

interface HudBarProps {
  activeSeconds: number;
  isPaused: boolean;
  solvedCount: number;
  totalWords: number;
  activeStars: number;
  lives: number;
  hintTokens: number;
  isPro: boolean;
  isDailyMode: boolean;
  dailyStreak: number;
  soundEnabled: boolean;
  adLoading: boolean;
  onGoHome: () => void;
  onRevealLetter: () => void;
  onCheckBoard: () => void;
  onToggleDaily: () => void;
  onToggleSound: () => void;
  onOpenStore: () => void;
  onOpenShare: () => void;
  onRecenter: () => void;
  onNewBoard: () => void;
}

export function HudBar({
  activeSeconds,
  isPaused,
  solvedCount,
  totalWords,
  lives,
  hintTokens,
  isPro,
  isDailyMode,
  soundEnabled,
  adLoading,
  onGoHome,
  onRevealLetter,
  onCheckBoard,
  onToggleDaily,
  onToggleSound,
  onOpenStore,
  onOpenShare,
  onRecenter,
  onNewBoard,
}: HudBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const useAdForHint = hintTokens <= 0 && !isPro;
  const rank = getEditorialRank(solvedCount);

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button className="hud-btn hud-icon-btn" onClick={onGoHome} aria-label="Home">
          <ArrowLeft size={15} />
        </button>
        <span className="hud-hearts" aria-label={`${lives} of ${MAX_LIVES} lives`}>
          {Array.from({ length: MAX_LIVES }).map((_, i) => (
            <Heart
              key={i}
              size={13}
              color="var(--error)"
              fill={i < lives ? 'var(--error)' : 'none'}
              opacity={i < lives ? 1 : 0.3}
            />
          ))}
        </span>
        <span className="hud-dot">·</span>
        <span className={`hud-stat ${isPaused ? 'muted' : ''}`}>
          {formatDuration(activeSeconds)}
        </span>
        <span className="hud-dot">·</span>
        <span className="hud-stat">
          {solvedCount}/{totalWords}
        </span>
      </div>

      <div className="top-bar-right">
        <button
          className={`hud-btn ${useAdForHint ? 'hud-btn-ad' : ''}`}
          onClick={onRevealLetter}
          disabled={adLoading}
        >
          {useAdForHint ? <PlayCircle size={14} /> : <Lightbulb size={14} color="var(--star)" />}
          <span>{adLoading ? '…' : useAdForHint ? 'Hint' : `Hint (${hintTokens})`}</span>
        </button>

        <button className="hud-btn hud-icon-btn" onClick={onOpenStore} aria-label="Packs & Themes">
          <Crown size={15} color="var(--star)" />
        </button>

        <div className="menu-anchor">
          <button
            className="hud-btn hud-icon-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="More options"
          >
            <MoreHorizontal size={16} />
          </button>

          {menuOpen && (
            <>
              <div className="menu-scrim" onClick={() => setMenuOpen(false)} />
              <div className="menu-popover">
                <div className="menu-rank">
                  <span>{rank}</span>
                  <span>{isDailyMode ? 'Daily' : 'Endless'}</span>
                </div>
                <button
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleDaily();
                  }}
                >
                  <Calendar size={14} />
                  {isDailyMode ? 'Switch to Endless' : 'Play Daily Seed'}
                </button>
                <button
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onCheckBoard();
                  }}
                >
                  <CheckCheck size={14} />
                  Check Board
                </button>
                <button
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenShare();
                  }}
                >
                  <Share2 size={14} />
                  Share Clipping
                </button>
                <button
                  className="menu-item"
                  onClick={() => {
                    onToggleSound();
                  }}
                >
                  {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  {soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
                </button>
                <button
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onRecenter();
                  }}
                >
                  <Compass size={14} />
                  Recenter Board
                </button>
                <button
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onNewBoard();
                  }}
                >
                  <RotateCcw size={14} />
                  New Board
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
