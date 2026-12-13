/**
 * Brick fills per palette slot, indexed by `Brick.colour`. The carve assigns
 * these by graph colouring, so touching bricks differ; the hues are spaced far
 * enough apart that "differ" also means "easy to tell apart".
 *
 * Bricks are physical objects with their own printed ink, so the fills, the
 * letters and the outlines stay the same in light and dark mode. Every fill is
 * light enough for the dark letter ink to clear 7:1.
 *
 * Hi-vis yellow is deliberately absent: it is reserved for "solved" (finished
 * rows, the progress squares, the win), and a yellow brick would blur that.
 */
export const BRICK_INK = '#1e2422'

export const BRICK_COLOURS = [
  '#7fc7a8', // oxidised copper
  '#f2a07b', // fired clay
  '#93b5e6', // engineering blue
  '#d9d4c7', // limestone
  '#c6b3e8', // slate lilac
  '#bcd27e', // moss
] as const
