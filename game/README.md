# Brickwords

A word puzzle built from tetromino-shaped bricks. Each brick carries one letter
per cell; drop them all into the grid and every row spells a word. What the
words have in common is never stated — you get a cryptic clue instead, and the
theme is only revealed once you solve it (or give up).

A brick can fit geometrically and still be in the wrong place. That is the
puzzle.

TypeScript · React · Tailwind · Vite, deployed to S3 + CloudFront with AWS CDK.

## Running it

This is a workspace in the [bhaviktanna.dev monorepo](../README.md); install
from the repo root, then:

```bash
yarn dev:game
```

It serves on http://localhost:5174/brickwords/ — port 5174 with `strictPort`, so
it cannot collide with the CV on 5173 and cannot silently slide to another port.
The `/brickwords/` prefix is Vite's `base`, matching where it is served in
production.

| From the repo root         | What it does                                |
| -------------------------- | ------------------------------------------- |
| `yarn dev:game`            | Dev server for the game                     |
| `yarn workspace brickwords-app test` | Game-logic tests (vitest)         |
| `yarn check`               | lint + test + build, both apps and infra    |

Deployment is shared with the CV — see the [root README](../README.md).

## How it fits together

The game logic is plain TypeScript with no React in it, so it is all directly
testable:

| File                  | Responsibility                                                     |
| --------------------- | ------------------------------------------------------------------ |
| `src/game/types.ts`   | Core types: `Brick`, `Puzzle`, `Placement`, `DragState`             |
| `src/game/puzzles.ts` | The hand-made puzzles, and laying words out as centred rows          |
| `src/game/themes.ts`  | Theme bank: clue plus a word pool per theme, for the generator       |
| `src/game/generate.ts` | Builds daily and endless levels from a seed                        |
| `src/game/carve.ts`   | Cuts a finished grid into connected polyominoes                     |
| `src/game/polyomino.ts` | Shape maths: normalise, rotate, bounds                           |
| `src/game/engine.ts`  | Placement legality, solved-row detection, win check                 |
| `src/game/rng.ts`     | Seeded PRNG, so a puzzle id always carves the same bricks           |
| `src/hooks/useBrickDrag.ts` | Pointer-event drag, rotation, and drop validation             |
| `src/hooks/useCellSize.ts` | Sizing tiles to the space available                           |
| `src/components/`     | `Board`, `Tray`, `BrickView`                                        |

### Layout

The app is a fixed-height CSS grid (`.game-layout` in `index.css`), not a
scrolling page. That is a gameplay requirement rather than a style choice: the
board and the brick tray have to be on screen together, or reaching for a brick
scrolls the board out of view.

Tiles are sized at runtime to fill whatever the board's container has left over,
so one layout covers a small phone and a desktop. Two things follow from that
and are easy to break:

- The measured container carries **no padding of its own**. `getBoundingClientRect`
  reports the border box, so padding on it reads as usable space and the last
  column overflows.
- The tray's tile size comes from the **viewport**, never from the board's. The
  tray's height is part of what leaves room for the board, so deriving one from
  the other makes each depend on the other.

Viewports too short to stack — landscape phones — put the board *beside* the
clue and tray instead, using the same DOM via grid areas. The `short:` variant
trims the chrome below 700px of height. `useCellSize.test.ts` checks real phone
sizes against the measured chrome budget, so shrinking the board below a
tappable tile fails the build.

### Where levels come from

Three sources, all producing the same `Puzzle` shape:

| Mode      | Id               | Notes                                              |
| --------- | ---------------- | -------------------------------------------------- |
| Daily     | `daily-<date>`   | Seeded from the local date, same for everyone       |
| Endless   | `level-<n>`      | A ladder; difficulty ramps, rotation from level 9   |
| Hand-made | the theme id     | The eight tuned puzzles in `PUZZLE_SPECS`           |

Daily and endless are generated from `THEME_BANK` in `src/game/themes.ts`. Each
theme carries an authored clue and a **pool** of candidate words rather than a
fixed set of rows; the generator picks a subset that fits a grid, so one theme
yields many distinct levels. Everything is a pure function of a seed, so a level
is reproducible from its number alone and progress can be stored against its id.

The endless ladder reshuffles the bank once per cycle, so no theme repeats until
all of them have been used, and the second pass through is in a different order
with different word subsets.

#### Adding a theme to the bank

Append to `THEME_BANK`. Pool words must be 4-8 letters — shorter grids are too
cramped to carve well, longer ones push tiles below a tappable size on a phone.
The tests enforce what makes a pool usable, so a bad one fails the build rather
than producing bad levels:

- at least 7 words in the 4-8 range, or every level on the theme is the same set
- six of them within 3 letters of each other, or the grid centres into a cross
  rather than a block
- the clue must not name the theme **or any word in the pool** — not just the
  ones a given level happens to use, since the generator can surface any of them

### Puzzle generation

A puzzle starts as a word list. Each word becomes a centred row, so every row
overlaps the middle column and the filled area stays connected. `carve` then
partitions those cells into bricks: it grows a region from a random seed cell,
absorbing random frontier cells until it hits a target size, and folds any
undersized leftover into its smallest neighbour. Bricks record the position
they were cut from, which is the only reliable way to know where a brick truly
belongs — the same letters in the same shape can fit in more than one place.

Carving is seeded off the puzzle id, so it is deterministic: the same puzzle
always produces the same bricks, and nothing about the layout has to be stored.

### Adding a puzzle

Append to `PUZZLE_SPECS` in `src/game/puzzles.ts`:

```ts
{
  id: 'birds',
  theme: 'Birds',
  clue: 'Feathered things, one of which robs the nest of another.',
  blurb: 'Shown once the puzzle is solved, to explain the clue.',
  words: ['FALCON', 'MAGPIE', 'HERON', 'ROBIN'],
  difficulty: 'medium',
}
```

The `clue` is what players actually see; `theme` stays hidden until they solve
the puzzle or press "Give up on the clue". A clue should gesture at the theme
sideways rather than describe it — and it must not contain the theme's own words
or any of the answers. There are tests for exactly that, so a leaky clue fails
the build rather than quietly spoiling the puzzle.

Difficulty sets brick size and whether rotation is allowed: `easy` gives large
bricks and no rotation, `hard` gives small bricks that can be turned. The tests
run every invariant against every puzzle in the list, so a new entry is checked
automatically.
