import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExperienceTimeline } from './ExperienceTimeline'
import { experience } from '../data/cv'

describe('ExperienceTimeline', () => {
  it('renders a heading for every role in the experience data', () => {
    render(<ExperienceTimeline />)

    const headings = screen.getAllByRole('heading', { level: 3 })
    expect(headings).toHaveLength(experience.length)

    const roleCounts = new Map<string, number>()
    for (const job of experience) {
      roleCounts.set(job.role, (roleCounts.get(job.role) ?? 0) + 1)
    }
    for (const [role, count] of roleCounts) {
      expect(screen.getAllByRole('heading', { level: 3, name: role })).toHaveLength(count)
    }
  })

  it('renders company, location and dates for each entry', () => {
    render(<ExperienceTimeline />)

    // Principal Engineer and Tech Lead are both Dunelm, Leicester.
    expect(screen.getAllByText('Dunelm, Leicester')).toHaveLength(2)
    expect(screen.getByText('November 2022 - Present (3 years 10 months)')).toBeInTheDocument()
    expect(screen.getByText('Thales, Greater Leicester Area')).toBeInTheDocument()
  })

  it('opens roles by default unless marked defaultOpen: false', () => {
    const { container } = render(<ExperienceTimeline />)
    const detailsElements = container.querySelectorAll('details')

    expect(detailsElements).toHaveLength(experience.length)

    detailsElements.forEach((details, i) => {
      const shouldBeOpen = experience[i].defaultOpen !== false
      expect(details.open).toBe(shouldBeOpen)
    })
  })

  it('collapses the pre-2019 roles (Infotec, UTC Aerospace, Thales) by default', () => {
    const { container } = render(<ExperienceTimeline />)
    const detailsElements = [...container.querySelectorAll('details')]

    const collapsedCompanies = ['Infotec UK Ltd', 'UTC Aerospace Systems', 'Thales']
    for (const company of collapsedCompanies) {
      const index = experience.findIndex((job) => job.company === company)
      expect(detailsElements[index].open).toBe(false)
    }
  })

  it('renders bullet points for the most recent role', () => {
    render(<ExperienceTimeline />)
    const [principalEngineer] = experience

    for (const bullet of principalEngineer.bullets) {
      expect(screen.getByText(bullet)).toBeInTheDocument()
    }
  })

  it('draws one career bar segment per role, linked to that role', () => {
    render(<ExperienceTimeline />)
    const bar = within(screen.getByRole('figure', { name: /Career timeline/ }))

    const segments = bar.getAllByRole('link')
    expect(segments).toHaveLength(experience.length)
    // The bar reads oldest to newest, the list newest to oldest.
    expect(segments[0]).toHaveAccessibleName(/Software Engineer at Thales/)
    expect(segments.at(-1)).toHaveAttribute('href', '#role-0')
  })

  it('highlights the current role on the bar to start with', () => {
    render(<ExperienceTimeline />)
    const current = screen.getByRole('link', { name: /Principal Engineer at Dunelm/ })
    expect(current).toHaveAttribute('aria-current', 'true')
  })

  it('opens a collapsed role and highlights it when its segment is clicked', async () => {
    const user = userEvent.setup()
    const { container } = render(<ExperienceTimeline />)
    const thalesIndex = experience.findIndex((job) => job.company === 'Thales')
    const details = container.querySelectorAll('details')[thalesIndex]
    expect(details.open).toBe(false)

    const segment = screen.getByRole('link', { name: /at Thales/ })
    await user.click(segment)

    expect(details.open).toBe(true)
    expect(segment).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: /Principal Engineer at Dunelm/ })).not.toHaveAttribute('aria-current')
  })
})
