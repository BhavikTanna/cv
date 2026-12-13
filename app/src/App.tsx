import type { ReactNode } from 'react'
import { ExperienceTimeline } from './components/ExperienceTimeline'
import { MobileSectionNav } from './components/MobileSectionNav'
import profilePhoto from './assets/profile.jpg'
import { education, profile, projects, skillGroups, topSkills, writing } from './data/cv'

function MailIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.2c0 4.5 2.87 8.31 6.84 9.66.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.61-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.9-.63.07-.62.07-.62 1 .07 1.53 1.04 1.53 1.04.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.05 0-1.12.39-2.03 1.03-2.74-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 2.5-.35c.85 0 1.7.12 2.5.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.71 1.03 1.62 1.03 2.74 0 3.92-2.34 4.78-4.57 5.04.36.32.68.95.68 1.92 0 1.39-.01 2.51-.01 2.85 0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.2C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LocationIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function InlineList({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`inline-list ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

const contactLink =
  'inline-flex items-center gap-2 underline decoration-rule decoration-2 underline-offset-4 transition-colors hover:decoration-hivis'

function Entry({ title, date, subtitle, children }: { title: string; date: string; subtitle: string; children?: ReactNode }) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-display text-[1.375rem] leading-tight font-bold text-ink decoration-hivis decoration-[3px] underline-offset-[5px] [font-stretch:87.5%] group-hover:underline">
          {title}
        </h3>
        <span className="font-display text-sm text-graphite tabular-nums">{date}</span>
      </div>
      <p className="mt-1 font-display text-[0.9375rem] font-medium text-ink">{subtitle}</p>
      {children}
    </>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-[110rem] px-5 sm:px-8 lg:px-12">
        <header className="pt-10 pb-10 sm:pt-16 lg:pb-14">
          <h1 className="type-name text-ink">{profile.name}</h1>

          <div className="mt-7 flex flex-col gap-7 lg:mt-9 lg:flex-row lg:items-end lg:justify-between">
            <div className="font-display">
              <p className="text-2xl font-semibold text-ink [font-stretch:87.5%] sm:text-[1.75rem]">{profile.title}</p>
              <p className="mt-1 flex items-center gap-1.5 text-graphite">
                <LocationIcon />
                <span>{profile.location}</span>
              </p>
              <InlineList items={topSkills} className="mt-3 text-[0.9375rem] text-graphite" />
            </div>

            <div className="flex flex-col gap-4 font-display text-[0.9375rem] lg:items-end">
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <a href={`mailto:${profile.email}`} className={contactLink}>
                  <MailIcon />
                  {profile.email}
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className={contactLink}>
                  <LinkedInIcon />
                  LinkedIn
                </a>
                <a href={profile.github} target="_blank" rel="noreferrer" className={contactLink}>
                  <GitHubIcon />
                  GitHub
                </a>
              </div>
              <a
                href="/bhavik-tanna-cv.pdf"
                download
                className="inline-flex items-center gap-2 self-start rounded-[3px] bg-ink px-4 py-2.5 font-semibold text-paper transition-colors hover:bg-hivis hover:text-on-hivis lg:self-auto"
              >
                <DownloadIcon />
                Download CV (PDF)
              </a>
            </div>
          </div>
        </header>

        <MobileSectionNav />

        <main>
          <div className="cv-section">
            <img
              src={profilePhoto}
              alt={profile.name}
              className="h-24 w-24 rounded-[4px] object-cover lg:h-44 lg:w-44 lg:self-center"
            />
            <p className="text-xl leading-[1.55] lg:self-center text-ink sm:text-[1.3125rem]">{profile.summary}</p>
          </div>

          <section id="experience" className="cv-section">
            <h2 className="cv-section-title">Experience</h2>
            <ExperienceTimeline />
          </section>

          {/*
            Sits directly after Experience because it is the evidence for the
            summary's "I stay hands-on" claim, which matters more here than
            Education does at this point in a career.
          */}
          <section id="projects" className="cv-section">
            <h2 className="cv-section-title">Projects</h2>
            <div className="space-y-10">
              {projects.map((project) => {
                // Brickwords is served from a path on this same domain, so it
                // should not open in a new tab the way an external link does.
                const isExternal = project.url.startsWith('http')
                return (
                  <a
                    key={project.url}
                    href={project.url}
                    {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="group block"
                  >
                    <Entry title={project.name} date={project.date} subtitle={project.tagline}>
                      <p className="mt-3">{project.summary}</p>
                      <InlineList items={project.tech} className="mt-3 font-display text-[0.9375rem] text-graphite" />
                    </Entry>
                  </a>
                )
              })}
            </div>
          </section>

          <section id="skills" className="cv-section">
            <h2 className="cv-section-title">Skills</h2>
            <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-y-6">
              {skillGroups.map((group) => (
                <div key={group.label} className="contents">
                  <dt className="mt-3 font-display font-semibold text-ink first:mt-0 sm:mt-0">{group.label}</dt>
                  <dd>
                    <InlineList items={group.items} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="writing" className="cv-section">
            <h2 className="cv-section-title">Writing</h2>
            <div className="space-y-10">
              {writing.map((post) => (
                <a key={post.url} href={post.url} target="_blank" rel="noreferrer" className="group block">
                  <Entry title={post.title} date={post.date} subtitle={post.publication}>
                    <p className="mt-3">{post.summary}</p>
                  </Entry>
                </a>
              ))}
            </div>
          </section>

          <section id="education" className="cv-section">
            <h2 className="cv-section-title">Education</h2>
            <div>
              {education.map((entry) => (
                <Entry key={entry.school} title={entry.school} date={entry.dates} subtitle={entry.qualification} />
              ))}
            </div>
          </section>
        </main>

        <div className="h-16" />
      </div>
    </div>
  )
}

export default App
