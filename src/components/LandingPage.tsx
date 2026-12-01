import { Calendar, Flame, Gem, Heart, Palette, Play, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getEditorialRank, MAX_LIVES, type PlayerProfile } from '@/services/economy';

interface LandingPageProps {
  profile: PlayerProfile;
  solvedCount: number;
  totalWords: number;
  lives: number;
  onPlayEndless: () => void;
  onPlayDaily: () => void;
  onOpenStore: () => void;
  onOpenGuide: () => void;
}

export function LandingPage({
  profile,
  solvedCount,
  totalWords,
  lives,
  onPlayEndless,
  onPlayDaily,
  onOpenStore,
  onOpenGuide,
}: LandingPageProps) {
  const rank = getEditorialRank(solvedCount);
  const hasProgress = solvedCount > 0;

  return (
    <main className="h-full w-full overflow-y-auto bg-background text-foreground garden-dots-bg">
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-between px-4 py-5 sm:px-8 sm:py-8">
        {/* Quiet Top Utility Bar */}
        <header className="flex items-center justify-between gap-3">
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground"
          >
            <Sparkles className="size-3.5 text-jade" />
            <span>{rank}</span>
          </Badge>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-border bg-card/80 px-3 py-1 text-xs font-semibold tabular-nums text-foreground"
            >
              <Flame className="size-3.5 text-blossom" />
              <span>{profile.dailyStreak}d</span>
            </Badge>
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-border bg-card/80 px-3 py-1 text-xs font-semibold tabular-nums text-foreground"
            >
              <Gem className="size-3.5 text-rain" />
              <span>{profile.gems}</span>
            </Badge>
          </div>
        </header>

        {/* Center Hero Clearing */}
        <section className="my-auto grid grid-cols-1 items-center gap-6 py-6 md:grid-cols-12 md:gap-10">
          {/* Isolated Storybook Artwork Frame */}
          <div className="md:col-span-6">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
              <img
                src="/assets/garden-clearing.jpg"
                alt="Storybook twilight rain garden clearing with a sleeping fox and coral wildflowers"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Title, Status & Actions */}
          <div className="flex flex-col gap-5 text-center md:col-span-6 md:text-left">
            <div className="space-y-2.5">
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Infinite Crossword
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground md:mx-0">
                An endlessly growing word garden. Solve clues at your own pace — hidden frontier words bloom new branches when you complete them.
              </p>
            </div>

            {/* Active Garden Progress Strip */}
            <Card className="border-border bg-card/85 py-0 shadow-none">
              <CardContent className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="text-left">
                  <div className="text-xs font-medium text-muted-foreground">Current Garden</div>
                  <div className="text-sm font-semibold tabular-nums text-foreground">
                    {solvedCount} of {totalWords} words bloomed
                  </div>
                </div>
                <div
                  className="flex items-center gap-1 text-blossom"
                  aria-label={`${lives} of ${MAX_LIVES} hearts remaining`}
                >
                  {Array.from({ length: MAX_LIVES }).map((_, i) => (
                    <Heart
                      key={i}
                      className={
                        i < lives
                          ? 'size-4 fill-blossom text-blossom'
                          : 'size-4 text-muted-foreground/35'
                      }
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col gap-2.5">
              <Button
                size="lg"
                onClick={onPlayEndless}
                className="h-12 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/90"
              >
                <Play className="size-4 fill-current" />
                <span>{hasProgress ? 'Continue Garden' : 'Start Growing'}</span>
              </Button>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={onPlayDaily}
                  className="h-11 rounded-full border-border bg-card/70 text-xs font-semibold text-foreground hover:bg-accent"
                >
                  <Calendar className="size-4 text-rain" />
                  <span>Daily Seed</span>
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={onOpenStore}
                  className="h-11 rounded-full border-border bg-card/70 text-xs font-semibold text-foreground hover:bg-accent"
                >
                  <Palette className="size-4 text-jade" />
                  <span>Biomes &amp; Pass</span>
                </Button>
              </div>
            </div>

            <div className="flex justify-center md:justify-start">
              <Button
                variant="link"
                size="sm"
                onClick={onOpenGuide}
                className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
              >
                How hidden frontiers work
              </Button>
            </div>
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="text-center text-xs text-muted-foreground/75">
          Tap any square to type · Tap again to flip Across / Down
        </footer>
      </div>
    </main>
  );
}
