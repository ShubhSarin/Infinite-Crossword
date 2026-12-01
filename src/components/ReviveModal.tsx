import { useState } from 'react';
import { Gem, PlayCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { REVIVE_GEM_COST } from '@/services/economy';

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
  const [confirmReset, setConfirmReset] = useState(false);
  const canAffordGems = gems >= REVIVE_GEM_COST;

  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        className="max-w-sm rounded-3xl border-border bg-card p-6 text-center text-card-foreground"
      >
        <div className="mx-auto aspect-[3/2] w-44 overflow-hidden rounded-2xl border border-border bg-muted">
          <img
            src="/assets/garden-clearing.jpg"
            alt="Sleeping fox resting in the twilight garden"
            className="h-full w-full object-cover object-center"
          />
        </div>

        <DialogHeader className="items-center text-center">
          <DialogTitle className="font-display text-2xl font-bold">Out of Lives</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            Your {solvedCount}-{solvedCount === 1 ? 'word' : 'words'} garden is resting at the edge
            of the mist. Restore 3 hearts to keep growing.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2.5 pt-2">
          <Button
            size="lg"
            onClick={onReviveWithAd}
            disabled={adLoading}
            className="h-11 w-full rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <PlayCircle className="size-4" />
            <span>{adLoading ? 'Loading Ad…' : 'Watch Short Ad · Restore 3 Hearts'}</span>
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={onReviveWithGems}
            disabled={!canAffordGems}
            className="h-11 w-full rounded-full border-border bg-secondary/50 text-xs font-semibold text-foreground hover:bg-accent"
          >
            <Gem className="size-4 text-rain" />
            <span>
              Spend {REVIVE_GEM_COST} Gems ({gems} available)
            </span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              onResetWorld();
            }}
            className={
              confirmReset
                ? 'mt-1 text-xs font-semibold text-destructive hover:text-destructive'
                : 'mt-1 text-xs text-muted-foreground'
            }
          >
            <RotateCcw className="size-3.5" />
            <span>
              {confirmReset ? 'Tap once more to start a fresh garden' : 'Start a Fresh Garden'}
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
