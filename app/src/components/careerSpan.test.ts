import { describe, expect, it } from 'vitest'
import { formatYears, parseSpan } from './careerSpan'
import { experience } from '../data/cv'

describe('parseSpan', () => {
  it('reads a closed range, counting the end month as worked', () => {
    const span = parseSpan('December 2006 - August 2011 (4 years 9 months)')
    expect(span.start).toBeCloseTo(2006 + 11 / 12)
    expect(span.end).toBeCloseTo(2011 + 8 / 12)
    expect(formatYears(span)).toBe('2006 to 2011')
  })

  it('runs an ongoing role up to the current month', () => {
    const span = parseSpan('November 2022 - Present (3 years 10 months)', new Date(2026, 11, 13))
    expect(span.end).toBeCloseTo(2027)
    expect(span.endYear).toBeNull()
    expect(formatYears(span)).toBe('2022 to now')
  })

  it('understands every date string in the CV data', () => {
    for (const job of experience) {
      const span = parseSpan(job.dates)
      expect(span.end).toBeGreaterThan(span.start)
    }
  })

  it('rejects a string it cannot read rather than plotting nonsense', () => {
    expect(() => parseSpan('Summer 2020 onwards')).toThrow()
  })
})
