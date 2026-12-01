import { useEffect, useState } from 'react';
import { Check, Crown, Gem, Lightbulb, Lock, PlayCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { BoardThemeId, PlayerProfile, ProductId } from '@/services/economy';
import { fetchLocalizedPrices, getInitialPrices, type LocalizedPrices } from '@/services/pricing';

interface StoreModalProps {
  profile: PlayerProfile;
  adLoading: boolean;
  onClose: () => void;
  onSelectTheme: (theme: BoardThemeId) => void;
  onPurchase: (productId: ProductId) => void;
  onWatchAdForHint: () => void;
}

const BIOMES: Array<{
  id: BoardThemeId;
  name: string;
  subtitle: string;
  pro: boolean;
  image: string;
}> = [
  {
    id: 'twilight',
    name: 'Twilight Rain',
    subtitle: 'Velvet sage',
    pro: false,
    image: '/assets/biome-twilight.jpg',
  },
  {
    id: 'meadow',
    name: 'Morning Meadow',
    subtitle: 'Sunlit dew',
    pro: false,
    image: '/assets/biome-meadow.jpg',
  },
  {
    id: 'fox',
    name: 'Fox Hollow',
    subtitle: 'Autumn hearth',
    pro: true,
    image: '/assets/biome-fox.jpg',
  },
  {
    id: 'moonwake',
    name: 'Moonwake Pond',
    subtitle: 'Midnight lily',
    pro: true,
    image: '/assets/biome-moonwake.jpg',
  },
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
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto rounded-3xl border-border bg-card p-5 text-card-foreground sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="flex items-center gap-2 font-display text-xl font-bold">
            <Crown className="size-5 text-jade" />
            <span>Garden Biomes &amp; Chill Pass</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {profile.hintTokens} hints · {profile.gems} gems available
          </DialogDescription>
        </DialogHeader>

        {/* 4 Seasonal Biome Cards */}
        <div className="grid grid-cols-2 gap-3">
          {BIOMES.map((biome) => {
            const locked = biome.pro && !profile.isPro;
            const selected = profile.activeTheme === biome.id;

            return (
              <button
                key={biome.id}
                type="button"
                onClick={() =>
                  locked ? onPurchase('chill_pass_lifetime') : onSelectTheme(biome.id)
                }
                className={cn(
                  'group flex flex-col overflow-hidden rounded-2xl border text-left transition-all',
                  selected
                    ? 'border-jade ring-1 ring-jade'
                    : 'border-border hover:border-foreground/40',
                )}
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted">
                  <img
                    src={biome.image}
                    alt={`${biome.name} garden biome artwork`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute top-2 right-2">
                    {selected ? (
                      <span className="flex size-6 items-center justify-center rounded-full bg-tile-solved text-tile-solved-foreground shadow">
                        <Check className="size-3.5" />
                      </span>
                    ) : locked ? (
                      <span className="flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm">
                        <Lock className="size-3" />
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 bg-secondary/50 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate font-display text-xs font-bold text-foreground">
                      {biome.name}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {biome.subtitle}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <Separator className="bg-border" />

        {/* Chill Pass Lifetime */}
        {!profile.isPro ? (
          <Button
            size="lg"
            onClick={() => onPurchase('chill_pass_lifetime')}
            className="h-auto w-full justify-between rounded-2xl bg-primary px-4 py-3.5 text-left text-primary-foreground hover:bg-primary/90"
          >
            <div className="space-y-0.5">
              <div className="font-display text-sm font-bold">Chill Pass · Lifetime</div>
              <div className="text-xs opacity-80">
                Zero ads · All 4 Biomes · +25 Hints &amp; +150 Gems
              </div>
            </div>
            <Badge className="shrink-0 rounded-full bg-background/15 px-3 py-1 text-xs font-bold tabular-nums text-primary-foreground">
              {prices.chillPass}
            </Badge>
          </Button>
        ) : (
          <div className="flex items-center justify-between rounded-2xl border border-jade/40 bg-tile-solved/15 px-4 py-3 text-xs font-semibold text-jade">
            <span>Chill Pass Lifetime Active</span>
            <Badge variant="secondary" className="rounded-full bg-tile-solved/25 text-jade">
              Unlocked
            </Badge>
          </div>
        )}

        {/* Hint & Gem Packs */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            disabled={adLoading}
            onClick={onWatchAdForHint}
            className="h-auto flex-col items-center gap-1 rounded-2xl border-border bg-secondary/40 py-3 hover:bg-accent"
          >
            <PlayCircle className="size-4 text-rain" />
            <span className="font-display text-xs font-bold">+1 Hint</span>
            <span className="text-[11px] text-muted-foreground">
              {adLoading ? 'Loading…' : 'Watch Ad'}
            </span>
          </Button>

          <Button
            variant="outline"
            onClick={() => onPurchase('gems_100')}
            className="h-auto flex-col items-center gap-1 rounded-2xl border-border bg-secondary/40 py-3 hover:bg-accent"
          >
            <Gem className="size-4 text-rain" />
            <span className="font-display text-xs font-bold">+100 Gems</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">{prices.gems100}</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => onPurchase('hints_50')}
            className="h-auto flex-col items-center gap-1 rounded-2xl border-border bg-secondary/40 py-3 hover:bg-accent"
          >
            <Lightbulb className="size-4 text-jade" />
            <span className="font-display text-xs font-bold">+50 Hints</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">{prices.hints50}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
