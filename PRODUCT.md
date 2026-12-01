# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Playful mobile casual gamers who love word puzzles, tactile satisfaction, visual rewards, daily streaks, unlocking collectible board themes, and sharing progress snapshots with friends. They play in short 2–10 minute bursts (commutes, coffee breaks, couch wind-down) primarily one-handed or two-thumb on Android phones, with occasional desktop browser play.

## Product Purpose

An endlessly expanding, thumb-friendly mobile crossword game where every solved frontier word unlocks and unfurls new intersecting branches onto an infinite board. Success means players immediately feel joy and momentum on the first screen, stay in effortless typing flow without clutter or friction, feel rewarded when words snap into place and new territory blooms, and return daily to protect streaks and unlock new worlds.

## Positioning

Unlike bounded daily grids that end after 5–15 minutes, Infinite Crossword grows organically outward as you solve — turning a crossword into an ever-expanding living map of words with alternate clues on demand (3 angles per word), daily shared seeds alongside an endless personal world, and joyful tactile rewards.

## Operating Context

- **Primary viewport:** Portrait mobile phone (`390×844` class, Android via Capacitor wrapper with native haptics and AdMob rewarded ads); desktop web is secondary.
- **Core gameplay loop:** Pick or tap tile → flip Across/Down → type on docked touch keyboard → snap-solve word (chime + haptics + gem reward) → solve frontier words to unfurl new intersecting words → pan/zoom across growing territory → collect themes, protect daily streak, and share progress cards.
- **Open to streamlining:** HUD density, 3-lives/revive friction, and store layout may be streamlined whenever it makes mobile gameplay cleaner, calmer, and more rewarding.

## Capabilities and Constraints

- **Stack:** React 19 + TypeScript + Vite + Capacitor 9 (Android, Haptics, AdMob).
- **Engine features:** Seeded daily worlds (`Daily Edition`) and infinite `Endless` worlds; 3 alternate clues per word (`cycleWordClue`); letter reveal hints (`hintTokens`, rewarded ad fallback, or Pro); 3-lives mistake guard with revive flow (ad or gems); gems currency; editorial/player rank progression; 4 unlockable board themes; shareable PNG progress card; localStorage persistence.
- **Hidden frontier mechanic (binding):** Frontier star words are **never** marked or visible beforehand (no star badges on unsolved tiles or in the clue bar). They remain completely hidden until the player fills the word accurately — at which moment the solve triggers a surprise discovery reveal, unfurling new intersecting branches and awarding bonus gems.
- **Redesign constraint:** Completely replace the legacy broadsheet/cream/serif/terracotta visual identity; treat the incumbent look strictly as anti-reference.

## Evidence on Hand

- Working crossword expansion engine (`src/engine/crosswordEngine.ts`), word pools (`src/data/words.json`, `src/data/words-tech.json`), sound synthesizer (`src/services/sound.ts`), haptics (`src/services/haptics.ts`), AdMob service (`src/services/admob.ts`), and economy/rank state (`src/services/economy.ts`).
- No external art assets or marketing testimonials exist yet; visual assets and demo progress data should be authored cleanly and marked as mockup data where synthetic.

## Product Principles

1. **Joyful tactile craft over sterile minimalism or dusty print nostalgia.** Every tap, letter lock, and frontier expansion should feel physical, playful, and genuinely rewarding.
2. **Thumb-first mobile clarity.** One-glance HUD, effortless anchored keyboard + clue dock, zero accidental destructive taps, zero viewport jumps.
3. **Visible momentum.** Streaks, frontier discoveries, combo/solve moments, and territory growth should feel tangible without turning into noisy casino clutter.
4. **Zero AI-slop defaults.** No generic cream-and-terracotta editorial cliches, no purple-neon SaaS glows, no uniform rounded-card stacks.
