import { memo } from 'react'
import { bounds } from '../game/polyomino'
import type { BrickCell } from '../game/types'
import { BRICK_COLOURS, BRICK_INK } from './palette'

const HAIRLINE = 'rgba(30, 36, 34, 0.22)'

interface Props {
  /** Cells already rotated into their display orientation. */
  cells: BrickCell[]
  colour: number
  cellSize: number
  /** Dims the brick and disables its shadow, for the board's drag preview. */
  ghost?: boolean
  lifted?: boolean
  className?: string
  style?: React.CSSProperties
  onPointerDown?: (event: React.PointerEvent<HTMLDivElement>) => void
}

/**
 * Renders one brick as a block of tiles, drawn like a printed block: a flat
 * fill, an ink outline around the brick's silhouette and a hairline between
 * its own tiles, which is what makes a polyomino read as a single object.
 */
function BrickViewImpl({
  cells,
  colour,
  cellSize,
  ghost = false,
  lifted = false,
  className = '',
  style,
  onPointerDown,
}: Props) {
  const { rows, cols } = bounds(cells)
  const fill = BRICK_COLOURS[colour % BRICK_COLOURS.length]
  const filled = new Set(cells.map((cell) => `${cell.r},${cell.c}`))
  const has = (r: number, c: number) => filled.has(`${r},${c}`)

  return (
    <div
      className={`touch-none ${ghost ? 'opacity-40' : ''} ${className}`}
      style={{
        // Positioning lives in the style object, not a class: the board places
        // bricks absolutely, and a caller's `absolute` class cannot reliably
        // beat a `relative` class here (CSS order decides, not class order).
        position: 'relative',
        width: cols * cellSize,
        height: rows * cellSize,
        // A hard offset shadow, like a block sitting on the page, not a soft glow.
        filter: ghost || lifted ? undefined : `drop-shadow(0 2px 0 ${BRICK_INK})`,
        ...style,
      }}
      onPointerDown={onPointerDown}
    >
      {cells.map((cell) => {
        const edges = [
          has(cell.r - 1, cell.c) ? 'border-t-[1px]' : 'border-t-2',
          has(cell.r, cell.c + 1) ? 'border-r-[1px]' : 'border-r-2',
          has(cell.r + 1, cell.c) ? 'border-b-[1px]' : 'border-b-2',
          has(cell.r, cell.c - 1) ? 'border-l-[1px]' : 'border-l-2',
        ].join(' ')

        // Only corners on the brick's silhouette get rounded.
        const radius = [
          !has(cell.r - 1, cell.c) && !has(cell.r, cell.c - 1) ? 'rounded-tl-[5px]' : '',
          !has(cell.r - 1, cell.c) && !has(cell.r, cell.c + 1) ? 'rounded-tr-[5px]' : '',
          !has(cell.r + 1, cell.c) && !has(cell.r, cell.c + 1) ? 'rounded-br-[5px]' : '',
          !has(cell.r + 1, cell.c) && !has(cell.r, cell.c - 1) ? 'rounded-bl-[5px]' : '',
        ].join(' ')

        return (
          <div
            key={`${cell.r},${cell.c}`}
            className={`absolute grid place-items-center font-display font-bold select-none ${edges} ${radius}`}
            style={{
              top: cell.r * cellSize,
              left: cell.c * cellSize,
              width: cellSize,
              height: cellSize,
              fontSize: Math.round(cellSize * 0.48),
              background: fill,
              color: BRICK_INK,
              // Inline, per side: the silhouette is inked, shared sides are a hairline.
              borderTopColor: has(cell.r - 1, cell.c) ? HAIRLINE : BRICK_INK,
              borderRightColor: has(cell.r, cell.c + 1) ? HAIRLINE : BRICK_INK,
              borderBottomColor: has(cell.r + 1, cell.c) ? HAIRLINE : BRICK_INK,
              borderLeftColor: has(cell.r, cell.c - 1) ? HAIRLINE : BRICK_INK,
            }}
          >
            {cell.letter}
          </div>
        )
      })}
    </div>
  )
}

export const BrickView = memo(BrickViewImpl)
