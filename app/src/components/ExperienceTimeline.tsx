import { useEffect, useMemo, useRef, useState } from 'react'
import { experience } from '../data/cv'
import { formatYears, parseSpan, type Span } from './careerSpan'

// After a tap on the career bar, trust the tap over scroll detection while the jump settles.
const TAP_OVERRIDE_MS = 800

function ChevronIcon() {
  return (
    <svg
      className="mt-1.5 h-5 w-5 shrink-0 text-graphite transition-transform group-open:rotate-180 motion-safe:duration-200"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

type CareerBarProps = {
  spans: Span[]
  activeIndex: number
  onSelect: (index: number) => void
}

/**
 * Every role drawn to scale on one line from the first job to today, so the
 * shape of the career reads before any of the detail does. Indexes match
 * `experience`, which is newest first; the bar runs oldest to newest.
 */
function CareerBar({ spans, activeIndex, onSelect }: CareerBarProps) {
  const origin = Math.floor(Math.min(...spans.map((s) => s.start)))
  const finish = Math.max(...spans.map((s) => s.end))
  const pct = (year: number) => ((year - origin) / (finish - origin)) * 100

  const chronological = experience.map((job, i) => ({ job, i, span: spans[i] })).reverse()

  // Consecutive roles at one employer share a single company label above the bar.
  const companies: { name: string; start: number; end: number }[] = []
  for (const { job, span } of chronological) {
    const last = companies.at(-1)
    if (last && last.name === job.company) last.end = span.end
    else companies.push({ name: job.company, start: span.start, end: span.end })
  }

  const ticks = [origin]
  for (let year = Math.ceil((origin + 1) / 5) * 5; year < finish; year += 5) ticks.push(year)

  const active = experience[activeIndex]

  return (
    <figure
      aria-label={`Career timeline, ${origin} to now`}
      className="z-10 bg-paper pb-5 lg:sticky lg:top-0 lg:-mt-8 lg:border-b lg:border-rule lg:pt-8"
    >
      <div aria-hidden className="relative h-5 font-display text-[0.8125rem] font-semibold text-graphite [font-stretch:75%]">
        {companies.map((company) => (
          <span
            key={company.name}
            className={`absolute top-0 whitespace-nowrap ${pct(company.end) - pct(company.start) < 9 ? 'hidden sm:block' : ''}`}
            style={{ left: `${pct(company.start)}%` }}
          >
            {company.name === 'UTC Aerospace Systems' ? 'UTC Aerospace' : company.name.replace(' UK Ltd', '')}
          </span>
        ))}
      </div>

      <ol className="relative mt-1 h-9">
        {chronological.map(({ job, i, span }, order) => {
          const isActive = i === activeIndex
          return (
            <li
              key={i}
              className="absolute inset-y-0"
              style={{ left: `${pct(span.start)}%`, width: `calc(${pct(span.end) - pct(span.start)}% - 2px)` }}
            >
              <a
                href={`#role-${i}`}
                onClick={() => onSelect(i)}
                aria-label={`${job.role} at ${job.company}, ${formatYears(span)}`}
                aria-current={isActive ? 'true' : undefined}
                style={{ animationDelay: `${order * 70}ms` }}
                className={`career-seg block h-full rounded-[2px] transition-colors motion-safe:duration-300 ${
                  isActive ? 'bg-hivis' : 'bg-ink hover:bg-graphite'
                }`}
              />
            </li>
          )
        })}
      </ol>

      <div aria-hidden className="relative mt-1.5 h-4 font-display text-xs text-graphite tabular-nums">
        {ticks.map((year) => (
          <span key={year} className="absolute top-0 border-l border-rule pl-1" style={{ left: `${pct(year)}%` }}>
            {year}
          </span>
        ))}
      </div>

      <figcaption className="mt-4 font-display text-[0.9375rem] text-graphite">
        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-[1px] bg-hivis align-[0.05em]" aria-hidden />
        <span className="font-semibold text-ink">{active.role}</span>, {active.company}, {formatYears(spans[activeIndex])}
      </figcaption>
    </figure>
  )
}

export function ExperienceTimeline() {
  const itemRefs = useRef<(HTMLElement | null)[]>([])
  const detailsRefs = useRef<(HTMLDetailsElement | null)[]>([])
  const suppressUntil = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const spans = useMemo(() => experience.map((job) => parseSpan(job.dates)), [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < suppressUntil.current) return
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = itemRefs.current.indexOf(entry.target as HTMLElement)
          if (index !== -1) setActiveIndex(index)
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )

    for (const el of itemRefs.current) {
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  const selectRole = (index: number) => {
    const details = detailsRefs.current[index]
    if (details) details.open = true
    setActiveIndex(index)
    suppressUntil.current = Date.now() + TAP_OVERRIDE_MS
  }

  return (
    <div>
      <CareerBar spans={spans} activeIndex={activeIndex} onSelect={selectRole} />

      <div className="mt-8 space-y-9 lg:mt-10">
        {experience.map((job, i) => {
          const isActive = i === activeIndex
          return (
            <article
              key={`${job.company}-${job.role}-${i}`}
              id={`role-${i}`}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              className="relative scroll-mt-16 pl-5 lg:scroll-mt-56"
            >
              <span
                aria-hidden
                className={`absolute top-1 bottom-1 left-0 w-[3px] rounded-full transition-colors motion-safe:duration-300 ${
                  isActive ? 'bg-hivis' : 'bg-rule'
                }`}
              />
              <details
                className="group"
                open={job.defaultOpen !== false}
                ref={(el) => {
                  detailsRefs.current[i] = el
                }}
              >
                <summary className="flex cursor-pointer items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-[1.375rem] leading-tight font-bold text-ink [font-stretch:87.5%]">
                      {job.role}
                    </h3>
                    <p className="mt-1 font-display text-[0.9375rem] font-medium text-ink">
                      {job.company}, {job.location}
                    </p>
                    <p className="font-display text-sm text-graphite tabular-nums">{job.dates}</p>
                  </div>
                  <ChevronIcon />
                </summary>
                <ul className="mt-4 list-disc space-y-2.5 pl-5 marker:text-graphite">
                  {job.bullets.map((bullet, j) => (
                    <li key={j}>{bullet}</li>
                  ))}
                </ul>
              </details>
            </article>
          )
        })}
      </div>
    </div>
  )
}
