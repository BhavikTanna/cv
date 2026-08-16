import { ExperienceTimeline } from './components/ExperienceTimeline'
import { MobileSectionNav } from './components/MobileSectionNav'
import profilePhoto from './assets/profile.jpg'
import { education, profile, skillGroups, topSkills, writing } from './data/cv'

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

function Pill({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-indigo-600/10 px-3 py-1 text-sm text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
      {children}
    </span>
  )
}

function Tag({ children }: { children: string }) {
  return (
    <span className="inline-block rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
      {children}
    </span>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-white text-gray-700 dark:bg-gray-950 dark:text-gray-300">
      <div className="mx-auto max-w-5xl px-6 py-16 sm:px-8 lg:flex lg:items-start lg:gap-16">
        <MobileSectionNav />

        <aside className="mb-12 lg:sticky lg:top-16 lg:mb-0 lg:w-64 lg:shrink-0">
          <img
            src={profilePhoto}
            alt={profile.name}
            className="h-24 w-24 rounded-full object-cover ring-1 ring-gray-200 dark:ring-gray-800"
          />
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 dark:text-white">{profile.name}</h1>
          <p className="mt-2 text-lg text-indigo-600 dark:text-indigo-400">{profile.title}</p>

          <div className="mt-4 flex flex-col gap-y-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <LocationIcon />
              {profile.location}
            </span>
            <a href={`mailto:${profile.email}`} className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400">
              <MailIcon />
              {profile.email}
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <LinkedInIcon />
              LinkedIn
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <GitHubIcon />
              GitHub
            </a>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {topSkills.map((skill) => (
              <Pill key={skill}>{skill}</Pill>
            ))}
          </div>

          <a
            href="/bhavik-tanna-cv.pdf"
            download
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <DownloadIcon />
            Download CV (PDF)
          </a>

          <div id="skills" className="mt-10 scroll-mt-20 space-y-5">
            <h2 className="text-sm font-semibold tracking-widest text-gray-400 uppercase dark:text-gray-500">
              Skills & Technologies
            </h2>
            {skillGroups.map((group) => (
              <div key={group.label}>
                <h3 className="mb-2 text-xs font-medium text-gray-900 dark:text-white">{group.label}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <p className="mb-12 text-lg leading-relaxed text-gray-600 dark:text-gray-300">{profile.summary}</p>

          <section id="experience" className="mb-12 scroll-mt-20">
            <h2 className="mb-6 text-sm font-semibold tracking-widest text-gray-400 uppercase dark:text-gray-500">
              Experience
            </h2>
            <ExperienceTimeline />
          </section>

          <section id="education" className="mb-12 scroll-mt-20">
            <h2 className="mb-6 text-sm font-semibold tracking-widest text-gray-400 uppercase dark:text-gray-500">
              Education
            </h2>
            {education.map((entry) => (
              <div key={entry.school} className="border-l-2 border-gray-200 pl-5 dark:border-gray-800">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{entry.school}</h3>
                  <span className="text-sm text-gray-400 dark:text-gray-500">{entry.dates}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{entry.qualification}</p>
              </div>
            ))}
          </section>

          <section id="writing" className="scroll-mt-20">
            <h2 className="mb-6 text-sm font-semibold tracking-widest text-gray-400 uppercase dark:text-gray-500">
              Writing
            </h2>
            {writing.map((post) => (
              <a
                key={post.url}
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="group block border-l-2 border-gray-200 pl-5 dark:border-gray-800"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {post.title}
                  </h3>
                  <span className="text-sm text-gray-400 dark:text-gray-500">{post.date}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{post.publication}</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{post.summary}</p>
              </a>
            ))}
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
