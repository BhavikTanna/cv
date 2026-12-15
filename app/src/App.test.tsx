import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import App from './App'
import { education, profile, projects, skillGroups, topSkills, writing } from './data/cv'

describe('App', () => {
  it('renders the name, title and location', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeInTheDocument()
    // profile.title ("Principal Engineer") also appears as an experience role heading,
    // so scope this check to the byline paragraph specifically.
    expect(screen.getByText(profile.title, { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByText(profile.location)).toBeInTheDocument()
  })

  it('renders the professional summary', () => {
    render(<App />)
    expect(screen.getByText(profile.summary)).toBeInTheDocument()
  })

  it('links contact details to the right destinations', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: /tanna_bhavik@hotmail.co.uk/ })).toHaveAttribute(
      'href',
      `mailto:${profile.email}`,
    )
    expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', profile.linkedin)
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', profile.github)
  })

  it('renders the top skill pills', () => {
    render(<App />)
    // Some top skills (e.g. "Technical Strategy") also appear in the Skills &
    // Technologies tag list, so allow for more than one match.
    for (const skill of topSkills) {
      expect(screen.getAllByText(skill).length).toBeGreaterThan(0)
    }
  })

  it('links the download button at the generated PDF', () => {
    render(<App />)
    const downloadLink = screen.getByRole('link', { name: /Download CV/ })
    expect(downloadLink).toHaveAttribute('href', '/bhavik-tanna-cv.pdf')
    expect(downloadLink).toHaveAttribute('download')
  })

  it('renders every skill group and a sample of its items', () => {
    render(<App />)
    // Scoped to the Skills aside: several of these technologies also appear as
    // tags on a project, so an unscoped query matches more than one node.
    const skills = within(document.getElementById('skills') as HTMLElement)
    for (const group of skillGroups) {
      expect(skills.getByText(group.label)).toBeInTheDocument()
      expect(skills.getByText(group.items[0])).toBeInTheDocument()
    }
  })

  it('renders each education entry', () => {
    render(<App />)
    for (const entry of education) {
      expect(screen.getByText(entry.school)).toBeInTheDocument()
      expect(screen.getByText(entry.qualification)).toBeInTheDocument()
    }
  })

  it('renders each project as a link to where it is hosted', () => {
    render(<App />)
    for (const project of projects) {
      const link = screen.getByRole('link', { name: new RegExp(project.name) })
      expect(link).toHaveAttribute('href', project.url)
      expect(screen.getByText(project.summary)).toBeInTheDocument()
    }
  })

  it('keeps same-origin project links in this tab and sends external ones away', () => {
    render(<App />)
    for (const project of projects) {
      const link = screen.getByRole('link', { name: new RegExp(project.name) })
      if (project.url.startsWith('http')) {
        expect(link).toHaveAttribute('target', '_blank')
        // Without noreferrer a new tab can reach back via window.opener.
        expect(link).toHaveAttribute('rel', 'noreferrer')
      } else {
        expect(link).not.toHaveAttribute('target')
      }
    }
  })

  it('tags each project with the technologies it was built with', () => {
    render(<App />)
    for (const project of projects) {
      // Scoped to the project's own link: projects share technologies with each
      // other as well as with the Skills section.
      const entry = within(screen.getByRole('link', { name: new RegExp(project.name) }))
      expect(project.tech.length).toBeGreaterThan(0)
      for (const item of project.tech) {
        expect(entry.getByText(item)).toBeInTheDocument()
      }
    }
  })

  it('renders each writing entry as a link out to the source', () => {
    render(<App />)
    for (const post of writing) {
      expect(screen.getByRole('link', { name: new RegExp(post.title) })).toHaveAttribute('href', post.url)
    }
  })
})
