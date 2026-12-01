---
world: dream-surreal-impossible-worlds-gravity-rain-garden
seed: seed:012d335510f98353
---

# Design System — Infinite Crossword (Storybook Rain Garden)

## Aesthetic Direction
A quiet, tactile twilight botanical garden built on Tailwind CSS v4 and shadcn/ui primitives (`Button`, `Card`, `Badge`, `Dialog`, `Popover`, `Separator`, `Toaster`). Zero cream-and-terracotta newspaper tropes, zero neon glows, zero inline styles in JSX, and zero advance visual spoilers on hidden frontier star words.

## Typography
- **Display & Tiles:** `Quicksand` (`600`/`700`) — warm, approachable geometric rounded letterforms for headings and crossword tiles.
- **UI & Clues:** `Plus Jakarta Sans` (`400`/`500`/`600`/`700`) with `tabular-nums` on all numeric HUD counters.

## Four Seasonal Biomes (`src/index.css`)
- `twilight` (**Twilight Rain**, default): `#182120` background, `#212D2B` card, `#ECECE6` foreground, `#EFECE3` moonstone tiles, `#7B9ED9` active word, `#E0755F` active cursor & hearts, `#6A907A` solved jade.
- `meadow` (**Morning Meadow**, free day mode): `#DCE6DC` background, `#EEF3EE` card, `#192621` foreground, `#FCFBF7` tiles, `#5A8AD6` active word, `#D95E45` cursor, `#498C6E` solved moss.
- `fox` (**Fox Hollow**, Chill Pass): `#221A16` walnut background, `#F5ECDC` tiles, `#D99B48` active word, `#DF6646` cursor, `#6D8E69` solved lichen.
- `moonwake` (**Moonwake Pond**, Chill Pass): `#131B26` midnight indigo, `#EDF2F8` tiles, `#7C9AE8` active word, `#E37C8A` cursor, `#4F9A88` solved seafoam.

## Isolated Artwork (`public/assets/`)
- `garden-clearing.jpg` (`3:2`) — Home hero clearing & Revive sleeping-fox artwork.
- `biome-twilight.jpg`, `biome-meadow.jpg`, `biome-fox.jpg`, `biome-moonwake.jpg` (`3:2`) — Seasonal biome selector cards.
