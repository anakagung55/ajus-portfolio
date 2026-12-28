import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { profile } from './data/profile'
import type { Language, Theme } from './data/profile'
import { projects } from './data/projects'
import type { PortfolioProject, ProjectCategory } from './data/projects'
import './App.css'

type IconName =
  | 'overview'
  | 'work'
  | 'experience'
  | 'stack'
  | 'certs'
  | 'contact'
  | 'sun'
  | 'moon'
  | 'arrow'
  | 'close'
  | 'copy'
  | 'check'
  | 'data'
  | 'web'
  | 'automation'
  | 'external'

type NavKey = 'overview' | 'work' | 'experience' | 'stack' | 'certs' | 'contact'
type CvTrack = 'dataFullstack' | 'itM365'
type UiStrings = (typeof profile.interface)[Language]

const icons: Record<IconName, ReactNode> = {
  overview: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  work: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M8 5V3.5h8V5M3 10h18M10 10v2h4v-2" />
    </>
  ),
  experience: (
    <>
      <path d="M5 4v16M19 4v16M5 8h14M5 16h14" />
      <circle cx="5" cy="8" r="2" />
      <circle cx="19" cy="16" r="2" />
    </>
  ),
  stack: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  certs: (
    <>
      <circle cx="12" cy="9" r="6.5" />
      <path d="m8 14-1 7 5-2.5 5 2.5-1-7" />
      <path d="m9.5 9 1.7 1.7L14.8 7" />
    </>
  ),
  contact: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  moon: <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  data: (
    <>
      <path d="M4 19V5m0 14h16" />
      <path d="m7 15 4-4 3 2 5-6" />
      <circle cx="7" cy="15" r="1" />
      <circle cx="11" cy="11" r="1" />
      <circle cx="14" cy="13" r="1" />
      <circle cx="19" cy="7" r="1" />
    </>
  ),
  web: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M7 6.5h.01M10 6.5h.01M8 14l-2 2 2 2m8-4 2 2-2 2m-2-5-2 6" />
    </>
  ),
  automation: (
    <>
      <path d="M8 8h8v8H8zM4 4h3v3H4zm13 0h3v3h-3zM4 17h3v3H4zm13 0h3v3h-3z" />
      <path d="M7 5.5h3m4 0h3m-10 13h3m4 0h3M5.5 7v3m0 4v3m13-10v3m0 4v3" />
    </>
  ),
  external: <path d="M13 5h6v6m0-6-9 9" />,
}

function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  )
}

const navItems: { key: NavKey; icon: IconName; target: string }[] = [
  { key: 'overview', icon: 'overview', target: 'overview' },
  { key: 'work', icon: 'work', target: 'work' },
  { key: 'experience', icon: 'experience', target: 'experience' },
  { key: 'stack', icon: 'stack', target: 'stack' },
  { key: 'certs', icon: 'certs', target: 'certs' },
  { key: 'contact', icon: 'contact', target: 'contact' },
]

function LanguageToggle({
  language,
  setLanguage,
  label,
}: {
  language: Language
  setLanguage: (language: Language) => void
  label: string
}) {
  return (
    <div className="language-toggle" role="group" aria-label={label}>
      {(['en', 'id'] as const).map((item) => (
        <button
          aria-pressed={language === item}
          className={language === item ? 'selected' : ''}
          key={item}
          onClick={() => setLanguage(item)}
          type="button"
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

function ThemeToggle({
  theme,
  onToggle,
  label,
}: {
  theme: Theme
  onToggle: () => void
  label: string
}) {
  return (
    <button aria-label={label} className="theme-toggle" onClick={onToggle} type="button">
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}

function Navigation({
  language,
  activeSection,
  mobile = false,
}: {
  language: Language
  activeSection: NavKey
  mobile?: boolean
}) {
  const navLabels = profile.nav[language]

  return (
    <nav
      aria-label={profile.interface[language].navigationLabel}
      className={mobile ? 'mobile-bottom-nav' : 'rail-navigation'}
    >
      {navItems.map(({ key, icon, target }) => (
        <a
          aria-current={activeSection === key ? 'location' : undefined}
          className={`nav-link${activeSection === key ? ' active' : ''}`}
          href={`#${target}`}
          key={key}
          title={navLabels[key]}
        >
          <Icon name={icon} />
          <span>{navLabels[key]}</span>
        </a>
      ))}
    </nav>
  )
}

function Portrait({ name }: { name: string }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className="portrait-shell">
      {imageFailed ? (
        <span className="portrait-fallback" aria-label={name}>
          AA
        </span>
      ) : (
        <img
          alt={name}
          className="portrait-image"
          onError={() => setImageFailed(true)}
          src="/images/profile.jpg"
        />
      )}
      <span className="terminal-badge" aria-hidden="true">&lt;/&gt;</span>
    </div>
  )
}

function ProjectPreview({
  project,
  large = false,
  unavailableText,
}: {
  project: PortfolioProject
  large?: boolean
  unavailableText: string
}) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className={`project-preview${large ? ' project-preview-large' : ''}`}>
      <div className="preview-placeholder" aria-hidden="true">
        <div className="preview-grid" />
        <div className="preview-content">
          <span className="preview-window-mark">● ● ●</span>
          <span className="preview-filename">{project.imageName}</span>
          <span className="preview-terminal">{unavailableText}</span>
        </div>
      </div>
      {!imageFailed && (
        <img
          alt=""
          className="project-image"
          onError={() => setImageFailed(true)}
          src={project.image}
        />
      )}
      <span className="preview-index">{project.id.toUpperCase()}</span>
    </div>
  )
}

function ProjectDialog({
  project,
  strings,
  language,
  onClose,
}: {
  project: PortfolioProject
  strings: UiStrings
  language: Language
  onClose: () => void
}) {
  const closeButton = useRef<HTMLButtonElement>(null)
  const localized = (value: Record<Language, string>) => value[language]

  useEffect(() => {
    closeButton.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="dialog-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby={`dialog-title-${project.id}`}
        aria-modal="true"
        className="project-dialog"
        role="dialog"
      >
        <div className="dialog-topbar">
          <span className="mono-label">{project.id.toUpperCase()} / {project.period}</span>
          <button
            aria-label={strings.close}
            className="icon-button"
            onClick={onClose}
            ref={closeButton}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="dialog-scroll">
          <ProjectPreview large project={project} unavailableText={strings.previewUnavailable} />
          <div className="dialog-title-row">
            <div>
              <div className="project-categories">
                {project.categories.map((category) => (
                  <span className="category-pill" key={category}>
                    {strings.filters[category]}
                  </span>
                ))}
              </div>
              <h2 id={`dialog-title-${project.id}`}>{project.title}</h2>
              <p className="dialog-summary">{localized(project.summary)}</p>
            </div>
          </div>
          <div className="detail-grid">
            <section className="detail-block">
              <h3>{strings.problem}</h3>
              <p>{localized(project.problem)}</p>
            </section>
            <section className="detail-block">
              <h3>{strings.implementation}</h3>
              <p>{localized(project.implementation)}</p>
            </section>
            <section className="detail-block detail-block-wide">
              <h3>{strings.deliverables}</h3>
              <ul>
                {project.deliverables[language].map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
            <section className="detail-block detail-block-wide">
              <h3>{strings.techStack}</h3>
              {project.stack.length ? (
                <div className="tag-list">
                  {project.stack.map((item) => <span className="stack-tag" key={item}>{item}</span>)}
                </div>
              ) : (
                <p className="detail-muted">{strings.stackNotListed}</p>
              )}
            </section>
            {project.links.length > 0 && (
              <section className="detail-block detail-block-wide">
                <h3>{strings.links}</h3>
                <div className="project-links">
                  {project.links.map((link) => (
                    <a href={link.url} key={link.url} rel="noreferrer" target="_blank">
                      {link.label}<Icon name="external" />
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

function ProjectCard({
  project,
  index,
  strings,
  language,
  onOpen,
}: {
  project: PortfolioProject
  index: number
  strings: UiStrings
  language: Language
  onOpen: (project: PortfolioProject) => void
}) {
  return (
    <button
      aria-label={`${strings.openProject}: ${project.title}`}
      className="project-card"
      onClick={() => onOpen(project)}
      type="button"
    >
      <ProjectPreview project={project} unavailableText={strings.previewUnavailable} />
      <div className="project-card-content">
        <div className="project-card-meta">
          <span className="mono-label">{String(index + 1).padStart(2, '0')}</span>
          <span className="mono-label">{project.period}</span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary[language]}</p>
        <div className="tag-list">
          {project.stack.slice(0, 4).map((item) => (
            <span className="stack-tag" key={item}>{item}</span>
          ))}
          {!project.stack.length && project.categories.map((category) => (
            <span className="stack-tag" key={category}>{strings.filters[category]}</span>
          ))}
        </div>
      </div>
    </button>
  )
}

function App() {
  const [language, setLanguage] = useState<Language>('en')
  const [theme, setTheme] = useState<Theme>(() => (
    localStorage.getItem('ajus-portfolio-theme') === 'light' ? 'light' : 'dark'
  ))
  const [activeSection, setActiveSection] = useState<NavKey>('overview')
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all')
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null)
  const [cvMenuOpen, setCvMenuOpen] = useState(false)
  const [selectedCvTrack, setSelectedCvTrack] = useState<CvTrack | null>(null)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const strings = profile.interface[language]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('ajus-portfolio-theme', theme)
  }, [theme])

  useEffect(() => {
    const sections = navItems
      .map(({ target }) => document.getElementById(target))
      .filter((section): section is HTMLElement => section !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActiveSection(visible.target.id as NavKey)
      },
      { rootMargin: '-15% 0px -65% 0px', threshold: [0, 0.15, 0.35, 0.6] },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (copyStatus === 'idle') return
    const timeout = window.setTimeout(() => setCopyStatus('idle'), 2400)
    return () => window.clearTimeout(timeout)
  }, [copyStatus])

  const filteredProjects = filter === 'all'
    ? projects
    : projects.filter((project) => project.categories.includes(filter))

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  const cvTrackLabel: Record<CvTrack, string> = {
    dataFullstack: strings.cvDataTrack,
    itM365: strings.cvSystemsTrack,
  }

  const selectCvTrack = (track: CvTrack) => {
    setSelectedCvTrack(track)
    setCvMenuOpen(false)
  }

  const cvRequestHref = `mailto:${profile.email}?subject=${encodeURIComponent(profile.cvRequestSubject[language])}`
  const closeProject = useCallback(() => setActiveProject(null), [])

  return (
    <div className="app-shell">
      <aside aria-label="Workspace navigation" className="desktop-rail">
        <a aria-label={`${profile.name} overview`} className="rail-brand" href="#overview">AA</a>
        <Navigation activeSection={activeSection} language={language} />
        <div className="rail-controls">
          <LanguageToggle label={strings.language} language={language} setLanguage={setLanguage} />
          <ThemeToggle
            label={theme === 'dark' ? strings.themeDark : strings.themeLight}
            onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            theme={theme}
          />
        </div>
      </aside>

      <header className="mobile-topbar">
        <a className="mobile-brand" href="#overview">
          <span className="mobile-monogram">AA</span>
          <span>{profile.name}</span>
        </a>
        <div className="mobile-controls">
          <LanguageToggle label={strings.language} language={language} setLanguage={setLanguage} />
          <ThemeToggle
            label={theme === 'dark' ? strings.themeDark : strings.themeLight}
            onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            theme={theme}
          />
        </div>
      </header>

      <Navigation activeSection={activeSection} language={language} mobile />

      <main className="workspace-main">
        <section aria-labelledby="hero-title" className="hero-card bento-card" id="overview">
          <div className="hero-copy">
            <div className="availability-pill">
              <span className="status-dot" />
              {strings.available}
            </div>
            <p className="hero-overline mono-label">{strings.portfolioMeta}</p>
            <h1 id="hero-title">{profile.name}</h1>
            <p className="hero-role">{strings.role}</p>
            <p className="hero-summary">{strings.summary}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">
                {strings.exploreWork}<Icon name="arrow" />
              </a>
              <div className="cv-control">
                <button
                  aria-controls="cv-menu"
                  aria-expanded={cvMenuOpen}
                  className="button button-secondary"
                  onClick={() => setCvMenuOpen(!cvMenuOpen)}
                  type="button"
                >
                  {strings.downloadCv}<span className="button-chevron">⌄</span>
                </button>
                {cvMenuOpen && (
                  <div className="cv-menu" id="cv-menu" role="group" aria-label={strings.cvMenuLabel}>
                    {(['dataFullstack', 'itM365'] as const).map((track) => (
                      profile.cvReady ? (
                        <a
                          href={profile.cvPaths[track][language]}
                          key={track}
                          onClick={() => setCvMenuOpen(false)}
                          download
                        >
                          {cvTrackLabel[track]}
                        </a>
                      ) : (
                        <button key={track} onClick={() => selectCvTrack(track)} type="button">
                          {cvTrackLabel[track]}
                        </button>
                      )
                    ))}
                  </div>
                )}
              </div>
            </div>
            {selectedCvTrack && !profile.cvReady && (
              <div className="cv-status" role="status">
                <span>{cvTrackLabel[selectedCvTrack]} — {strings.cvComingSoon}</span>
                <a href={cvRequestHref}>{strings.requestCv}</a>
              </div>
            )}
          </div>
          <div className="hero-portrait-panel">
            <div className="portrait-coordinate mono-label">{strings.locationCode}</div>
            <Portrait name={profile.name} />
            <div className="portrait-caption mono-label">{strings.profileMeta}</div>
          </div>
        </section>

        <section aria-label="Portfolio summary" className="metrics-grid">
          {strings.metrics.map((metric, index) => (
            <a className="metric-card bento-card" href={`#${metric.target}`} key={metric.target}>
              <span className="metric-index mono-label">0{index + 1} / METRIC</span>
              <span className="metric-value">{metric.value}</span>
              <span className="metric-label">{metric.label}</span>
              <Icon className="metric-arrow" name="arrow" />
            </a>
          ))}
        </section>

        <section aria-labelledby="capabilities-title" className="content-section" id="stack">
          <div className="section-heading">
            <div>
              <p className="section-kicker mono-label">{strings.capabilitiesEyebrow}</p>
              <h2 id="capabilities-title">{strings.capabilitiesTitle}</h2>
            </div>
            <span className="section-aside mono-label">{strings.capabilitiesAside}</span>
          </div>
          <div className="capability-grid">
            {profile.capabilityGroups.map((capability, index) => (
              <article className="capability-card bento-card" key={capability.id}>
                <div className="capability-heading">
                  <span className="capability-icon">
                    <Icon name={capability.id === 'data' ? 'data' : capability.id === 'web' ? 'web' : 'automation'} />
                  </span>
                  <span className="mono-label">0{index + 1}</span>
                </div>
                <h3>{capability.title[language]}</h3>
                <p>{capability.description[language]}</p>
                <div className="tag-list">
                  {capability.skills.map((skill) => <span className="stack-tag" key={skill}>{skill}</span>)}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="work-title" className="content-section" id="work">
          <div className="section-heading">
            <div>
              <p className="section-kicker mono-label">02 / {strings.workEyebrow}</p>
              <h2 id="work-title">{strings.workTitle}</h2>
            </div>
            <span className="section-aside mono-label">{String(filteredProjects.length).padStart(2, '0')} / 04</span>
          </div>
          <div aria-label={strings.workTitle} className="filter-tabs" role="group">
            {(['all', 'Data & BI', 'Full-Stack', 'Automation & M365'] as const).map((key) => (
              <button
                aria-pressed={filter === key}
                className={filter === key ? 'filter-tab active' : 'filter-tab'}
                key={key}
                onClick={() => setFilter(key)}
                type="button"
              >
                {key === 'all' ? strings.filters.all : strings.filters[key]}
                <span>{key === 'all' ? projects.length : projects.filter((project) => project.categories.includes(key)).length}</span>
              </button>
            ))}
          </div>
          <div className="project-grid">
            {filteredProjects.map((project) => (
              <ProjectCard
                index={projects.findIndex((item) => item.id === project.id)}
                key={project.id}
                language={language}
                onOpen={setActiveProject}
                project={project}
                strings={strings}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="experience-title" className="content-section" id="experience">
          <div className="section-heading">
            <div>
              <p className="section-kicker mono-label">{strings.careerEyebrow}</p>
              <h2 id="experience-title">{strings.experienceTitle}</h2>
            </div>
            <span className="section-aside mono-label">{strings.experienceAside}</span>
          </div>
          <div className="experience-list bento-card">
            {profile.experience.map((entry, index) => (
              <article className="experience-entry" key={entry.organization}>
                <span className="experience-index mono-label">0{index + 1}</span>
                <div className="experience-main">
                  <div className="experience-heading">
                    <h3>{entry.organization}</h3>
                    <span className="experience-location">{entry.location[language]}</span>
                  </div>
                  <p className="experience-role">{entry.role[language]}</p>
                  <p className="experience-summary">{entry.summary[language]}</p>
                </div>
                <span className="experience-date mono-label">
                  {typeof entry.period === 'string' ? entry.period : entry.period[language]}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="certs-title" className="content-section" id="certs">
          <div className="section-heading">
            <div>
              <p className="section-kicker mono-label">{strings.learningEyebrow}</p>
              <h2 id="certs-title">{strings.certsTitle}</h2>
            </div>
            <span className="section-aside mono-label">{strings.certificationsAside}</span>
          </div>
          <div className="certification-grid">
            {profile.certifications.map((cert, index) => (
              <article className="cert-card bento-card" key={cert.name}>
                <div className="cert-topline">
                  <span className="cert-mark">{String(index + 1).padStart(2, '0')}</span>
                  <span className="mono-label">{cert.date || strings.verified}</span>
                </div>
                <h3>{cert.name}</h3>
                <p>{cert.issuer}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="contact-card bento-card" id="contact">
          <div className="contact-main">
            <p className="section-kicker mono-label">{strings.contactEyebrow}</p>
            <h2>{strings.contactTitle}</h2>
            <p>{strings.contactPrompt}</p>
          </div>
          <div className="contact-links">
            <div className="email-row">
              <a className="email-address" href={`mailto:${profile.email}`}>{profile.email}</a>
              <button
                aria-label={copyStatus === 'copied' ? strings.copied : strings.copyEmail}
                className="copy-button"
                onClick={copyEmail}
                type="button"
              >
                <Icon name={copyStatus === 'copied' ? 'check' : 'copy'} />
                <span>{copyStatus === 'copied' ? strings.copied : strings.copyEmail}</span>
              </button>
            </div>
            {copyStatus === 'failed' && <p className="copy-error" role="status">{strings.copyFailed}</p>}
            <a className="social-link" href={profile.linkedin} rel="noreferrer" target="_blank">
              LinkedIn <Icon name="external" />
            </a>
            {profile.githubUrl ? (
              <a className="social-link" href={profile.githubUrl} rel="noreferrer" target="_blank">
                GitHub <Icon name="external" />
              </a>
            ) : (
              <span className="social-link github-placeholder">
                GitHub <code>{strings.githubTodo}</code>
              </span>
            )}
          </div>
          <div className="footer-bottom">
            <a className="footer-brand" href="#overview"><span>AA</span>{profile.name}</a>
            <span>{strings.footer}</span>
            <span className="mono-label">© {profile.copyrightYear}</span>
          </div>
        </footer>
      </main>

      {activeProject && (
        <ProjectDialog
          language={language}
          onClose={closeProject}
          project={activeProject}
          strings={strings}
        />
      )}

      <span className="sr-only" aria-live="polite">
        {copyStatus === 'copied' ? strings.copied : ''}
      </span>
    </div>
  )
}

export default App
