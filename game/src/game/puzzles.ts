import { carve } from './carve'
import { hashSeed, mulberry32 } from './rng'
import type { Difficulty, Puzzle } from './types'

// Lives in types.ts so `Puzzle` can carry it without a circular import.
export type { Difficulty } from './types'

export interface PuzzleSpec {
  id: string
  theme: string
  /**
   * The cryptic clue shown in place of the theme. It must not contain the
   * theme's own words or any of the answers — there is a test that enforces
   * this, so a clue cannot accidentally give the game away.
   */
  clue: string
  blurb: string
  /** One word per row, top to bottom. Letters only. */
  words: string[]
  difficulty: Difficulty
}

const CARVE_BY_DIFFICULTY: Record<
  Difficulty,
  { minSize: number; maxSize: number; allowRotation: boolean }
> = {
  // Bigger bricks mean fewer pieces and fewer ways to go wrong.
  easy: { minSize: 4, maxSize: 5, allowRotation: false },
  medium: { minSize: 3, maxSize: 4, allowRotation: false },
  hard: { minSize: 2, maxSize: 4, allowRotation: true },
}

/**
 * Lay the words out as centred rows and carve the result into bricks.
 *
 * Centring keeps the filled area connected (every row covers the middle column)
 * and gives a more interesting silhouette than a ragged left-aligned block.
 */
export function buildPuzzle(spec: PuzzleSpec, seed?: string): Puzzle {
  const words = spec.words.map((w) => w.toUpperCase().replace(/[^A-Z]/g, ''))
  const rows = words.length
  const cols = Math.max(...words.map((w) => w.length))

  const solution: (string | null)[][] = words.map((word) => {
    const row = new Array<string | null>(cols).fill(null)
    const offset = Math.floor((cols - word.length) / 2)
    for (let i = 0; i < word.length; i++) row[offset + i] = word[i]
    return row
  })

  const { minSize, maxSize, allowRotation } = CARVE_BY_DIFFICULTY[spec.difficulty]
  const rng = mulberry32(hashSeed(seed ?? spec.id))
  const bricks = carve(solution, rng, { minSize, maxSize })

  return {
    id: spec.id,
    theme: spec.theme,
    clue: spec.clue,
    blurb: spec.blurb,
    rows,
    cols,
    solution,
    words,
    bricks,
    difficulty: spec.difficulty,
    allowRotation,
  }
}
