import { ArrowLeftRight, CloudRain, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface OnboardingModalProps {
  onStart: () => void;
}

export function OnboardingModal({ onStart }: OnboardingModalProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onStart()}>
      <DialogContent className="max-w-md rounded-3xl border-border bg-card p-6 text-card-foreground">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-bold">
            Inside the Word Garden
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Three quiet rules to keep your garden growing.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-rain">
              <ArrowLeftRight className="size-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-foreground">Tap to type, tap again to flip</div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Tap any intersection square twice (or press Space) to switch between Across and Down.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-jade">
              <CloudRain className="size-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-foreground">Hidden frontiers bloom by surprise</div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Frontier words are never marked beforehand. Complete one accurately and new intersecting branches sprout right off the edge.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-blossom">
              <RefreshCw className="size-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-foreground">Three clues for every word</div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Tap the 1/3 button in the Clue Dock anytime for a fresh angle before spending a Hint token.
              </p>
            </div>
          </div>
        </div>

        <Button
          size="lg"
          onClick={onStart}
          className="h-11 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Start Growing
        </Button>
      </DialogContent>
    </Dialog>
  );
}
