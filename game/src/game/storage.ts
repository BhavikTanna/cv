import type { PlacementMap } from './types'

const KEY = 'brickwords:v1'

/** Puzzle id -> the placements the player has made so far. */
export type Progress = Record<string, PlacementMap>

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Progress) : {}
  } catch {
    // Private browsing, disabled storage, or corrupt JSON: start fresh.
    return {}
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    // Progress is a convenience, not a requirement.
  }
}

/**
 * How far up the endless ladder the player has reached. Kept separate from
 * `Progress`, which is keyed by puzzle id — mixing a scalar into that map would
 * mean every consumer had to know one key was not a puzzle.
 */
const LEVEL_KEY = 'brickwords:endless-level:v1'

export function loadEndlessLevel(): number {
  try {
    const raw = Number(localStorage.getItem(LEVEL_KEY))
    return Number.isInteger(raw) && raw >= 1 ? raw : 1
  } catch {
    return 1
  }
}

export function saveEndlessLevel(level: number): void {
  try {
    localStorage.setItem(LEVEL_KEY, String(level))
  } catch {
    // As above: nice to have, not load-bearing.
  }
}
