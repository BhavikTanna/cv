import { describe, expect, it } from 'vitest'
import { buildBoard, canPlace, cellsAt, correctPlacement, isSolved } from './engine'
import {
  LEVELS_PER_CYCLE,
  MAX_SPREAD,
  bestSpread,
  dailyKey,
  difficultyForLevel,
  generateDaily,
  generateLevel,
  rowsForDifficulty,
  usableWords,
} from './generate'
import { THEME_BANK } from './themes'
import type { PlacementMap } from './types'

/** Enough levels to cover the difficulty ramp and more than one theme cycle. */
const LEVELS = Array.from({ length: LEVELS_PER_CYCLE * 2 + 5 }, (_, i) => i + 1)

describe('theme bank', () => {
  it('has unique ids', () => {
    const ids = THEME_BANK.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(THEME_BANK.map((t) => [t.theme, t] as const))(
    '%s: has enough usable words for the hardest level',
    (_name, theme) => {
      // Hard levels need 6 rows; a pool must comfortably exceed that or every
      // level on this theme is the same set of words.
      expect(usableWords(theme).length).toBeGreaterThanOrEqual(7)
    },
  )

  it.each(THEME_BANK.map((t) => [t.theme, t] as const))(
    '%s: can fill the largest grid without a ragged silhouette',
    (_name, theme) => {
      // Fails here, on the data, rather than letting a level come out
      // cross-shaped because the pool has no six words of similar length.
      expect(bestSpread(theme, rowsForDifficulty('hard'))).toBeLessThanOrEqual(MAX_SPREAD)
    },
  )

  it.each(THEME_BANK.map((t) => [t.theme, t] as const))(
    '%s: clue never names a word from the pool',
    (_name, theme) => {
      const clue = theme.clue.toLowerCase()
      // The whole pool, not just the words one level happens to use — the
      // generator can surface any of them.
      for (const word of theme.pool) {
        expect(clue).not.toContain(word.toLowerCase())
      }
    },
  )

  it.each(THEME_BANK.map((t) => [t.theme, t] as const))(
    '%s: clue never names the theme it is hiding',
    (_name, theme) => {
      const clue = theme.clue.toLowerCase()
      const words = theme.theme
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 2 && w !== 'and')
      expect(words.length).toBeGreaterThan(0)
      for (const word of words) {
        expect(clue).not.toContain(word.replace(/(es|s)$/, ''))
      }
    },
  )

  it.each(THEME_BANK.map((t) => [t.theme, t] as const))(
    '%s: has a clue and a blurb that read as sentences',
    (_name, theme) => {
      expect(theme.clue.length).toBeGreaterThan(20)
      expect(theme.clue).toMatch(/[.!?]$/)
      expect(theme.blurb.length).toBeGreaterThan(10)
    },
  )
})

describe('generateLevel', () => {
  it('is deterministic', () => {
    for (const level of [1, 7, 12, 40]) {
      expect(JSON.stringify(generateLevel(level))).toBe(JSON.stringify(generateLevel(level)))
    }
  })

  it('rejects a level that is not a positive integer', () => {
    expect(() => generateLevel(0)).toThrow(/positive integer/)
    expect(() => generateLevel(-3)).toThrow(/positive integer/)
    expect(() => generateLevel(1.5)).toThrow(/positive integer/)
  })

  it('ramps difficulty and only turns on rotation later', () => {
    expect(difficultyForLevel(1)).toBe('easy')
    expect(difficultyForLevel(3)).toBe('easy')
    expect(difficultyForLevel(4)).toBe('medium')
    expect(difficultyForLevel(8)).toBe('medium')
    expect(difficultyForLevel(9)).toBe('hard')

    expect(generateLevel(1).allowRotation).toBe(false)
    expect(generateLevel(5).allowRotation).toBe(false)
    expect(generateLevel(9).allowRotation).toBe(true)
  })

  it('does not repeat a theme within a cycle of the bank', () => {
    const themes = Array.from({ length: LEVELS_PER_CYCLE }, (_, i) => generateLevel(i + 1).theme)
    expect(new Set(themes).size).toBe(LEVELS_PER_CYCLE)
  })

  it('does not replay the first cycle in the same order', () => {
    const first = Array.from({ length: LEVELS_PER_CYCLE }, (_, i) => generateLevel(i + 1).theme)
    const second = Array.from({ length: LEVELS_PER_CYCLE }, (_, i) =>
      generateLevel(LEVELS_PER_CYCLE + i + 1).theme,
    )
    expect(second).not.toEqual(first)
    // Same set, different order.
    expect(new Set(second)).toEqual(new Set(first))
  })

  it('gives one theme different word sets across cycles', () => {
    // Otherwise the second pass through the bank is a straight repeat.
    const byTheme = new Map<string, Set<string>>()
    for (const level of LEVELS) {
      const puzzle = generateLevel(level)
      const words = puzzle.words.slice().sort().join(',')
      const seen = byTheme.get(puzzle.theme) ?? new Set()
      seen.add(words)
      byTheme.set(puzzle.theme, seen)
    }
    const repeated = [...byTheme.values()].filter((s) => s.size > 1)
    expect(repeated.length).toBeGreaterThan(0)
  })
})

describe.each(LEVELS.map((l) => [`level ${l}`, l] as const))('%s', (_label, level) => {
  const puzzle = generateLevel(level)

  it('produces a grid within the playable size range', () => {
    expect(puzzle.rows).toBeGreaterThanOrEqual(4)
    expect(puzzle.rows).toBeLessThanOrEqual(6)
    expect(puzzle.cols).toBeGreaterThanOrEqual(4)
    // Wider than this and tiles stop being tappable on a phone.
    expect(puzzle.cols).toBeLessThanOrEqual(8)
  })

  it('lays every word out along its own row', () => {
    expect(puzzle.words.length).toBe(puzzle.rows)
    puzzle.words.forEach((word, r) => {
      expect(puzzle.solution[r].filter((l) => l !== null).join('')).toBe(word)
    })
  })

  it('uses words of similar length, so the grid is not all ragged edge', () => {
    const lengths = puzzle.words.map((w) => w.length)
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(MAX_SPREAD)
  })

  it('draws its words from its own theme pool', () => {
    const theme = THEME_BANK.find((t) => t.theme === puzzle.theme)
    expect(theme).toBeDefined()
    for (const word of puzzle.words) {
      expect(theme!.pool).toContain(word)
    }
  })

  it('has no duplicate words', () => {
    expect(new Set(puzzle.words).size).toBe(puzzle.words.length)
  })

  it('carves bricks that tile the grid exactly', () => {
    const seen = new Map<string, number>()
    for (const brick of puzzle.bricks) {
      for (const cell of cellsAt(brick, correctPlacement(brick))) {
        seen.set(`${cell.r},${cell.c}`, (seen.get(`${cell.r},${cell.c}`) ?? 0) + 1)
        expect(puzzle.solution[cell.r]?.[cell.c]).toBe(cell.letter)
      }
    }
    const playable = puzzle.solution.flat().filter((l) => l !== null).length
    expect(seen.size).toBe(playable)
    expect([...seen.values()].every((n) => n === 1)).toBe(true)
  })

  it('never strands a single-cell brick', () => {
    expect(Math.min(...puzzle.bricks.map((b) => b.cells.length))).toBeGreaterThan(1)
  })

  it('is solvable: every brick fits at home and the result is solved', () => {
    const empty = buildBoard(puzzle, {})
    const placements: PlacementMap = {}
    for (const brick of puzzle.bricks) {
      const home = correctPlacement(brick)
      expect(canPlace(puzzle, empty, brick, home.r, home.c, home.rotation)).toBe(true)
      placements[brick.id] = home
    }
    expect(isSolved(puzzle, buildBoard(puzzle, placements))).toBe(true)
  })

  it('has a stable, unique id', () => {
    expect(puzzle.id).toBe(`level-${level}`)
  })
})

describe('generateDaily', () => {
  it('gives the same puzzle for the same date and a different one across dates', () => {
    const a = generateDaily(new Date(2026, 7, 17))
    const b = generateDaily(new Date(2026, 7, 17))
    const c = generateDaily(new Date(2026, 7, 18))

    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(c))
  })

  it('ids the puzzle by local date', () => {
    expect(generateDaily(new Date(2026, 0, 5)).id).toBe('daily-2026-01-05')
    expect(dailyKey(new Date(2026, 11, 31))).toBe('2026-12-31')
  })

  it('produces a solvable grid on every date across two years', () => {
    for (let day = 0; day < 730; day += 7) {
      const date = new Date(2026, 0, 1 + day)
      const puzzle = generateDaily(date)

      expect(puzzle.rows).toBeGreaterThanOrEqual(4)
      expect(puzzle.cols).toBeLessThanOrEqual(8)
      expect(Math.min(...puzzle.bricks.map((b) => b.cells.length))).toBeGreaterThan(1)

      const placements: PlacementMap = {}
      for (const brick of puzzle.bricks) placements[brick.id] = correctPlacement(brick)
      expect(isSolved(puzzle, buildBoard(puzzle, placements))).toBe(true)
    }
  })

  it('varies difficulty across days rather than always picking one', () => {
    const seen = new Set<boolean>()
    for (let day = 0; day < 60; day++) {
      seen.add(generateDaily(new Date(2026, 0, 1 + day)).allowRotation)
    }
    expect(seen.size).toBe(2)
  })
})
