import { useEffect, useRef, useState } from 'react'

const sections = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'writing', label: 'Writing' },
  { id: 'education', label: 'Education' },
]

// How far below the sticky nav a section's top has to cross before it counts as "current".
const ACTIVATION_LINE = 100

// How long to trust a tap over scroll-based detection while the jump-to-anchor settles.
// Education and Writing are short enough that near the bottom of the page they can both
// be on screen at once with no scroll room to tell them apart geometrically, so a raw
// scroll position isn't enough — a tapped tab needs to just win outright for a moment.
const TAP_OVERRIDE_MS = 600

export function MobileSectionNav() {
  const [activeId, setActiveId] = useState(sections[0].id)
  const suppressUntil = useRef(0)

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null)

    let ticking = false

    const updateActive = () => {
      ticking = false
      if (Date.now() < suppressUntil.current) return

      let bestId: string | undefined
      let bestTop = -Infinity
      for (const el of targets) {
        const top = el.getBoundingClientRect().top
        if (top <= ACTIVATION_LINE && top > bestTop) {
          bestTop = top
          bestId = el.id
        }
      }

      if (!bestId) {
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
        if (atBottom && targets.length > 0) bestId = targets[targets.length - 1].id
      }

      if (bestId) setActiveId(bestId)
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(updateActive)
    }

    updateActive()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const handleTap = (id: string) => {
    setActiveId(id)
    suppressUntil.current = Date.now() + TAP_OVERRIDE_MS
  }

  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-20 -mx-5 flex gap-1 overflow-x-auto border-b border-rule bg-paper px-5 py-2.5 sm:-mx-8 sm:px-8 lg:hidden"
    >
      {sections.map((s) => {
        const isActive = activeId === s.id
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={() => handleTap(s.id)}
            aria-current={isActive ? 'location' : undefined}
            className={`shrink-0 rounded-[3px] px-2.5 py-1 font-display text-[0.9375rem] font-semibold whitespace-nowrap transition-colors ${
              isActive ? 'bg-hivis text-on-hivis' : 'text-graphite'
            }`}
          >
            {s.label}
          </a>
        )
      })}
    </nav>
  )
}
