const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]

export type Span = {
  /** Fractional years, e.g. 2022.83 for November 2022. */
  start: number
  end: number
  startYear: number
  /** Null while the role is ongoing. */
  endYear: number | null
}

const monthIndex = (name: string) => {
  const i = MONTHS.indexOf(name.toLowerCase())
  if (i === -1) throw new Error(`Unrecognised month "${name}"`)
  return i
}

/**
 * Reads the human-written date strings in cv.ts, such as
 * "November 2022 - Present (3 years 10 months)", into numbers the career bar can plot.
 */
export function parseSpan(dates: string, now: Date = new Date()): Span {
  const match = /^(\w+) (\d{4}) - (?:(Present)|(\w+) (\d{4}))/.exec(dates)
  if (!match) throw new Error(`Unrecognised date range "${dates}"`)

  const [, startMonth, startYearText, present, endMonth, endYearText] = match
  const startYear = Number(startYearText)
  const start = startYear + monthIndex(startMonth) / 12

  if (present) {
    return { start, end: now.getFullYear() + (now.getMonth() + 1) / 12, startYear, endYear: null }
  }
  const endYear = Number(endYearText)
  return { start, end: endYear + (monthIndex(endMonth) + 1) / 12, startYear, endYear }
}

export const formatYears = (span: Span) =>
  span.endYear === null
    ? `${span.startYear} to now`
    : span.endYear === span.startYear
      ? `${span.startYear}`
      : `${span.startYear} to ${span.endYear}`
