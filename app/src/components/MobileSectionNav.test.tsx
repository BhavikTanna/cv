import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MobileSectionNav } from './MobileSectionNav'

// Stand-ins for the real page sections MobileSectionNav looks up by id.
function renderWithSectionTargets() {
  return render(
    <>
      <MobileSectionNav />
      <div id="experience" />
      <div id="skills" />
      <div id="education" />
      <div id="writing" />
    </>,
  )
}

describe('MobileSectionNav', () => {
  it('renders a link for each section pointing at its anchor', () => {
    renderWithSectionTargets()

    expect(screen.getByRole('link', { name: 'Experience' })).toHaveAttribute('href', '#experience')
    expect(screen.getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills')
    expect(screen.getByRole('link', { name: 'Education' })).toHaveAttribute('href', '#education')
    expect(screen.getByRole('link', { name: 'Writing' })).toHaveAttribute('href', '#writing')
  })

  it('highlights Experience by default', () => {
    renderWithSectionTargets()

    expect(screen.getByRole('link', { name: 'Experience' })).toHaveClass('bg-indigo-600')
    expect(screen.getByRole('link', { name: 'Writing' })).not.toHaveClass('bg-indigo-600')
  })

  it('highlights whichever tab was just tapped', async () => {
    const user = userEvent.setup()
    renderWithSectionTargets()

    await user.click(screen.getByRole('link', { name: 'Education' }))

    expect(screen.getByRole('link', { name: 'Education' })).toHaveClass('bg-indigo-600')
    expect(screen.getByRole('link', { name: 'Experience' })).not.toHaveClass('bg-indigo-600')
  })

  it('switches the highlight to the last tapped tab, even for short trailing sections', async () => {
    const user = userEvent.setup()
    renderWithSectionTargets()

    await user.click(screen.getByRole('link', { name: 'Education' }))
    expect(screen.getByRole('link', { name: 'Education' })).toHaveClass('bg-indigo-600')

    await user.click(screen.getByRole('link', { name: 'Writing' }))
    expect(screen.getByRole('link', { name: 'Writing' })).toHaveClass('bg-indigo-600')
    expect(screen.getByRole('link', { name: 'Education' })).not.toHaveClass('bg-indigo-600')
  })
})
