import { NciRebuiltPage } from './components/project-detail/nci-rebuild/NciRebuiltPage'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigationType, useParams, type Location } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { cancelSectionScroll } from './motion/scrollToSection'
import { RouteAssetBoundary } from './motion/RouteAssetBoundary'
import { PageTransition, type RouteFrame } from './motion/PageTransition'
import { sitePathname } from './motion/sitePathname'
import { legacyPortfolioBackPosition, needsCompatibleNavigation } from './motion/compatibleNavigation'
import { HomeNavigation, scrollToHomeSection } from './components/HomeNavigation'
import { HomeFooter } from './components/HomeFooter'
import { FloatingBackToTop, useReturnToTop } from './components/ReturnToTop'
import { ToastProvider } from './components/ui/Toast'
import './styles/motion-ui.css'
import { projectBySlug } from './data/site'
import { portfolioBySlug } from './data/portfolio'
import { Home } from './pages/Home'
import { Portfolio } from './pages/Portfolio'
import { ProjectDetailRoute } from './components/project-detail/ProjectDetailRoute'
import { projectDetailSlug, projectDetailUrl } from './data/project-details/routes'

const scrollPositions = new Map<string, number>()
const scrollPositionKey = ({ key, pathname, search, hash }: Location) => JSON.stringify([key, pathname, search, hash])
const projectTitles: Readonly<Record<string, string>> = {
  'alibaba-consulting': 'Flourish · 阿里云设计咨询平台',
  'alibaba-giftbox': '阿里云新金融品牌礼盒',
  authing: 'Authing IDaaS V3.0 · 企业身份管理平台',
  'authing-website': 'Authing 官网 · 企业级身份云平台官网体验升级',
  'nci-app': '掌上新华 · 保险服务平台体验升级',
  'authing-visual': 'Authing · 运营视觉设计合集',
}

function LegacyRedirect({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const slug = /^\/work\/([^/]+)$/.exec(path)?.[1]
  if (path === '/work') return <Navigate to={{ pathname: '/portfolio', search }} replace />
  if (path === '/about') return <Navigate to="/#about" replace />
  if (path === '/contact') return <Navigate to="/#contact" replace />
  if (slug && !projectDetailUrl(slug) && projectBySlug.has(slug)) return <Navigate to="/portfolio" replace />
  return children
}

function useRoutePosition({ location, navigationType }: RouteFrame) {
  const previous = useRef<Location | null>(null)
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const selectedDetail = projectDetailSlug(location.pathname)
    const project = selectedDetail ? portfolioBySlug.get(selectedDetail) : undefined
    const title = selectedDetail ? projectTitles[selectedDetail] ?? project?.brand
      : /^\/portfolio\/?$/.test(location.pathname) ? '设计作品集' : undefined
    document.title = location.pathname === '/' ? '张凯越 · Product Designer'
      : `${title ?? '页面未找到'} — 张凯越`

    const lastLocation = previous.current
    const queryOnly = navigationType === 'REPLACE' && !!lastLocation
      && location.pathname === lastLocation.pathname && location.hash === lastLocation.hash
    previous.current = location
    if (!queryOnly) {
      // A direct edit of the address-bar fragment may reuse the current history key.
      // A new explicit section must take priority over that entry's previous scroll offset.
      const samePathNewAnchor = !!lastLocation && location.pathname === lastLocation.pathname
        && !!location.hash && location.hash !== lastLocation.hash
      const legacyBack = !lastLocation ? legacyPortfolioBackPosition() : undefined
      const saved = legacyBack ?? (navigationType === 'POP' && !samePathNewAnchor ? scrollPositions.get(scrollPositionKey(location)) : undefined)
      if (saved !== undefined) {
        window.scrollTo({ top: saved, behavior: 'instant' })
      } else {
        const homeScroll = location.pathname === '/'
          && scrollToHomeSection(location.hash, !lastLocation || navigationType === 'POP' ? 'instant' : 'smooth')
        const anchor = location.hash ? document.getElementById(location.hash.slice(1)) : null
        if (!homeScroll && anchor) anchor.scrollIntoView({ behavior: 'instant' })
        if (!homeScroll && !anchor) window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    const rememberScroll = () => {
      // A transition can keep the previous frame mounted after history changes.
      // Ignore its layout-driven scroll events so back restores the user's position.
      const { pathname, search, hash } = window.location
      if (sitePathname(pathname) === location.pathname && search === location.search && hash === location.hash) {
        scrollPositions.set(scrollPositionKey(location), window.scrollY)
      }
    }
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
  if (slug === 'nci-app') return <NciRebuiltPage />
  if (projectDetailUrl(slug)) return <ProjectDetailRoute slug={slug} />
  return <NotFound />
}

function NotFound() {
  return <div className="not-found"><p className="eyebrow">404</p><h1>页面未找到</h1><Link className="pill pill--red" to="/">返回首页</Link></div>
}

function SiteRoutes(route: RouteFrame & { heroAlreadyPainted?: boolean }) {
  const { location } = route
  const isPortfolio = /^\/portfolio\/?$/.test(location.pathname)
  const isDetail = /^\/work\/nci-app\/?$/.test(location.pathname) || projectDetailSlug(location.pathname) !== undefined
  useRoutePosition(route)
  const dockReturnToTop = isDetail || location.pathname === '/'
  const top = useReturnToTop(true, location.key, dockReturnToTop)
  return (
    <RouteAssetBoundary pathname={location.pathname}>
      <HomeNavigation portfolio={isPortfolio} linkToHome={location.pathname !== '/'} />
      <main id="content" ref={top.main} tabIndex={-1}>
        <Routes location={location}>
          <Route path="/" element={<Home alreadyPainted={route.heroAlreadyPainted} />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/work/:slug" element={<ProjectRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <HomeFooter portfolio={isPortfolio || isDetail} backToTopRef={top.footerButton} onBackToTop={top.returnToTop} />
      <FloatingBackToTop containerRef={top.floating} dockToFooter={top.footerDock} phoneFixed={top.phoneFixed}
        visible={top.floatingVisible} onActivate={top.returnToTop} />
    </RouteAssetBoundary>
  )
}

function SitePageMotion({ initialHomePainted }: { initialHomePainted: boolean }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const hasInitialPaint = useRef(initialHomePainted)
  useLayoutEffect(() => {
    if (location.pathname !== '/') hasInitialPaint.current = false
  }, [location.pathname])
  if (needsCompatibleNavigation) return <SiteRoutes location={location} navigationType={navigationType}
    heroAlreadyPainted={hasInitialPaint.current} />
  return <PageTransition initialAlreadyPainted={initialHomePainted}>
    {route => <SiteRoutes {...route} heroAlreadyPainted={hasInitialPaint.current} />}
  </PageTransition>
}

export function App({ initialHomePainted = false }: { initialHomePainted?: boolean }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LegacyRedirect><SitePageMotion initialHomePainted={initialHomePainted} /></LegacyRedirect>
      </ToastProvider>
    </MotionConfig>
  )
}
