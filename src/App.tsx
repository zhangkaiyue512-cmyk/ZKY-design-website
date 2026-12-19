import { useLayoutEffect, useRef } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { cancelSectionScroll } from './motion/scrollToSection'
import { PageTransition, type RouteFrame } from './motion/PageTransition'
import { Navigation } from './components/Navigation'
import { HomeNavigation, scrollToHomeSection } from './components/HomeNavigation'
import { HomeFooter } from './components/HomeFooter'
import { Footer } from './components/Footer'
import { FloatingBackToTop, useReturnToTop } from './components/ReturnToTop'
import { ToastProvider } from './components/ui/Toast'
import './styles/motion-ui.css'
import { practiceBySlug } from './data/practice'
import { projectBySlug } from './data/site'
import { Home } from './pages/Home'
import { Work } from './pages/Work'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Portfolio } from './pages/Portfolio'
import { ProjectPage } from './pages/Project'
import { ProjectDetailRoute } from './components/project-detail/ProjectDetailRoute'
import { projectDetailSlug, projectDetailUrl } from './data/project-details/routes'

const scrollPositions = new Map<string, number>()

function useRoutePosition({ location, navigationType }: RouteFrame) {
  const previous = useRef(location)
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const slug = location.pathname.split('/')[2] || ''
    const project = projectBySlug.get(slug)
    const practice = practiceBySlug.get(slug)
    const titles: Record<string, string> = {
      '/': '张凯越 · Product Designer',
      '/portfolio': '设计作品集 — 张凯越',
      '/work': 'Work — Miko Miller',
      '/about': 'About — Miko Miller',
      '/contact': 'Contact — Miko Miller',
    }
    document.title = slug === 'alibaba-giftbox' ? '阿里云新金融品牌礼盒 — 张凯越' : practice ? `${practice.title} — 张凯越` : project ? `${project.title} — Miko Miller` : titles[location.pathname] ?? 'Page not found — Miko Miller'

    const queryOnly = navigationType === 'REPLACE' && location.pathname === previous.current.pathname
      && location.hash === previous.current.hash
    previous.current = location
    if (!queryOnly) {
      const saved = navigationType === 'POP' ? scrollPositions.get(location.key) : undefined
      if (saved !== undefined) {
        window.scrollTo({ top: saved, behavior: 'instant' })
      } else {
        const homeScroll = location.pathname === '/'
          && scrollToHomeSection(location.hash, navigationType === 'POP' ? 'instant' : 'smooth')
        const anchor = location.hash ? document.getElementById(location.hash.slice(1)) : null
        if (!homeScroll && anchor) anchor.scrollIntoView({ behavior: 'instant' })
        if (!homeScroll && !anchor) window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    const rememberScroll = () => scrollPositions.set(location.key, window.scrollY)
    rememberScroll()
    window.addEventListener('scroll', rememberScroll, { passive: true })
    return () => {
      cancelSectionScroll()
      window.removeEventListener('scroll', rememberScroll)
    }
  }, [location, navigationType])
}

function ProjectRoute() {
  const slug = useParams().slug ?? ''
  if (projectDetailUrl(slug)) return <ProjectDetailRoute slug={slug} />
  const project = projectBySlug.get(slug) ?? practiceBySlug.get(slug)
  return project ? <ProjectPage key={project.slug} project={project} /> : <NotFound />
}

function NotFound() {
  return <div className="not-found"><p className="eyebrow">404</p><h1>Page not found</h1><Link className="pill pill--red" to="/">Back to home</Link></div>
}

function SiteRoutes(route: RouteFrame) {
  const { location } = route
  const isPortfolio = /^\/portfolio\/?$/.test(location.pathname)
  const isDetail = projectDetailSlug(location.pathname) !== undefined
  const hasHomeShell = location.pathname === '/' || isPortfolio || isDetail
  useRoutePosition(route)
  const top = useReturnToTop(hasHomeShell, location.key, isDetail)
  return (
    <>
      {hasHomeShell ? <HomeNavigation portfolio={isPortfolio} linkToHome={isDetail} /> : <Navigation />}
      <main id="content" ref={top.main} tabIndex={hasHomeShell ? -1 : undefined}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<ProjectRoute />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {hasHomeShell ? (
        <>
          <HomeFooter portfolio={isPortfolio || isDetail} backToTopRef={top.footerButton} onBackToTop={top.returnToTop} />
          <FloatingBackToTop containerRef={top.floating} dockToFooter={isDetail}
            visible={top.floatingVisible} onActivate={top.returnToTop} />
        </>
      ) : location.pathname !== '/work' && <Footer />}
    </>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <PageTransition>{route => <SiteRoutes {...route} />}</PageTransition>
      </ToastProvider>
    </MotionConfig>
  )
}
