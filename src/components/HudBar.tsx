import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCheck,
  Compass,
  Flame,
  Gem,
  Heart,
  Lightbulb,
  MoreHorizontal,
  Palette,
  PlayCircle,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { formatDuration } from '@/hooks/useChillTimer';
import { getEditorialRank, MAX_LIVES } from '@/services/economy';

interface HudBarProps {
  activeSeconds: number;
  isPaused: boolean;
  solvedCount: number;
  totalWords: number;
  lives: number;
  gems: number;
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
  gems,
  hintTokens,
  isPro,
  isDailyMode,
  dailyStreak,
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
  const [confirmReset, setConfirmReset] = useState(false);
  const useAdForHint = hintTokens <= 0 && !isPro;
  const rank = getEditorialRank(solvedCount);

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 border-b border-border bg-background/90 px-3 py-2.5 backdrop-blur-md sm:px-4">
      {/* Left: Back + Streamlined Status Pills */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={onGoHome}
          aria-label="Back to Home"
          className="size-8 shrink-0 rounded-full border-border bg-card/80 text-foreground hover:bg-accent"
        >
          <ArrowLeft className="size-4" />
        </Button>

        <Badge
          variant="outline"
          aria-label={`${lives} of ${MAX_LIVES} hearts`}
          className="gap-1 rounded-full border-border bg-card/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground"
        >
          <Heart className="size-3.5 fill-blossom text-blossom" />
          <span>{lives}</span>
        </Badge>

        <Badge
          variant="outline"
          className="hidden gap-1 rounded-full border-border bg-card/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-muted-foreground sm:inline-flex"
        >
          <Flame className="size-3.5 text-blossom" />
          <span>{dailyStreak}d</span>
        </Badge>

        <Badge
          variant="outline"
          className="gap-1 rounded-full border-border bg-card/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground"
        >
          <Gem className="size-3.5 text-rain" />
          <span>{gems}</span>
        </Badge>

        <span className="hidden text-xs font-medium tabular-nums text-muted-foreground md:inline">
          {solvedCount}/{totalWords} words
        </span>
      </div>

      {/* Right: Hint + Overflow Menu */}
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={onRevealLetter}
          disabled={adLoading}
          className={
            useAdForHint
              ? 'h-8 gap-1.5 rounded-full border-blossom/60 bg-card/80 px-3 text-xs font-semibold text-blossom hover:bg-accent'
              : 'h-8 gap-1.5 rounded-full border-border bg-card/80 px-3 text-xs font-semibold text-foreground hover:bg-accent'
          }
        >
          {useAdForHint ? (
            <PlayCircle className="size-3.5 text-blossom" />
          ) : (
            <Lightbulb className="size-3.5 text-rain" />
          )}
          <span className="tabular-nums">
            {adLoading ? 'Ad…' : useAdForHint ? 'Ad Hint' : isPro ? 'Hint ∞' : `Hint (${hintTokens})`}
          </span>
        </Button>

        <Popover
          open={menuOpen}
          onOpenChange={(open) => {
            setMenuOpen(open);
            if (!open) setConfirmReset(false);
          }}
        >
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="More options"
              className="size-8 rounded-full border-border bg-card/80 text-foreground hover:bg-accent"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </PopoverTrigger>

          <PopoverContent
            align="end"
            className="w-56 rounded-2xl border-border bg-popover p-2 text-popover-foreground shadow-xl"
          >
            <div className="flex items-center justify-between px-2.5 py-1.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{rank}</span>
              <span className={isPaused ? 'tabular-nums opacity-60' : 'tabular-nums'}>
                {formatDuration(activeSeconds)} · {solvedCount}/{totalWords}
              </span>
            </div>

            <Separator className="my-1.5 bg-border" />

            <div className="flex flex-col gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2.5 rounded-xl text-xs font-medium"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenStore();
                }}
              >
                <Palette className="size-3.5 text-jade" />
                <span>Biomes &amp; Chill Pass</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2.5 rounded-xl text-xs font-medium"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleDaily();
                }}
              >
                <Calendar className="size-3.5 text-rain" />
                <span>{isDailyMode ? 'Switch to Endless' : 'Play Daily Seed'}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2.5 rounded-xl text-xs font-medium"
                onClick={() => {
                  setMenuOpen(false);
                  onCheckBoard();
                }}
              >
                <CheckCheck className="size-3.5 text-muted-foreground" />
                <span>Check Board</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2.5 rounded-xl text-xs font-medium"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenShare();
                }}
              >
                <Share2 className="size-3.5 text-muted-foreground" />
                <span>Share Postcard</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2.5 rounded-xl text-xs font-medium"
                onClick={onToggleSound}
              >
                {soundEnabled ? (
                  <Volume2 className="size-3.5 text-muted-foreground" />
                ) : (
                  <VolumeX className="size-3.5 text-muted-foreground" />
                )}
                <span>{soundEnabled ? 'Mute Chimes' : 'Unmute Chimes'}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2.5 rounded-xl text-xs font-medium"
                onClick={() => {
                  setMenuOpen(false);
                  onRecenter();
                }}
              >
                <Compass className="size-3.5 text-muted-foreground" />
                <span>Recenter Board</span>
              </Button>
            </div>

            <Separator className="my-1.5 bg-border" />

            <Button
              variant="ghost"
              size="sm"
              className={
                confirmReset
                  ? 'w-full justify-start gap-2.5 rounded-xl text-xs font-semibold text-destructive hover:text-destructive'
                  : 'w-full justify-start gap-2.5 rounded-xl text-xs font-medium text-muted-foreground'
              }
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  return;
                }
                setConfirmReset(false);
                setMenuOpen(false);
                onNewBoard();
              }}
            >
              <RotateCcw className="size-3.5" />
              <span>{confirmReset ? 'Tap again to reset garden' : 'Plant Fresh Garden'}</span>
            </Button>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
