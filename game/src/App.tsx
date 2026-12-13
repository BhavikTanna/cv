import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from './components/Board'
import { BrickView } from './components/BrickView'
import { Tray } from './components/Tray'
import {
  buildBoard,
  cellsAt,
  correctPlacement,
  isCorrectlyPlaced,
  isSolved,
  solvedRows,
} from './game/engine'
import { rotated } from './game/polyomino'
import { generateDaily, generateLevel } from './game/generate'
import {
  loadEndlessLevel,
  loadProgress,
  saveEndlessLevel,
  saveProgress,
  type Progress,
} from './game/storage'
import type { PlacementMap } from './game/types'
import { useBrickDrag } from './hooks/useBrickDrag'
import { useCellSize, useTrayCellSize } from './hooks/useCellSize'

/** Which puzzle is on screen. Both modes are generated from a seed. */
type Mode = 'daily' | 'endless'

export default function App() {
  // Carving is deterministic, so building every puzzle once up front costs
  // almost nothing and lets the picker show which ones are already finished.
  // Start on the daily: it is the same for everyone and needs no progress.
  const [mode, setMode] = useState<Mode>('daily')
  const [endlessLevel, setEndlessLevel] = useState(() => loadEndlessLevel())
  useEffect(() => saveEndlessLevel(endlessLevel), [endlessLevel])

  const puzzle = useMemo(
    // Generation is cheap and deterministic, so there is nothing to cache
    // beyond this memo — the same inputs always rebuild the same puzzle.
    () => (mode === 'daily' ? generateDaily() : generateLevel(endlessLevel)),
    [mode, endlessLevel],
  )

  // Progress is stored per puzzle in one object, so switching puzzles cannot
  // race a save of the previous puzzle's placements against the new id.
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  useEffect(() => saveProgress(progress), [progress])

  const placements = useMemo<PlacementMap>(() => progress[puzzle.id] ?? {}, [progress, puzzle.id])
  const setPlacements = useCallback<React.Dispatch<React.SetStateAction<PlacementMap>>>(
    (update) => {
      setProgress((prev) => {
        const current = prev[puzzle.id] ?? {}
        const next = typeof update === 'function' ? update(current) : update
        return { ...prev, [puzzle.id]: next }
      })
    },
    [puzzle.id],
  )

  const boardAreaRef = useRef<HTMLDivElement>(null)
  const cellSize = useCellSize(boardAreaRef, puzzle.rows, puzzle.cols)
  const trayCellSize = useTrayCellSize()
  const boardRef = useRef<HTMLDivElement>(null)
  const { drag, startDrag, rotate } = useBrickDrag({
    puzzle,
    placements,
    setPlacements,
    cellSize,
    boardRef,
  })

  const board = useMemo(() => buildBoard(puzzle, placements), [puzzle, placements])
  const solved = useMemo(() => solvedRows(puzzle, board), [puzzle, board])
  const won = isSolved(puzzle, board)

  // Themes revealed by giving up. Kept out of stored progress on purpose, so a
  // reload gives an unsolved puzzle's clue another chance to land.
  const [revealedIds, setRevealedIds] = useState<ReadonlySet<string>>(new Set())
  const themeShown = won || revealedIds.has(puzzle.id)
  const difficulty = puzzle.difficulty

  const reset = useCallback(() => setPlacements({}), [setPlacements])

  /** Solving the daily leads into the ladder; the ladder leads to the next rung. */
  const advance = useCallback(() => {
    if (mode === 'endless') setEndlessLevel((level) => level + 1)
    else setMode('endless')
  }, [mode])

  const advanceLabel = mode === 'endless' ? `Level ${endlessLevel + 1}` : 'Play endless'

  /** Place one brick where it truly belongs, evicting whatever is in the way. */
  const hint = useCallback(() => {
    const candidate = puzzle.bricks.find((brick) => !isCorrectlyPlaced(brick, placements))
    if (!candidate) return
    const target = correctPlacement(candidate)

    const claimed = new Set(
      cellsAt(candidate, target).map((cell) => `${cell.r},${cell.c}`),
    )
    setPlacements((prev) => {
      const next = { ...prev }
      for (const brick of puzzle.bricks) {
        const placement = next[brick.id]
        if (!placement || brick.id === candidate.id) continue
        const overlaps = cellsAt(brick, placement).some((cell) =>
          claimed.has(`${cell.r},${cell.c}`),
        )
        if (overlaps) delete next[brick.id]
      }
      next[candidate.id] = target
      return next
    })
  }, [placements, puzzle, setPlacements])

  const draggedBrick = drag ? puzzle.bricks.find((b) => b.id === drag.brickId) : undefined

  return (
    // Layout areas are defined in index.css; it is a fixed-height grid rather
    // than a scrolling page so the board and the tray are always both visible.
    <div className="game-layout">
      <header
        className="game-header flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 pt-3 sm:pt-6 short:sm:pt-3"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div className="min-w-0">
          {/*
            The game is reached from the CV at the site root, in the same tab.
            The owner's name is the site's wordmark, so it is also the way home,
            read as a breadcrumb into the game's title. It shares the title's
            row: the layout is a fixed-height grid and phones can't spare a line.
          */}
          <div className="flex items-baseline gap-1.5 whitespace-nowrap sm:gap-2">
            <a
              href="/"
              aria-label="Bhavik Tanna's CV"
              className="text-sm font-semibold text-graphite underline decoration-rule decoration-2 underline-offset-4 transition-colors [font-stretch:87.5%] hover:text-ink hover:decoration-hivis sm:text-base"
            >
              Bhavik Tanna
            </a>
            <span aria-hidden className="text-graphite">
              /
            </span>
            <h1 className="text-[1.625rem] leading-none font-extrabold tracking-[-0.01em] [font-stretch:62%] sm:text-[2.75rem] short:sm:text-[1.625rem]">
              Brickwords
            </h1>
          </div>
          {/* Costs a third of the clue's height on a phone, so phones skip it. */}
          <p className="mt-2 hidden max-w-[34rem] font-body text-[0.9375rem] text-graphite sm:block [@media(max-height:560px)]:sm:hidden">
            Drop every brick into the grid so each row spells a word. The clue
            says what the words have in common.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="puzzle" className="sr-only sm:not-sr-only sm:text-sm sm:text-graphite">
            Puzzle
          </label>
          <select
            id="puzzle"
            value={mode}
            onChange={(event) => setMode(event.target.value as Mode)}
            className="max-w-[44vw] truncate rounded-[3px] bg-paper px-2 py-2 sm:px-3 text-sm font-medium text-ink ring-1 ring-rule outline-none focus-visible:ring-2 focus-visible:ring-ink sm:max-w-none"
          >
            <option value="daily">Today&rsquo;s puzzle</option>
            <option value="endless">Endless, level {endlessLevel}</option>
          </select>
        </div>
      </header>

      <div className="game-clue mx-auto w-full max-w-xl px-4 pt-4 text-center short:pt-1.5">
        <h2 className="sr-only">Clue</h2>
        <p className="font-body text-lg leading-snug text-balance text-ink italic sm:text-[1.375rem] short:text-base short:sm:text-lg">
          &ldquo;{puzzle.clue}&rdquo;
        </p>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm short:mt-1">
          <span className="font-semibold text-ink">
            {mode === 'endless' ? `Level ${endlessLevel}` : 'Today'}, {difficulty}
          </span>
          {/* One square per word, filled as its row is solved, matching the board. */}
          <span className="flex items-center gap-2 text-graphite tabular-nums">
            <span aria-hidden className="flex gap-[3px]">
              {solved.map((rowSolved, r) => (
                <span
                  key={r}
                  className={`h-2.5 w-2.5 rounded-[2px] transition-colors motion-safe:duration-300 ${
                    rowSolved ? 'bg-hivis' : 'ring-1 ring-graphite/60 ring-inset'
                  }`}
                />
              ))}
            </span>
            {/* Phones can't fit the count on one line, so there the squares say it alone. */}
            <span className="sr-only sm:not-sr-only">
              {solved.filter(Boolean).length} of {puzzle.words.length} words
            </span>
          </span>
          {themeShown ? (
            <span className="rounded-[3px] bg-hivis px-1.5 font-semibold text-on-hivis">{puzzle.theme}</span>
          ) : (
            <button
              type="button"
              onClick={() => setRevealedIds((prev) => new Set(prev).add(puzzle.id))}
              className="text-graphite underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-hivis"
            >
              Reveal the theme
            </button>
          )}
        </div>
      </div>

      {/*
        The board fills whatever is left between the clue and the controls, and
        `useCellSize` measures this box. Its height comes from its siblings, so
        the board resizing cannot feed back into the measurement.
      */}
      <div className="game-board min-h-0 overflow-hidden px-3 py-3 short:py-1.5">
        {/*
          The measured element carries no padding of its own: getBoundingClientRect
          reports the border box, so padding here would be counted as space the
          board could use and the last column would overflow.
        */}
        <div ref={boardAreaRef} className="grid h-full w-full place-items-center">
          <Board
            puzzle={puzzle}
            placements={placements}
            cellSize={cellSize}
            drag={drag}
            solved={solved}
            boardRef={boardRef}
            onBrickPointerDown={startDrag}
          />
        </div>
      </div>

      <div className="game-controls flex flex-wrap justify-center gap-2 px-4 pb-3 short:pb-1.5">
        {won ? (
          <button
            type="button"
            onClick={advance}
            className="rounded-[3px] bg-hivis px-4 py-2 text-sm font-semibold text-on-hivis ring-1 ring-on-hivis/20 hover:brightness-105 short:py-1.5"
          >
            {advanceLabel}
          </button>
        ) : (
          <button
            type="button"
            onClick={hint}
            className="rounded-[3px] bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-hivis hover:text-on-hivis short:py-1.5"
          >
            Place a brick for me
          </button>
        )}
        <button
          type="button"
          onClick={reset}
          className="rounded-[3px] px-4 py-2 text-sm font-medium text-ink ring-1 ring-rule transition-colors hover:bg-paper-sunk short:py-1.5"
        >
          Clear board
        </button>
      </div>

      {/*
        The win banner lives in the tray, which is empty by the time you win.
        Putting it anywhere else would change the layout height and resize the
        board at the exact moment you want to look at it.
      */}
      <Tray
        puzzle={puzzle}
        placements={placements}
        cellSize={trayCellSize}
        draggingId={drag?.brickId ?? null}
        onBrickPointerDown={startDrag}
        banner={
          won ? (
            <div className="animate-pop rounded-[6px] bg-hivis p-3 text-center text-on-hivis">
              <p className="text-sm font-medium">Solved. The theme was</p>
              <p className="mt-0.5 text-2xl leading-tight font-extrabold [font-stretch:75%]">{puzzle.theme}</p>
              <p className="mt-1 font-body text-[0.9375rem] text-balance">{puzzle.blurb}</p>
            </div>
          ) : undefined
        }
      />

      {/*
        The dragged brick. Over a legal cell it snaps into the grid so you can
        read the row it would complete; otherwise it hangs off the pointer,
        leaving the board's red outline visible underneath.
      */}
      {drag && draggedBrick ? (
        <div
          className="pointer-events-none fixed z-50"
          style={
            drag.target && drag.valid
              ? {
                  top: drag.boardY + drag.target.r * cellSize,
                  left: drag.boardX + drag.target.c * cellSize,
                }
              : {
                  top: drag.y - drag.grabR * cellSize - cellSize / 2 - drag.lift,
                  left: drag.x - drag.grabC * cellSize - cellSize / 2,
                }
          }
        >
          <BrickView
            cells={rotated(draggedBrick.cells, drag.rotation)}
            colour={draggedBrick.colour}
            cellSize={cellSize}
            // Going translucent on an illegal drop lets the board's red
            // outline read through the brick instead of hiding under it.
            className={drag.valid ? '' : 'scale-105 opacity-55'}
          />
        </div>
      ) : null}

      {/* Touch users have no R key, so give them a button while dragging. */}
      {drag && puzzle.allowRotation ? (
        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault()
            event.stopPropagation()
            rotate()
          }}
          className="fixed right-4 bottom-1/3 z-50 rounded-full bg-ink px-5 py-4 text-base font-bold text-paper shadow-[0_3px_0_var(--hivis)]"
        >
          Rotate
        </button>
      ) : null}
    </div>
  )
}
