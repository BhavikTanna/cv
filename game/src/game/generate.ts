import { buildPuzzle, type Difficulty, type PuzzleSpec } from './puzzles'
import { hashSeed, mulberry32, pick, shuffle, type Rng } from './rng'
import { THEME_BANK, type ThemeSpec } from './themes'
import type { Puzzle } from './types'

/** Below this a grid is too cramped to carve into interesting bricks. */
const MIN_WORD = 4
/** Above this, tiles drop below a tappable size on a narrow phone. */
const MAX_WORD = 8
/**
 * Largest gap between the shortest and longest word in one level. The generator
 * always takes the least ragged option available, so this is not a filter it
 * applies — it is the bound each theme pool has to be able to meet, asserted by
 * the bank's tests.
 */
export const MAX_SPREAD = 3

/** Rows — and so words — per level, by difficulty. */
const ROWS_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 4,
  medium: 5,
  hard: 6,
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

/** Pool words that can actually appear in a grid. */
export function usableWords(theme: ThemeSpec): string[] {
  return theme.pool
    .map((word) => word.toUpperCase().replace(/[^A-Z]/g, ''))
    .filter((word) => word.length >= MIN_WORD && word.length <= MAX_WORD)
}

/**
 * Choose `count` words of similar length, then shuffle them into row order.
 *
 * Sorting by length and taking a contiguous window is what keeps the grid tidy:
 * picking at random from the whole pool regularly pairs a four-letter word with
 * an eight-letter one, which centres into a cross rather than a block.
 */
function pickWords(rng: Rng, words: string[], count: number): string[] {
  const size = Math.min(count, words.length)
  const sorted = [...words].sort((a, b) => a.length - b.length || a.localeCompare(b))

  const windows: string[][] = []
  for (let i = 0; i + size <= sorted.length; i++) {
    windows.push(sorted.slice(i, i + size))
  }
  if (windows.length === 0) return shuffle(rng, sorted)

  // Always take a *least* ragged window rather than any window under a
  // threshold. An earlier version fell back to an arbitrary window when nothing
  // met the threshold, which quietly produced cross-shaped grids; this cannot,
  // and a pool too spread out to do better fails its own bank test instead.
  const spread = (w: string[]) => w[w.length - 1].length - w[0].length
  const best = Math.min(...windows.map(spread))
  const tidiest = windows.filter((w) => spread(w) === best)

  return shuffle(rng, pick(rng, tidiest))
}

/** Smallest achievable length spread for a `count`-word level on this theme. */
export function bestSpread(theme: ThemeSpec, count: number): number {
  const words = usableWords(theme)
  const size = Math.min(count, words.length)
  const lengths = words.map((w) => w.length).sort((a, b) => a - b)
  let best = Infinity
  for (let i = 0; i + size <= lengths.length; i++) {
    best = Math.min(best, lengths[i + size - 1] - lengths[i])
  }
  return best === Infinity ? 0 : best
}

/** Rows a level of this difficulty needs. Exposed for the bank's own tests. */
export function rowsForDifficulty(difficulty: Difficulty): number {
  return ROWS_BY_DIFFICULTY[difficulty]
}

/**
 * Difficulty ramp for the endless ladder. Easy for the first few so the
 * mechanic lands before rotation is introduced, then it stays hard — anyone
 * still playing at level 9 is not asking for gentler.
 */
export function difficultyForLevel(level: number): Difficulty {
  if (level <= 3) return 'easy'
  if (level <= 8) return 'medium'
  return 'hard'
}

/** Theme for a level: a fresh permutation per cycle through the bank. */
function themeForLevel(level: number): ThemeSpec {
  const cycle = Math.floor((level - 1) / THEME_BANK.length)
  const position = (level - 1) % THEME_BANK.length
  // Reshuffling per cycle means no theme repeats until the bank is exhausted,
  // and the second pass through does not repeat the first pass's order.
  const order = shuffle(mulberry32(hashSeed(`brickwords:cycle:${cycle}`)), THEME_BANK)
  return order[position]
}

/**
 * Build level `level` of the endless ladder. Pure and deterministic: the same
 * level number always gives the same puzzle, so it can be shared by number
 * alone and progress can be stored against its id.
 */
export function generateLevel(level: number): Puzzle {
  if (!Number.isInteger(level) || level < 1) {
    throw new Error(`Level must be a positive integer, got ${level}`)
  }

  const theme = themeForLevel(level)
  const difficulty = difficultyForLevel(level)
  const seed = `brickwords:level:${level}`
  const words = pickWords(mulberry32(hashSeed(seed)), usableWords(theme), ROWS_BY_DIFFICULTY[difficulty])

  const spec: PuzzleSpec = {
    id: `level-${level}`,
    theme: theme.theme,
    clue: theme.clue,
    blurb: theme.blurb,
    words,
    difficulty,
  }
  return buildPuzzle(spec, seed)
}

/** `YYYY-MM-DD` in the player's own timezone, so the day rolls over locally. */
export function dailyKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** The same puzzle for everyone on a given date. */
export function generateDaily(date: Date = new Date()): Puzzle {
  const key = dailyKey(date)
  const seed = `brickwords:daily:${key}`
  const rng = mulberry32(hashSeed(seed))

  const theme = pick(rng, THEME_BANK)
  const difficulty = pick(rng, DIFFICULTIES)
  const words = pickWords(rng, usableWords(theme), ROWS_BY_DIFFICULTY[difficulty])

  const spec: PuzzleSpec = {
    id: `daily-${key}`,
    theme: theme.theme,
    clue: theme.clue,
    blurb: theme.blurb,
    words,
    difficulty,
  }
  return buildPuzzle(spec, seed)
}

/** How many levels exist before a theme is seen twice. */
export const LEVELS_PER_CYCLE = THEME_BANK.length
