import { createPortal } from 'react-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ArrowDownToLine, ArrowLeft, ArrowRight, ChevronDown, Copy, ExternalLink, FileText, Grid2X2, List, Star, X } from 'lucide-react'
import { ActionLink } from './components'
import { useToast } from './use-toast'
import { useSite } from './use-site'
import { categoryLabels, siteConfig } from './data/siteConfig'
import dockerIcon from 'simple-icons/icons/docker.svg?raw'
import fastapiIcon from 'simple-icons/icons/fastapi.svg?raw'
import gitIcon from 'simple-icons/icons/git.svg?raw'
import hubspotIcon from 'simple-icons/icons/hubspot.svg?raw'
import lookerIcon from 'simple-icons/icons/looker.svg?raw'
import n8nIcon from 'simple-icons/icons/n8n.svg?raw'
import nextIcon from 'simple-icons/icons/nextdotjs.svg?raw'
import pythonIcon from 'simple-icons/icons/python.svg?raw'
import reactIcon from 'simple-icons/icons/react.svg?raw'
import shopifyIcon from 'simple-icons/icons/shopify.svg?raw'
import streamlitIcon from 'simple-icons/icons/streamlit.svg?raw'
import typescriptIcon from 'simple-icons/icons/typescript.svg?raw'
import wordpressIcon from 'simple-icons/icons/wordpress.svg?raw'
import xeroIcon from 'simple-icons/icons/xero.svg?raw'
import zapierIcon from 'simple-icons/icons/zapier.svg?raw'
import {
  getCertificates,
  getEndorsements,
  getExperiences,
  getProjects,
  getResumes,
  incrementResumeDownload,
  submitEndorsement,
  submitMessage,
} from './lib/api'
import type { ApiResult } from './lib/api'
import type {
  Certificate,
  Experience,
  Endorsement,
  EndorsementRelationship,
  Project,
  ProjectCategory,
  Resume,
  ResumeTrack,
} from './lib/types'

function useApiData<T>(load: () => Promise<ApiResult<T>>, initial: T) {
  const [data, setData] = useState(initial)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    load()
      .then((result) => {
        if (!active) return
        setData(result.data)
      })
      .catch((loadError: unknown) => {
        if (import.meta.env.DEV) console.warn('Could not load page data.', loadError)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [load])

  return { data, loading }
}

const loadFeaturedProjects = () => getProjects({ featured: true })
const loadPublishedProjects = () => getProjects()
const loadPublishedExperiences = () => getExperiences()
const loadPublishedCertificates = () => getCertificates()
const loadResumes = () => getResumes()
const loadApprovedEndorsements = () => getEndorsements('approved')

const toolIcons: Record<string, string> = {
  Python: pythonIcon,
  React: reactIcon,
  TypeScript: typescriptIcon,
  'Next.js': nextIcon,
  FastAPI: fastapiIcon,
  Streamlit: streamlitIcon,
  n8n: n8nIcon,
  Zapier: zapierIcon,
  Docker: dockerIcon,
  WordPress: wordpressIcon,
  Shopify: shopifyIcon,
  'Looker Studio': lookerIcon,
  HubSpot: hubspotIcon,
  Xero: xeroIcon,
  Git: gitIcon,
}

const toolColors: Record<string, string> = {
  'Power BI': '#F2C811',
  Python: '#3776AB',
  SQL: '#A1A1AA',
  React: '#61DAFB',
  TypeScript: '#3178C6',
  'Next.js': '#F4F4F5',
  FastAPI: '#009688',
  Streamlit: '#FF4B4B',
  n8n: '#EA4B71',
  Zapier: '#FF4A00',
  'Microsoft 365': '#D83B01',
  'Entra ID': '#0078D4',
  Docker: '#2496ED',
  WordPress: '#21759B',
  Shopify: '#95BF47',
  Playwright: '#2EAD33',
  'Looker Studio': '#4285F4',
  HubSpot: '#FF7A59',
  Xero: '#13B5EA',
  Git: '#F05032',
}

function getIconPath(svg: string): string {
  return svg.match(/<path d="([^"]+)"/)?.[1] ?? ''
}

function DataNotice({ loading = false }: { loading?: boolean }) {
  const { t } = useSite()
  if (loading) return <p className="data-notice">{t('loading')}</p>
  return null
}

function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      element.classList.add('reveal-visible')
      return
    }

    const rect = element.getBoundingClientRect()
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      element.classList.add('reveal-visible')
      return
    }

    let safetyTimer = 0
    const reveal = () => {
      if (element.classList.contains('reveal-visible')) return
      element.classList.remove('reveal-pending')
      element.classList.add('reveal-visible')
      observer?.disconnect()
      window.clearTimeout(safetyTimer)
    }
    let observer: IntersectionObserver | null = null
    element.classList.add('reveal-pending')
    observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) reveal()
    }, { threshold: 0.01, rootMargin: '0px 0px -10px 0px' })
    observer.observe(element)
    safetyTimer = window.setTimeout(reveal, 1200)
    return () => {
      observer?.disconnect()
      window.clearTimeout(safetyTimer)
    }
  }, [])

  return ref
}

function PageHeading({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="page-heading">
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
    </div>
  )
}

function CopyEmail() {
  const { t } = useSite()
  const { showToast } = useToast()
  async function copy() {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      showToast(t('copied'))
    } catch {
      showToast(t('copyFailed'))
    }
  }

  return (
    <span className="copy-email-wrap">
      <button className="text-button" onClick={() => void copy()} type="button">
        <span className="copy-email-text">{siteConfig.email}</span>
        <Copy aria-hidden="true" size={14} />
      </button>
    </span>
  )
}

function Portrait() {
  const [failed, setFailed] = useState(false)
  return (
    <div aria-label="Agung Ajus" className="portrait-frame">
      {failed ? (
        <span className="portrait-fallback" aria-label="Agung Ajus initials">
          AA
        </span>
      ) : (
        <img
          alt="Agung Ajus"
          onError={() => setFailed(true)}
          src="/images/profile.jpg"
        />
      )}
    </div>
  )
}

function ResumeDownload({
  resume,
  label,
  showSoonLink = false,
}: {
  resume: Resume | undefined
  label: string
  showSoonLink?: boolean
}) {
  const { t } = useSite()
  const [message, setMessage] = useState('')
  if (!resume?.file_url) {
    return showSoonLink
      ? <Link className="resume-disabled" to="/about#resume">{label} ({t('soon')})</Link>
      : <span className="resume-disabled">{t('pdfComingSoon')}</span>
  }
  return (
    <span className="resume-download">
      <a
        className="button-link resume-download-button"
        href={resume.file_url}
        onClick={() => {
          void incrementResumeDownload(resume.slug).then((source) => {
            if (source === 'local') setMessage(t('savedLocally'))
          }).catch((error: unknown) => {
            console.error('Could not update CV download count.', error)
            setMessage(t('downloadCountFailed'))
          })
        }}
        rel="noreferrer"
        target="_blank"
      >
        {label} <ArrowDownToLine aria-hidden="true" size={15} />
      </a>
      <span aria-live="polite">{message}</span>
    </span>
  )
}

export function OverviewPage() {
  const { t, language } = useSite()
  const featured = useApiData(loadFeaturedProjects, [])
  const experiences = useApiData(loadPublishedExperiences, [])
  const resumes = useApiData(loadResumes, [])
  const endorsements = useApiData(loadApprovedEndorsements, [])
  const selectedResumes = resumes.data as Resume[]
  const selectedProjects = featured.data as Project[]
  const selectedExperiences = experiences.data as Experience[]
  const approved = endorsements.data as Endorsement[]

  return (
    <div className="page page-overview">
      <section className="hero-grid">
        <div className="hero-copy">
          <span className="availability-pill">
            <span className="status-dot" />
            {t('availability')}
          </span>
          <h1>{t('headline')}</h1>
          <p className="hero-summary">{t('summary')}</p>
          <div className="hero-actions">
            <ActionLink to="/projects">{t('caseStudies')}</ActionLink>
            <ActionLink secondary to="/contact">{t('contactHire')}</ActionLink>
          </div>
        </div>
        <aside className="snapshot-panel">
          <Portrait />
          <dl className="snapshot-rows">
            <div><dt>Location</dt><dd>{siteConfig.location[language]}</dd></div>
            <div><dt>Timezone</dt><dd>{siteConfig.timezone[language]}</dd></div>
            <div><dt>Email</dt><dd><CopyEmail /></dd></div>
            <div><dt>Focus</dt><dd>{siteConfig.focus[language]}</dd></div>
          </dl>
        </aside>
      </section>

      <section className="resume-strip" aria-labelledby="resume-strip-title">
        <div>
          <p className="eyebrow" id="resume-strip-title">{t('resumes')}</p>
          <DataNotice loading={resumes.loading} />
        </div>
        <div className="resume-strip-items">
          <ResumeDownload
            label={t('dataCv')}
            resume={selectedResumes.find((resume) => resume.track === 'data-fullstack' && resume.lang === language)}
            showSoonLink
          />
          <ResumeDownload
            label={t('itCv')}
            resume={selectedResumes.find((resume) => resume.track === 'it-m365' && resume.lang === language)}
            showSoonLink
          />
        </div>
      </section>

      <section className="section-block" aria-labelledby="featured-title">
        <div className="section-heading">
          <div><h2 id="featured-title">{t('featured')}</h2></div>
          <Link className="text-link" to="/projects">{t('projects')} <ArrowRight size={15} /></Link>
        </div>
        <DataNotice loading={featured.loading} />
        <div className="ledger-list">
          {selectedProjects.map((project) => (
            <Link className="ledger-row" key={project.id} to={`/projects/${project.slug}`}>
              <span className="mono-meta ledger-period">{project.period}</span>
              <span className="ledger-copy">
                <strong>{language === 'en' ? project.title_en : project.title_id}</strong>
                <span>{language === 'en' ? project.summary_en : project.summary_id}</span>
              </span>
              <span className="category-tag">{categoryLabels[language][project.category]}</span>
              <ArrowRight aria-hidden="true" className="ledger-arrow" size={17} />
            </Link>
          ))}
          {selectedProjects.length === 0 && !featured.loading && <p className="empty-state">{t('noProjects')}</p>}
        </div>
      </section>

      <section className="section-block" aria-labelledby="experience-snapshot-title">
        <div className="section-heading">
          <div><h2 id="experience-snapshot-title">{t('experienceSnapshot')}</h2></div>
          <Link className="text-link" to="/experience">{t('viewFullExperience')} <ArrowRight size={15} /></Link>
        </div>
        <DataNotice loading={experiences.loading} />
        <div className="experience-snapshot-list">
          {selectedExperiences.slice(0, 3).map((item) => (
            <div className="experience-snapshot-row" key={item.id}>
              <span className="mono-meta">{item.period_label}</span>
              <strong>{item.company}</strong>
              <span>{language === 'en' ? item.role_en : item.role_id}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block" aria-labelledby="capabilities-title">
        <div className="section-heading">
          <div><h2 id="capabilities-title">{t('capabilities')}</h2></div>
        </div>
        <div className="capability-matrix">
          <Capability
            title={t('dataBi')}
            detail={language === 'en'
              ? 'Power BI reporting, data pipelines, analysis, and forecasting.'
              : 'Pelaporan Power BI, pipeline data, analisis, dan forecasting.'}
            tags="Power BI · DAX · SQL · Python"
          />
          <Capability
            title={t('fullStack')}
            detail={language === 'en'
              ? 'Web applications, internal tools, and WordPress/Shopify sites.'
              : 'Aplikasi web, tool internal, serta situs WordPress/Shopify.'}
            tags="React · TypeScript · Python · Streamlit"
          />
          <Capability
            title={t('automation')}
            detail={language === 'en'
              ? 'CRM workflows, Microsoft 365 administration, and Entra ID operations.'
              : 'Alur CRM, administrasi Microsoft 365, dan operasional Entra ID.'}
            tags="n8n · Zapier · Microsoft 365 · Entra ID"
          />
        </div>
      </section>

      {approved.length > 0 && <section className="section-block endorsement-preview" aria-labelledby="endorsement-preview-title">
        <div className="section-heading">
          <div><h2 id="endorsement-preview-title">{t('endorsementsPreview')}</h2></div>
          <Link className="text-link" to="/contact#recommendations">{t('contact')} <ArrowRight size={15} /></Link>
        </div>
        <div className="endorsement-preview-grid">
          {approved.slice(0, 2).map((item) => <EndorsementCard endorsement={item} key={item.id} />)}
        </div>
      </section>}
      <HomeContactSection />
    </div>
  )
}

function Capability({ title, detail, tags }: { title: string; detail: string; tags: string }) {
  return (
    <article className="capability-cell">
      <h3>{title}</h3>
      <p>{detail}</p>
      <span className="stack-tags">{tags}</span>
    </article>
  )
}

function ProjectRow({ project, view = 'list' }: { project: Project; view?: 'list' | 'grid' }) {
  const { language } = useSite()
  const revealRef = useScrollReveal<HTMLAnchorElement>()
  return (
    <Link className={`project-row reveal-item${view === 'grid' ? ` project-card${project.cover_url ? ' has-cover' : ''}` : ''}`} ref={revealRef} to={`/projects/${project.slug}`}>
      {view === 'grid' && project.cover_url && (
        <span aria-hidden="true" className="project-card-media">
          <img alt="" loading="lazy" src={project.cover_url} />
        </span>
      )}
      <span className="mono-meta project-period">{project.period}</span>
      <span className="project-row-content">
        <strong>{language === 'en' ? project.title_en : project.title_id}</strong>
        <span>{language === 'en' ? project.summary_en : project.summary_id}</span>
        <span className="project-mobile-category">{categoryLabels[language][project.category]}</span>
      </span>
      <span className="category-tag">{categoryLabels[language][project.category]}</span>
      <ArrowRight aria-hidden="true" className="ledger-arrow" size={17} />
    </Link>
  )
}

export const PROJECTS_PER_PAGE = 6

const projectCategories: Array<ProjectCategory | 'all'> = [
  'all',
  'data-bi',
  'full-stack',
  'automation-m365',
]

export function ProjectsPage() {
  const { t, language } = useSite()
  const { data: projects, loading } = useApiData(loadPublishedProjects, [])
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState<'list' | 'grid'>('list')
  const query = searchParams.get('q') ?? ''
  const categoryParam = searchParams.get('category')
  const category = projectCategories.includes(categoryParam as ProjectCategory | 'all')
    ? categoryParam as ProjectCategory | 'all'
    : 'all'
  const pageParam = searchParams.get('page')
  const requestedPage = Number(pageParam ?? '1')
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const allProjects = projects as Project[]
  const filteredProjects = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    return allProjects.filter((project) => {
      const matchesCategory = category === 'all' || project.category === category
      const relatedExperience = siteConfig.experience.find((entry) =>
        'projectSlug' in entry && entry.projectSlug === project.slug)
      const experienceTerms = relatedExperience
        ? [...relatedExperience.tools, ...relatedExperience.details.en, ...relatedExperience.details.id]
        : []
      const haystack = [
        project.title_en,
        project.title_id,
        project.summary_en,
        project.summary_id,
        project.problem_en,
        project.problem_id,
        project.architecture_en,
        project.architecture_id,
        project.category,
        ...project.deliverables_en,
        ...project.deliverables_id,
        ...project.tech_stack,
        ...experienceTerms,
      ].join(' ').toLocaleLowerCase()
      return matchesCategory && haystack.includes(search)
    })
  }, [allProjects, category, query])
  const pageCount = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE))
  const currentPage = Math.min(page, pageCount)
  const pageProjects = filteredProjects.slice(
    (currentPage - 1) * PROJECTS_PER_PAGE,
    currentPage * PROJECTS_PER_PAGE,
  )
  const start = filteredProjects.length === 0 ? 0 : (currentPage - 1) * PROJECTS_PER_PAGE + 1
  const end = Math.min(currentPage * PROJECTS_PER_PAGE, filteredProjects.length)

  function updateFilters(updates: { q?: string; category?: ProjectCategory | 'all'; page?: number }) {
    const next = new URLSearchParams(searchParams)
    if (updates.q !== undefined) {
      if (updates.q) next.set('q', updates.q)
      else next.delete('q')
    }
    if (updates.category !== undefined) {
      if (updates.category === 'all') next.delete('category')
      else next.set('category', updates.category)
    }
    if (updates.page !== undefined) {
      if (updates.page <= 1) next.delete('page')
      else next.set('page', String(updates.page))
    }
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    const canonicalPage = currentPage > 1 ? String(currentPage) : null
    if (pageParam === canonicalPage) return
    const next = new URLSearchParams(searchParams)
    if (canonicalPage === null) next.delete('page')
    else next.set('page', canonicalPage)
    setSearchParams(next, { replace: true })
  }, [currentPage, pageParam, searchParams, setSearchParams])

  return (
    <div className="page">
      <PageHeading title={t('projects')} description={t('projectsDescription')} />
      <DataNotice loading={loading} />
      <section className="archive-controls" aria-label="Project filters">
        <label className="search-field">
          <span className="sr-only">{t('search')}</span>
          <input
            onChange={(event) => updateFilters({ q: event.target.value, page: 1 })}
            placeholder={t('search')}
            type="search"
            value={query}
          />
        </label>
        <div className="project-toolbar">
          <div aria-label={t('category')} className="filter-tabs" role="group">
            {projectCategories.map((value) => {
              const label = value === 'all' ? t('all') : categoryLabels[language][value]
              return (
                <button
                  aria-pressed={category === value}
                  className={category === value ? 'active' : ''}
                  key={value}
                  onClick={() => updateFilters({ category: value, page: 1 })}
                  type="button"
                >{label}</button>
              )
            })}
          </div>
          <div aria-label="Project view" className="view-toggle" role="group">
            <button aria-label={t('listView')} aria-pressed={view === 'list'} onClick={() => setView('list')} type="button">
              <List aria-hidden="true" size={16} />
            </button>
            <button aria-label={t('gridView')} aria-pressed={view === 'grid'} onClick={() => setView('grid')} type="button">
              <Grid2X2 aria-hidden="true" size={16} />
            </button>
          </div>
        </div>
      </section>
      <p aria-live="polite" className="project-count">
        {t('showingProjects')
          .replace('{start}', String(start))
          .replace('{end}', String(end))
          .replace('{total}', String(filteredProjects.length))}
      </p>
      <div className={view === 'grid' ? 'project-list project-grid' : 'project-list'}>
        {pageProjects.map((project) => <ProjectRow key={project.id} project={project} view={view} />)}
        {pageProjects.length === 0 && !loading && <p className="empty-state">{t('noProjects')}</p>}
      </div>
      {filteredProjects.length > PROJECTS_PER_PAGE && (
        <nav aria-label="Project pages" className="pagination">
          <button disabled={currentPage === 1} onClick={() => updateFilters({ page: currentPage - 1 })} type="button">
            {t('previousPage')}
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
            <button
              aria-current={pageNumber === currentPage ? 'page' : undefined}
              key={pageNumber}
              onClick={() => updateFilters({ page: pageNumber })}
              type="button"
            >{pageNumber}</button>
          ))}
          <button disabled={currentPage === pageCount} onClick={() => updateFilters({ page: currentPage + 1 })} type="button">
            {t('nextPage')}
          </button>
        </nav>
      )}
    </div>
  )
}

export function CaseStudyPage() {
  const { slug } = useParams()
  const { t, language } = useSite()
  const { showToast } = useToast()
  const { data, loading } = useApiData(loadPublishedProjects, [])
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [previewPdfId, setPreviewPdfId] = useState<string | null>(null)
  const projects = data as Project[]
  const projectIndex = projects.findIndex((item) => item.slug === slug)
  const project = projects[projectIndex]

  if (loading) {
    return <div className="page"><p className="mono-meta">Loading…</p></div>
  }
  if (!project) {
    return <div className="page"><NotFoundContent /></div>
  }

  const title = language === 'en' ? project.title_en : project.title_id
  const deliverables = language === 'en' ? project.deliverables_en : project.deliverables_id
  const attachments = project.attachments ?? []
  const imageAttachments = attachments.filter((attachment) => attachment.type === 'image')
  const pdfAttachments = attachments.filter((attachment) => attachment.type === 'pdf')
  const lightboxImages = [
    ...(project.cover_url ? [{ url: project.cover_url, alt: `${title} cover` }] : []),
    ...imageAttachments.map((attachment) => ({
      url: attachment.url,
      alt: attachment.caption || attachment.filename || title,
      caption: attachment.caption,
    })),
  ]
  const galleryStart = project.cover_url ? 1 : 0

  async function copyProjectLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showToast(t('projectLinkCopied'))
    } catch {
      showToast(t('copyFailed'))
    }
  }

  return (
    <article className="page case-study">
      <Link className="breadcrumb" to="/projects"><ArrowLeft size={14} /> {t('projects')} / <span>{project.slug}</span></Link>
      <header className="case-header">
        <h1>{title}</h1>
        <p className="case-summary">{language === 'en' ? project.summary_en : project.summary_id}</p>
        <button className="button-link secondary copy-project-link" onClick={() => void copyProjectLink()} type="button">
          <Copy aria-hidden="true" size={14} /> {t('copyLink')}
        </button>
      </header>
      <dl className="metadata-grid">
        <MetaItem label={t('period')} value={project.period} />
        <MetaItem label={t('category')} value={categoryLabels[language][project.category]} />
        <MetaItem label={t('techStack')} value={project.tech_stack.length ? project.tech_stack.join(' · ') : '—'} />
      </dl>
      {project.cover_url ? (
        <button
          aria-label={t('enlargeCover')}
          className="cover-trigger"
          onClick={() => setLightboxIndex(0)}
          type="button"
        >
          <img className="case-cover" src={project.cover_url} alt={`${title} cover`} />
        </button>
      ) : (
        <div aria-label="Cover image not provided" className="cover-placeholder">
          <div className="wireframe-grid" />
          <span className="mono-meta">Cover image not provided</span>
        </div>
      )}
      <div className="case-body">
        <CaseSection title={t('problem')} content={language === 'en' ? project.problem_en : project.problem_id} />
        <CaseSection
          title={t('architecture')}
          content={language === 'en' ? project.architecture_en : project.architecture_id}
        />
        <section className="case-section">
          <h2>{t('deliverables')}</h2>
          <ul>{deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        {imageAttachments.length > 0 && (
          <section className="case-section attachment-section">
            <h2>{t('gallery')}</h2>
            <div className="project-attachment-gallery">
              {imageAttachments.map((attachment, index) => (
                <button
                  aria-label={attachment.caption || attachment.filename || t('gallery')}
                  className="project-attachment-image"
                  key={attachment.id}
                  onClick={() => setLightboxIndex(galleryStart + index)}
                  type="button"
                >
                  <img alt={attachment.caption || attachment.filename || title} loading="lazy" src={attachment.url} />
                  {attachment.caption && <span>{attachment.caption}</span>}
                </button>
              ))}
            </div>
          </section>
        )}
        {pdfAttachments.length > 0 && (
          <section className="case-section attachment-section">
            <h2>{t('documents')}</h2>
            <div className="project-document-list">
              {pdfAttachments.map((attachment) => {
                const filename = attachment.filename || attachment.url.split('/').pop() || 'document.pdf'
                const previewOpen = previewPdfId === attachment.id
                return (
                  <article className="project-document" key={attachment.id}>
                    <div className="project-document-info">
                      <strong>{attachment.caption || filename}</strong>
                      {attachment.caption && <span className="mono-meta">{filename}</span>}
                    </div>
                    <div className="project-document-actions">
                      <button
                        className="small-action"
                        onClick={() => setPreviewPdfId(previewOpen ? null : attachment.id)}
                        type="button"
                      >
                        {previewOpen ? t('hidePreview') : t('preview')}
                      </button>
                      <a className="small-action" href={attachment.url} rel="noreferrer" target="_blank">
                        {t('openPdf')} <ExternalLink aria-hidden="true" size={13} />
                      </a>
                    </div>
                    {previewOpen && (
                      <div className="project-pdf-preview">
                        <p className="pdf-mobile-note">{t('mobilePdfNote')}</p>
                        <iframe loading="lazy" src={attachment.url} title={filename} />
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        )}
      </div>
      {(project.live_url || project.repo_url) && (
        <div className="case-links">
          {project.live_url && <ExternalLinkButton href={project.live_url} label={t('live')} />}
          {project.repo_url && <ExternalLinkButton href={project.repo_url} label={t('repository')} />}
        </div>
      )}
      <nav aria-label="Project navigation" className="project-pagination">
        {projectIndex > 0 ? (
          <Link to={`/projects/${projects[projectIndex - 1].slug}`}><span className="mono-meta">{t('previous')}</span><strong>{projects[projectIndex - 1].title_en}</strong></Link>
        ) : <span />}
        {projectIndex < projects.length - 1 ? (
          <Link className="next-project" to={`/projects/${projects[projectIndex + 1].slug}`}><span className="mono-meta">{t('next')}</span><strong>{projects[projectIndex + 1].title_en}</strong></Link>
        ) : <span />}
      </nav>
      {lightboxIndex !== null && lightboxImages.length > 0 && (
        <ImageLightbox
          images={lightboxImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </article>
  )
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return <div><dt className="mono-meta">{label}</dt><dd>{value}</dd></div>
}

function CaseSection({ title, content }: { title: string; content: string }) {
  return (
    <section className="case-section">
      <h2>{title}</h2>
      <p>{content}</p>
    </section>
  )
}

function ExternalLinkButton({ href, label }: { href: string; label: string }) {
  return <a className="button-link secondary" href={href} rel="noreferrer" target="_blank">{label}<ExternalLink size={15} /></a>
}

type LightboxImage = { url: string; alt: string; caption?: string }

function ImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
}: {
  images: LightboxImage[]
  index: number
  onClose: () => void
  onIndexChange: (index: number) => void
}) {
  const { t } = useSite()

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onIndexChange((index + images.length - 1) % images.length)
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % images.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [images.length, index, onClose, onIndexChange])

  const image = images[index]
  if (!image) return null

  return createPortal(
    <div className="lightbox-overlay">
      <button aria-label={t('close')} className="lightbox-backdrop" onClick={onClose} type="button" />
      <div aria-modal="true" className="lightbox-dialog" role="dialog">
        <button aria-label={t('close')} className="icon-control lightbox-close" onClick={onClose} type="button">
          <X aria-hidden="true" size={18} />
        </button>
        {images.length > 1 && (
          <>
            <button
              aria-label={t('previous')}
              className="lightbox-step lightbox-prev"
              onClick={() => onIndexChange((index + images.length - 1) % images.length)}
              type="button"
            ><ArrowLeft aria-hidden="true" size={18} /></button>
            <button
              aria-label={t('next')}
              className="lightbox-step lightbox-next"
              onClick={() => onIndexChange((index + 1) % images.length)}
              type="button"
            ><ArrowRight aria-hidden="true" size={18} /></button>
          </>
        )}
        <img src={image.url} alt={image.alt} />
        {(image.caption || images.length > 1) && (
          <div className="lightbox-caption">
            <span>{image.caption || image.alt}</span>
            {images.length > 1 && <span className="mono-meta">{index + 1} / {images.length}</span>}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return isMobile
}

function SkillChip({ skill }: { skill: string }) {
  return (
    <Link className="skill-chip" to={{ pathname: '/projects', search: `?q=${encodeURIComponent(skill)}` }}>
      {skill}
    </Link>
  )
}

function ToolPill({ tool, duplicate = false }: { tool: string; duplicate?: boolean }) {
  const svg = toolIcons[tool]
  const iconPath = svg ? getIconPath(svg) : ''
  const initials = tool === 'Power BI' ? 'BI' : tool === 'Microsoft 365' ? '365' : tool === 'Entra ID' ? 'ID' : tool === 'Playwright' ? 'PW' : 'SQL'
  const style = { '--tool-brand': toolColors[tool] ?? 'var(--accent)' } as CSSProperties
  return (
    <Link
      aria-hidden={duplicate || undefined}
      className="tool-marquee-pill"
      style={style}
      tabIndex={duplicate ? -1 : undefined}
      to={{ pathname: '/projects', search: `?q=${encodeURIComponent(tool)}` }}
    >
      {iconPath ? (
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d={iconPath} /></svg>
      ) : (
        <span aria-hidden="true" className="tool-monogram">{initials}</span>
      )}
      <span>{tool}</span>
    </Link>
  )
}

function ToolsMarquee() {
  return (
    <div aria-label="Tools and platforms" className="tools-marquee">
      <div className="tools-marquee-track">
        <div className="tools-marquee-group">
          {siteConfig.tools.map((tool) => <ToolPill key={tool} tool={tool} />)}
        </div>
        <div aria-hidden="true" className="tools-marquee-group">
          {siteConfig.tools.map((tool) => <ToolPill duplicate key={tool} tool={tool} />)}
        </div>
      </div>
    </div>
  )
}

function ExperienceRole({ item, isMobile }: { item: Experience; isMobile: boolean }) {
  const { language, t } = useSite()
  const [expanded, setExpanded] = useState(!isMobile)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const revealRef = useScrollReveal<HTMLElement>()
  const highlights = language === 'en' ? item.highlights_en : item.highlights_id
  const summary = language === 'en' ? item.summary_en : item.summary_id
  const initials = item.company.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const gallery = item.gallery ?? []

  return (
    <>
      <article className="experience-entry reveal-item" ref={revealRef}>
        <div className="experience-entry-meta">
          <div className="experience-logo">
            {item.logo_url
              ? <img alt={`${item.company} logo`} loading="lazy" src={item.logo_url} />
              : <span aria-label={`${item.company} monogram`}>{initials}</span>}
          </div>
          <span className="mono-meta experience-period">{item.period_label}</span>
        </div>
        <div className="experience-entry-main">
          <button
            aria-expanded={expanded}
            className="experience-toggle"
            onClick={() => setExpanded((current) => !current)}
            type="button"
          >
            <span>
              <strong>{item.company}</strong>
              <span className="experience-location">{item.location} · {item.employment_type}</span>
              <span className="experience-role">{language === 'en' ? item.role_en : item.role_id}</span>
            </span>
            <ChevronDown aria-hidden="true" className={`expand-indicator${expanded ? ' expanded' : ''}`} size={18} />
          </button>
          <div aria-hidden={!expanded} className={`experience-role-body${expanded ? ' is-expanded' : ''}`} inert={!expanded}>
            <div className="experience-role-body-inner">
              <p className="experience-summary">{summary}</p>
              <ul className="experience-details">
                {highlights.map((detail) => <li key={detail}>{detail}</li>)}
              </ul>
              {item.tools.length > 0 && (
                <div aria-label={t('tools')} className="skill-chip-list">
                  {item.tools.map((tool) => <SkillChip key={tool} skill={tool} />)}
                </div>
              )}
              {(item.company_url || item.related_project_slug) && (
                <div className="experience-links">
                  {item.company_url && <a className="text-link" href={item.company_url} rel="noreferrer" target="_blank">{item.company} <ExternalLink size={13} /></a>}
                  {item.related_project_slug && (
                    <Link className="experience-project-link" to={`/projects/${item.related_project_slug}`}>
                      {t('viewRelatedProject')} <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  )}
                </div>
              )}
              {gallery.length > 0 && (
                <div className="experience-gallery">
                  {gallery.map((photo, index) => (
                    <button
                      aria-label={photo.caption || `${item.company} ${t('gallery')} ${index + 1}`}
                      key={photo.path ?? photo.url}
                      onClick={() => setLightboxIndex(index)}
                      type="button"
                    >
                      <img alt={photo.caption || `${item.company} ${t('gallery')} ${index + 1}`} loading="lazy" src={photo.url} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </article>
      {lightboxIndex !== null && gallery.length > 0 && (
        <ImageLightbox
          images={gallery.map((photo) => ({ url: photo.url, alt: photo.caption || item.company, caption: photo.caption }))}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  )
}

export function ExperiencePage() {
  const { t } = useSite()
  const isMobile = useIsMobile()
  const experiences = useApiData(loadPublishedExperiences, [])
  const items = experiences.data as Experience[]
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all')
  const [selectedCompany, setSelectedCompany] = useState('all')
  const years = [...new Set(items.flatMap((item) => {
    if (!Number.isInteger(item.start_year) || item.start_year < 1) return []
    const endYear = item.end_year ?? item.start_year
    return Array.from({ length: Math.max(1, endYear - item.start_year + 1) }, (_, index) => item.start_year + index)
  }))].sort((a, b) => b - a)
  const companies = [...new Set(items.map((item) => item.company))].sort((a, b) => a.localeCompare(b))
  const filtered = items.filter((item) =>
    (selectedYear === 'all' || (item.start_year <= selectedYear && selectedYear <= (item.end_year ?? item.start_year)))
    && (selectedCompany === 'all' || item.company === selectedCompany))

  return (
    <div className="page experience-page">
      <PageHeading title={t('experiencePage')} description={t('experienceDescription')} />
      <DataNotice loading={experiences.loading} />
      <div className="experience-filters">
        <div aria-label={t('yearFilter')} className="filter-pills" role="group">
          <button aria-pressed={selectedYear === 'all'} onClick={() => setSelectedYear('all')} type="button">{t('allYears')}</button>
          {years.map((year) => (
            <button aria-pressed={selectedYear === year} key={year} onClick={() => setSelectedYear(year)} type="button">{year}</button>
          ))}
        </div>
        <div aria-label={t('companyFilter')} className="filter-pills" role="group">
          <button aria-pressed={selectedCompany === 'all'} onClick={() => setSelectedCompany('all')} type="button">{t('allCompanies')}</button>
          {companies.map((company) => (
            <button aria-pressed={selectedCompany === company} key={company} onClick={() => setSelectedCompany(company)} type="button">{company}</button>
          ))}
        </div>
      </div>
      <section aria-label={t('experiencePage')} className="experience-timeline">
        {filtered.map((item) => <ExperienceRole isMobile={isMobile} item={item} key={`${item.id}-${isMobile ? 'mobile' : 'desktop'}`} />)}
        {filtered.length === 0 && !experiences.loading && <p className="empty-state">{t('noExperiences')}</p>}
      </section>
    </div>
  )
}

export function CertificatesPage() {
  const { t, language } = useSite()
  const certificates = useApiData(loadPublishedCertificates, [])
  const items = certificates.data as Certificate[]
  const [category, setCategory] = useState('all')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const filtered = category === 'all' ? items : items.filter((item) => item.category === category)
  const imageCertificates = filtered.filter((item) => item.media_type === 'image' && item.media_url)

  return (
    <div className="page certificates-page">
      <PageHeading title={t('certificatesPage')} description={t('certificatesDescription')} />
      <DataNotice loading={certificates.loading} />
      <div aria-label={t('certificateCategory')} className="certificate-filters filter-pills" role="group">
        <button aria-pressed={category === 'all'} onClick={() => setCategory('all')} type="button">{t('all')}</button>
        {categories.map((item) => (
          <button aria-pressed={category === item} key={item} onClick={() => setCategory(item)} type="button">{item}</button>
        ))}
      </div>
      <div className="public-certificate-grid">
        {filtered.map((certificate) => {
          const description = language === 'en' ? certificate.description_en : certificate.description_id
          const imageIndex = imageCertificates.findIndex((item) => item.id === certificate.id)
          return (
            <CertificateCard
              certificate={certificate}
              description={description}
              imageIndex={imageIndex}
              key={certificate.id}
              onPreview={setLightboxIndex}
              t={t}
            />
          )
        })}
        {filtered.length === 0 && !certificates.loading && <p className="empty-state">{t('noCertificates')}</p>}
      </div>
      {lightboxIndex !== null && imageCertificates[lightboxIndex] && (
        <ImageLightbox
          images={imageCertificates.map((item) => ({ url: item.media_url!, alt: item.title }))}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </div>
  )
}

function CertificateCard({
  certificate,
  description,
  imageIndex,
  onPreview,
  t,
}: {
  certificate: Certificate
  description: string
  imageIndex: number
  onPreview: (index: number) => void
  t: (key: string) => string
}) {
  const revealRef = useScrollReveal<HTMLElement>()

  return (
    <article className="public-certificate-card reveal-item" ref={revealRef}>
      {certificate.media_url && certificate.media_type === 'image' && (
        <button
          aria-label={`${t('preview')}: ${certificate.title}`}
          className="certificate-image-preview"
          onClick={() => onPreview(imageIndex)}
          type="button"
        >
          <img alt={`${certificate.title} credential`} loading="lazy" src={certificate.media_url} />
        </button>
      )}
      {certificate.media_url && certificate.media_type === 'pdf' && (
        <a className="certificate-pdf-preview" href={certificate.media_url} rel="noreferrer" target="_blank">
          <FileText aria-hidden="true" size={25} />
          <span>PDF</span>
          <strong>{t('preview')} <ExternalLink aria-hidden="true" size={13} /></strong>
        </a>
      )}
      {(!certificate.media_url || !certificate.media_type) && (
        <div aria-label={`${certificate.title} certificate preview unavailable`} className="certificate-pdf-preview certificate-placeholder" role="img">
          <FileText aria-hidden="true" size={25} />
          <span>{certificate.media_type === 'pdf' ? 'PDF' : 'CREDENTIAL'}</span>
        </div>
      )}
      <div className="certificate-card-content">
        <span className="category-tag">{certificate.category}</span>
        <h2>{certificate.title}</h2>
        <div className="certificate-issuer">
          <span>{certificate.issuer}</span>
          {certificate.issue_date && <span className="mono-meta">{certificate.issue_date}</span>}
        </div>
        {certificate.credential_id && (
          <p className="credential-id"><span>{t('credentialId')}</span><code>{certificate.credential_id}</code></p>
        )}
        {description && <p className="certificate-description">{description}</p>}
        {certificate.credential_url && (
          <a className="text-link verify-credential" href={certificate.credential_url} rel="noreferrer" target="_blank">
            {t('verifyCredential')} <ExternalLink aria-hidden="true" size={13} />
          </a>
        )}
      </div>
    </article>
  )
}

function ResumeFilters({
  track,
  language,
  onTrackChange,
  onLanguageChange,
}: {
  track: ResumeTrack | 'all'
  language: 'en' | 'id' | 'all'
  onTrackChange: (track: ResumeTrack | 'all') => void
  onLanguageChange: (language: 'en' | 'id' | 'all') => void
}) {
  const { t } = useSite()
  const tracks: Array<{ value: ResumeTrack | 'all'; label: string }> = [
    { value: 'all', label: t('allTracks') },
    { value: 'data-fullstack', label: t('dataFullStackTrack') },
    { value: 'it-m365', label: t('itM365Track') },
  ]
  const languages: Array<{ value: 'all' | 'en' | 'id'; label: string }> = [
    { value: 'all', label: t('allLanguages') },
    { value: 'en', label: 'EN' },
    { value: 'id', label: 'ID' },
  ]
  return (
    <div className="resume-filters">
      <div aria-label={t('track')} className="filter-pills" role="group">
        {tracks.map((item) => (
          <button aria-pressed={track === item.value} key={item.value} onClick={() => onTrackChange(item.value)} type="button">
            {item.label}
          </button>
        ))}
      </div>
      <div aria-label={t('language')} className="filter-pills" role="group">
        {languages.map((item) => (
          <button aria-pressed={language === item.value} key={item.value} onClick={() => onLanguageChange(item.value)} type="button">
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function AboutPage() {
  const { t, language } = useSite()
  const resumes = useApiData(loadResumes, [])
  const [track, setTrack] = useState<ResumeTrack | 'all'>('all')
  const [resumeLanguageSelection, setResumeLanguageSelection] = useState<{
    siteLanguage: typeof language
    value: 'en' | 'id' | 'all'
  }>(() => ({ siteLanguage: language, value: language }))
  const resumeLanguage = resumeLanguageSelection.siteLanguage === language
    ? resumeLanguageSelection.value
    : language
  const rows = resumes.data as Resume[]
  const filteredResumes = rows.filter((resume) =>
    (track === 'all' || resume.track === track)
    && (resumeLanguage === 'all' || resume.lang === resumeLanguage))
  const dateLocale = language === 'id' ? 'id-ID' : 'en-GB'

  return (
    <div className="page about-page">
      <PageHeading title={t('about')} />
      <section aria-label={t('about')} className="about-intro">
        <Portrait />
        <div className="about-intro-copy">
          <p>{t('aboutIntro')}</p>
        </div>
        <dl className="about-facts">
          <div><dt>{t('location')}</dt><dd>{siteConfig.location[language]}</dd></div>
          <div><dt>{t('timezone')}</dt><dd>{siteConfig.timezone[language]}</dd></div>
          <div>
            <dt>{t('languages')}</dt>
            <dd>{language === 'en'
              ? 'Indonesian (Native), English (Professional), Spanish (Intermediate)'
              : 'Indonesia (Penutur asli), Inggris (Profesional), Spanyol (Menengah)'}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <SectionTitle title={t('techSkills')} />
        <div className="skills-matrix">
          {siteConfig.skills.map((group) => (
            <section className="skills-group" key={group.title.en}>
              <h3>{group.title[language]}</h3>
              <div className="skill-chip-list">
                {group.items.map((skill) => <SkillChip key={skill} skill={skill} />)}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="section-block tools-section">
        <SectionTitle title={t('toolsPlatforms')} />
        <ToolsMarquee />
      </section>

      <section className="section-block">
        <SectionTitle title={t('education')} />
        <div className="education-timeline">
          <article className="education-timeline-entry">
            <span className="mono-meta">{siteConfig.education.period}</span>
            <h3>{siteConfig.education.institution}</h3>
            <p>{siteConfig.education.degree[language]}</p>
            <span className="education-coursework-label">{t('coursework')}</span>
            <div className="coursework-tags">
              {siteConfig.education.coursework.map((item) => <span key={item}>{item}</span>)}
            </div>
          </article>
        </div>
      </section>

      <section className="section-block resume-hub-section" id="resume">
        <div className="section-heading">
          <div><h2>{t('resumeHub')}</h2></div>
          <DataNotice loading={resumes.loading} />
        </div>
        <ResumeFilters
          language={resumeLanguage}
          onLanguageChange={(value) => setResumeLanguageSelection({ siteLanguage: language, value })}
          onTrackChange={setTrack}
          track={track}
        />
        <div className="resume-hub">
          {filteredResumes.map((resume) => {
            const updated = resume.updated_at && Number.isFinite(Date.parse(resume.updated_at))
              ? new Intl.DateTimeFormat(dateLocale, {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                timeZone: 'UTC',
              }).format(new Date(resume.updated_at))
              : t('notUpdated')
            return (
              <div className="resume-hub-row" key={resume.slug}>
                <div>
                  <strong>{resume.label}</strong>
                  <span className="mono-meta">{updated}</span>
                </div>
                <ResumeDownload label={t('downloadPdf')} resume={resume} />
              </div>
            )
          })}
          {filteredResumes.length === 0 && !resumes.loading && <p className="empty-state">{t('noResumes')}</p>}
        </div>
      </section>
    </div>
  )
}

function SectionTitle({ title }: { title: string }) {
  return <div className="section-heading"><div><h2>{title}</h2></div></div>
}

function RecommendationForm({ highlighted = false }: { highlighted?: boolean }) {
  const { t } = useSite()
  const { showToast } = useToast()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [rating, setRating] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setError('')
    if (honeypot.trim()) {
      showToast(t('pendingConfirmation'))
      formElement.reset()
      setHoneypot('')
      setRating(null)
      setMessage('')
      return
    }
    const form = new FormData(event.currentTarget)
    const authorName = String(form.get('name') ?? '').trim()
    const authorRole = String(form.get('role') ?? '').trim()
    const recommendationMessage = String(form.get('message') ?? '').trim()
    const linkedin = String(form.get('linkedin') ?? '').trim()
    if (authorName.length < 2 || authorRole.length < 2 || recommendationMessage.length < 10) {
      setError(t('validationRecommendation'))
      return
    }
    if (linkedin && !isValidUrl(linkedin)) {
      setError(t('validationLinkedin'))
      return
    }
    setBusy(true)
    try {
      const source = await submitEndorsement({
        author_name: authorName,
        author_role: authorRole,
        company: String(form.get('company') ?? '').trim(),
        relationship: String(form.get('relationship') ?? 'other') as EndorsementRelationship,
        linkedin_url: linkedin || null,
        rating,
        message: recommendationMessage,
        status: 'pending',
      })
      showToast(source === 'local' ? t('savedLocally') : t('pendingConfirmation'))
      formElement.reset()
      setRating(null)
      setMessage('')
    } catch (submitError) {
      console.error('Unable to submit recommendation.', submitError)
      setError(t('saveFailedRecommendation'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`form-section recommendation-form-section${highlighted ? ' is-highlighted' : ''}`}>
      <SectionTitle title={t('writeRecommendation')} />
      <form className="dossier-form" onSubmit={(event) => void submit(event)}>
          <div className="form-grid">
            <Field label={t('name')} name="name" minLength={2} required />
            <Field label={t('role')} name="role" minLength={2} required />
            <Field label={t('company')} name="company" />
            <label className="form-field">
              <span>{t('relationship')}</span>
              <select defaultValue="other" name="relationship">
                {(['manager', 'colleague', 'client', 'lecturer', 'other'] as const).map((value) => (
                  <option key={value} value={value}>{t(value)}</option>
                ))}
              </select>
            </label>
            <Field label={t('linkedin')} name="linkedin" type="url" />
            <fieldset className="rating-field">
              <legend>{t('rating')}</legend>
              <div aria-label={t('rating')} className="rating-toggle" role="group">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                    aria-pressed={rating !== null && value <= rating}
                    className={rating !== null && value <= rating ? 'selected' : ''}
                    key={value}
                    onClick={() => setRating((current) => current === value ? null : value)}
                    type="button"
                  >
                    <Star fill={rating !== null && value <= rating ? 'currentColor' : 'none'} size={19} />
                  </button>
                ))}
              </div>
              <input name="rating" type="hidden" value={rating ?? ''} />
            </fieldset>
            <label className="form-field form-field-wide">
              <span>{t('recommendation')}</span>
              <textarea
                maxLength={5000}
                minLength={10}
                name="message"
                onChange={(event) => setMessage(event.target.value)}
                required
                rows={5}
                value={message}
              />
            </label>
            <span aria-live="polite" className="character-count form-field-wide">
              {t('messageCount').replace('{count}', String(message.length))}
            </span>
          </div>
          <Honeypot value={honeypot} onChange={setHoneypot} />
          {error && <p className="form-feedback error" role="alert">{error}</p>}
          <button className="button-link" disabled={busy} type="submit">{busy ? '…' : t('submit')}</button>
      </form>
    </div>
  )
}

function EndorsementCard({ endorsement }: { endorsement: Endorsement }) {
  const { t } = useSite()
  return (
    <article className="endorsement-card">
      {endorsement.rating !== null && (
        <p className="rating-stars" aria-label={`${endorsement.rating} out of 5`}>
          {Array.from({ length: endorsement.rating }, (_, index) => <Star fill="currentColor" key={index} size={14} />)}
        </p>
      )}
      <blockquote>“{endorsement.message}”</blockquote>
      <div className="endorsement-author">
        <div><strong>{endorsement.author_name}</strong><span>{endorsement.author_role}{endorsement.company ? ` · ${endorsement.company}` : ''}</span></div>
        <span className="relationship-badge">{t(endorsement.relationship)}</span>
      </div>
      <div className="endorsement-verified">
        <span>{t('verified')}</span>
        {endorsement.linkedin_url && <a href={endorsement.linkedin_url} rel="noreferrer" target="_blank">LinkedIn <ExternalLink size={12} /></a>}
      </div>
    </article>
  )
}

export function ContactPage() {
  const { t, language } = useSite()
  const { showToast } = useToast()
  const location = useLocation()
  const recommendations = useApiData(loadApprovedEndorsements, [])
  const inviteRequested = new URLSearchParams(location.search).has('invite')
  const recommendationRouteKey = `${location.pathname}${location.search}${location.hash}`
  const shouldAutoOpenRecommendation = inviteRequested || location.hash === '#recommendations'
  const [recommendationOverride, setRecommendationOverride] = useState<{ routeKey: string; open: boolean } | null>(null)
  const recommendationOpen = recommendationOverride?.routeKey === recommendationRouteKey
    ? recommendationOverride.open
    : shouldAutoOpenRecommendation
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [body, setBody] = useState('')
  const approved = recommendations.data as Endorsement[]

  useEffect(() => {
    if (location.hash !== '#recommendations') return
    const timer = window.setTimeout(() => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      document.getElementById('recommendations')?.scrollIntoView({ behavior, block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setError('')
    if (honeypot.trim()) {
      showToast(t('sentConfirmation'))
      formElement.reset()
      setHoneypot('')
      setBody('')
      return
    }
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const messageBody = String(form.get('body') ?? '').trim()
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || messageBody.length < 10) {
      setError(t('validationInquiry'))
      return
    }
    setBusy(true)
    try {
      const source = await submitMessage({
        sender_name: name,
        sender_email: email,
        company: String(form.get('company') ?? '').trim(),
        subject: String(form.get('subject') ?? '').trim(),
        body: messageBody,
        status: 'unread',
      })
      showToast(source === 'local' ? t('savedLocally') : t('sentConfirmation'))
      formElement.reset()
      setBody('')
    } catch (submitError) {
      console.error('Unable to submit inquiry.', submitError)
      setError(t('saveFailedInquiry'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <PageHeading title={t('contactTitle')} description={t('contactDescription')} />
      <section className="contact-grid">
        <aside className="contact-details">
          <h2>{t('directChannels')}</h2>
          <div><span className="eyebrow">{t('email')}</span><CopyEmail /></div>
          <div><span className="eyebrow">LinkedIn</span><a className="text-link" href={siteConfig.linkedin} rel="noreferrer" target="_blank">Agung Ajus <ExternalLink size={14} /></a></div>
          {siteConfig.github && <div><span className="eyebrow">GitHub</span><a className="text-link" href={siteConfig.github} rel="noreferrer" target="_blank">GitHub <ExternalLink size={14} /></a></div>}
          <div><span className="eyebrow">Timezone</span><span className="mono-meta">{siteConfig.timezone[language]}</span></div>
          <div className="availability-block">
            <span className="eyebrow">{t('availabilityDetails')}</span>
            <strong>{siteConfig.availabilityDetails[language].employment}</strong>
            <span>{siteConfig.availabilityDetails[language].arrangement}</span>
            <span>{siteConfig.availabilityDetails[language].focus}</span>
          </div>
        </aside>
        <form className="dossier-form contact-form" onSubmit={(event) => void submit(event)}>
          <div className="form-grid">
            <Field label={t('name')} name="name" minLength={2} required />
            <Field label={t('email')} name="email" type="email" required />
            <Field label={t('company')} name="company" />
            <Field label={t('subject')} name="subject" required />
            <label className="form-field form-field-wide">
              <span>{t('message')}</span>
              <textarea
                maxLength={5000}
                minLength={10}
                name="body"
                onChange={(event) => setBody(event.target.value)}
                required
                rows={7}
                value={body}
              />
            </label>
            <span aria-live="polite" className="character-count form-field-wide">
              {t('messageCount').replace('{count}', String(body.length))}
            </span>
          </div>
          <Honeypot value={honeypot} onChange={setHoneypot} />
          {error && <p className="form-feedback error" role="alert">{error}</p>}
          <button className="button-link" disabled={busy} type="submit">{busy ? '…' : t('sendMessage')}</button>
        </form>
      </section>
      <section aria-labelledby="recommendations-title" className="section-block recommendations-section" id="recommendations">
        <div className="section-heading">
          <div><h2 id="recommendations-title">{t('recommendations')}</h2></div>
        </div>
        <div className="recommendation-callout">
          <p className="form-intro">{t('inviteEndorsement')}</p>
          <button
            aria-controls="recommendation-form-panel"
            aria-expanded={recommendationOpen}
            className="button-link secondary recommendation-toggle"
            onClick={() => setRecommendationOverride({ routeKey: recommendationRouteKey, open: !recommendationOpen })}
            type="button"
          >
            {recommendationOpen ? t('hideRecommendationForm') : t('writeRecommendation')}
            <ArrowRight aria-hidden="true" size={15} />
          </button>
        </div>
        {approved.length > 0 && (
          <div className="endorsement-wall">
            {approved.map((endorsement) => <EndorsementCard endorsement={endorsement} key={endorsement.id} />)}
          </div>
        )}
        <div
          aria-hidden={!recommendationOpen}
          className={`recommendation-form-collapse${recommendationOpen ? ' is-open' : ''}`}
          id="recommendation-form-panel"
          inert={!recommendationOpen}
        >
          <div className="recommendation-form-collapse-inner">
            <RecommendationForm highlighted={location.hash === '#recommendations'} />
          </div>
        </div>
      </section>
    </div>
  )
}

function HomeContactSection() {
  const { t } = useSite()
  return (
    <section aria-labelledby="home-contact-title" className="home-contact-strip">
      <div>
        <h2 id="home-contact-title">{t('homeContact')}</h2>
        <CopyEmail />
      </div>
      <div className="home-contact-actions">
        <a className="text-link" href={siteConfig.linkedin} rel="noreferrer" target="_blank">
          LinkedIn <ExternalLink size={14} />
        </a>
        <ActionLink to="/contact">{t('contact')}</ActionLink>
      </div>
    </section>
  )
}

function Field({
  label,
  name,
  type = 'text',
  required = false,
  minLength,
  min,
  max,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  minLength?: number
  min?: string
  max?: string
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input max={max} min={min} minLength={minLength} name={name} required={required} type={type} />
    </label>
  )
}

function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label aria-hidden="true" className="honeypot">
      Leave this field empty
      <input
        autoComplete="off"
        name="website"
        onChange={(event) => onChange(event.target.value)}
        tabIndex={-1}
        value={value}
      />
    </label>
  )
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function NotFoundContent() {
  const { t } = useSite()
  return <div className="not-found"><h1>{t('notFound')}</h1><Link className="text-link" to="/projects">{t('projects')} <ArrowRight size={15} /></Link></div>
}

export function NotFoundPage() {
  return <div className="page"><NotFoundContent /></div>
}

