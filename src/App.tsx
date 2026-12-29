import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { siteConfig } from './data/siteConfig'
import { ToastProvider } from './components'
import { SiteProvider } from './site-provider'
import { useSite } from './use-site'
import './App.css'

const AdminPage = lazy(() => import('./admin'))
const loadPages = () => import('./pages')
const OverviewPage = lazy(() => loadPages().then((module) => ({ default: module.OverviewPage })))
const ProjectsPage = lazy(() => loadPages().then((module) => ({ default: module.ProjectsPage })))
const CaseStudyPage = lazy(() => loadPages().then((module) => ({ default: module.CaseStudyPage })))
const ExperiencePage = lazy(() => loadPages().then((module) => ({ default: module.ExperiencePage })))
const CertificatesPage = lazy(() => loadPages().then((module) => ({ default: module.CertificatesPage })))
const AboutPage = lazy(() => loadPages().then((module) => ({ default: module.AboutPage })))
const ContactPage = lazy(() => loadPages().then((module) => ({ default: module.ContactPage })))
const NotFoundPage = lazy(() => loadPages().then((module) => ({ default: module.NotFoundPage })))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function ScrollProgress() {
  const indicatorRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    let resizeObserver: ResizeObserver | null = null
    const update = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0
        indicatorRef.current?.style.setProperty('transform', `scaleX(${progress})`)
        frame = 0
      })
    }

    update()
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(update)
      resizeObserver.observe(document.documentElement)
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      resizeObserver?.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden="true" className="scroll-progress-track">
      <span className="scroll-progress-indicator" ref={indicatorRef} />
    </div>
  )
}

function Header() {
  const { t, language, setLanguage, theme, toggleTheme } = useSite()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [drawerMounted, setDrawerMounted] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const drawerCloseTimer = useRef<number | null>(null)
  const links = [
    { to: '/', label: t('home'), end: true },
    { to: '/projects', label: t('projects'), end: false },
    { to: '/experience', label: t('experiencePage'), end: true },
    { to: '/certificates', label: t('certificatesPage'), end: true },
    { to: '/about', label: t('about'), end: true },
    { to: '/contact', label: t('contact'), end: true },
  ]

  useEffect(() => {
    const updateScrolledState = () => {
      const next = window.scrollY > 12
      setScrolled((current) => current === next ? current : next)
    }
    updateScrolledState()
    window.addEventListener('scroll', updateScrolledState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrolledState)
  }, [])

  const closeDrawer = useCallback(() => {
    setMenuOpen(false)
    setDrawerVisible(false)
    menuToggleRef.current?.focus()
    if (drawerCloseTimer.current !== null) window.clearTimeout(drawerCloseTimer.current)
    drawerCloseTimer.current = window.setTimeout(() => {
      setDrawerMounted(false)
      drawerCloseTimer.current = null
    }, 260)
  }, [])

  const toggleDrawer = useCallback(() => {
    if (menuOpen) {
      closeDrawer()
      return
    }

    if (drawerCloseTimer.current !== null) {
      window.clearTimeout(drawerCloseTimer.current)
      drawerCloseTimer.current = null
    }
    setDrawerMounted(true)
    setMenuOpen(true)
    window.requestAnimationFrame(() => setDrawerVisible(true))
  }, [closeDrawer, menuOpen])

  useEffect(() => () => {
    if (drawerCloseTimer.current !== null) window.clearTimeout(drawerCloseTimer.current)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeDrawer()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!focusable?.length) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !drawerRef.current?.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !drawerRef.current?.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }
    drawerRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus()
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [closeDrawer, menuOpen])

  const navigationLinks = (
    <nav aria-label="Main navigation" className="main-nav">
      {links.map((item) => (
        <NavLink end={item.end} key={item.to} onClick={closeDrawer} to={item.to}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-inner">
        <div className="header-brand-group">
          <button
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="icon-control mobile-menu-toggle"
            onClick={toggleDrawer}
            ref={menuToggleRef}
            type="button"
          >
            <Menu size={19} />
          </button>
          <Link aria-label="Agung Ajus home" className="brand" onClick={closeDrawer} to="/">
            <span className="brand-mark">AA</span>
            <span>Agung Ajus</span>
          </Link>
        </div>
        <div className="desktop-header-controls">
          {navigationLinks}
          <div aria-label="Language" className="language-toggle" role="group">
            <button aria-pressed={language === 'en'} className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')} type="button">EN</button>
            <span aria-hidden="true">|</span>
            <button aria-pressed={language === 'id'} className={language === 'id' ? 'selected' : ''} onClick={() => setLanguage('id')} type="button">ID</button>
          </div>
          <button
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="icon-control theme-control"
            onClick={toggleTheme}
            type="button"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
        {drawerMounted && createPortal(
          <div className={`drawer-layer${drawerVisible ? ' is-visible' : ''}`}>
            <button aria-label="Close navigation menu" className="drawer-backdrop" onClick={closeDrawer} type="button" />
            <aside aria-label="Mobile navigation" aria-modal="true" className="mobile-drawer" id="mobile-navigation-drawer" ref={drawerRef} role="dialog">
              <div className="drawer-top">
                <span className="mono-meta">Agung Ajus</span>
                <button aria-label="Close navigation menu" className="icon-control" onClick={closeDrawer} type="button"><X size={18} /></button>
              </div>
              {navigationLinks}
              <div className="drawer-controls">
                <div aria-label="Language" className="language-toggle" role="group">
                  <button aria-pressed={language === 'en'} className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')} type="button">EN</button>
                  <span aria-hidden="true">|</span>
                  <button aria-pressed={language === 'id'} className={language === 'id' ? 'selected' : ''} onClick={() => setLanguage('id')} type="button">ID</button>
                </div>
                <button
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="icon-control theme-control"
                  onClick={toggleTheme}
                  type="button"
                >
                  {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                </button>
              </div>
            </aside>
          </div>,
          document.body,
        )}
      </div>
    </header>
  )
}

function LegacyWorkRedirect() {
  const { slug } = useParams()
  return <Navigate replace to={slug ? `/projects/${encodeURIComponent(slug)}` : '/projects'} />
}

function AboutRoute() {
  const { hash } = useLocation()
  return hash === '#certificates' ? <Navigate replace to="/certificates" /> : <AboutPage />
}

function Footer() {
  const { t } = useSite()
  return (
    <footer className="site-footer">
      <span>AA · {siteConfig.name}</span>
      <span>{t('footer')}</span>
      <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
      {siteConfig.github && <a href={siteConfig.github} rel="noreferrer" target="_blank">GitHub</a>}
    </footer>
  )
}

function SiteLayout() {
  const location = useLocation()
  return (
    <>
      <ScrollToTop />
      <ScrollProgress />
      <Header />
      <main className="site-main">
        <div className="route-transition" key={location.pathname}>
          <Suspense fallback={<div className="page"><p className="mono-meta">Loading…</p></div>}>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<CaseStudyPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/about" element={<AboutRoute />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/work" element={<Navigate replace to="/projects" />} />
              <Route path="/work/:slug" element={<LegacyWorkRedirect />} />
              <Route path="/endorsements" element={<Navigate replace to="/contact#recommendations" />} />
              <Route path="/recommend" element={<Navigate replace to="/contact#recommendations" />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SiteProvider>
        <ToastProvider>
          <SiteLayout />
        </ToastProvider>
      </SiteProvider>
    </BrowserRouter>
  )
}
