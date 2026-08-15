import { useEffect, useRef, useState } from 'react'
import { experience } from '../data/cv'

function ChevronIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-gray-400 transition-transform motion-safe:duration-200 group-open:rotate-180 dark:text-gray-500"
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

export function ExperienceTimeline() {
  const itemRefs = useRef<(HTMLElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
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

  return (
    <div className="relative space-y-6">
      <div aria-hidden className="absolute top-2 bottom-2 left-[5px] w-px bg-gray-200 dark:bg-gray-800" />

      {experience.map((job, i) => {
        const isActive = i === activeIndex
        return (
          <article
            key={`${job.company}-${job.role}-${i}`}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            className="relative pl-8"
          >
            <span
              aria-hidden
              className={`absolute top-1.5 left-0 h-3 w-3 rounded-full border-2 bg-white transition-colors motion-safe:duration-300 dark:bg-gray-950 ${
                isActive ? 'border-indigo-600 dark:border-indigo-400' : 'border-gray-300 dark:border-gray-700'
              }`}
            />
            <div
              className={`transition-opacity motion-safe:duration-300 ${isActive ? 'opacity-100' : 'opacity-60'}`}
            >
              <details className="group" open={job.defaultOpen !== false}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{job.role}</h3>
                      <span className="text-sm text-gray-400 dark:text-gray-500">{job.dates}</span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {job.company} · {job.location}
                    </p>
                  </div>
                  <ChevronIcon />
                </summary>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {job.bullets.map((bullet, j) => (
                    <li key={j}>{bullet}</li>
                  ))}
                </ul>
              </details>
            </div>
          </article>
        )
      })}
    </div>
  )
}
