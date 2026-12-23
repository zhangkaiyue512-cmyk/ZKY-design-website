import { useSyncExternalStore } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { FilterPill } from '../components/portfolio/FilterPill'
import { PortfolioMarker, ProjectCard } from '../components/portfolio/ProjectCard'
import { portfolioFilters, portfolioLayout, type PortfolioColumns, type PortfolioFilter } from '../data/portfolio'
import { ContentReveal } from '../motion/ContentReveal'
import '../styles/portfolio.css'

const desktop = window.matchMedia('(min-width: 1200px)')
const tablet = window.matchMedia('(min-width: 768px)')

function subscribeToColumns(onChange: () => void) {
  const queries = [desktop, tablet]
  const usesModern = (query: MediaQueryList) => typeof query.addEventListener === 'function'
  queries.forEach(query => {
    if (usesModern(query)) query.addEventListener('change', onChange)
    else query.addListener(onChange)
  })
  return () => queries.forEach(query => {
    if (usesModern(query)) query.removeEventListener('change', onChange)
    else query.removeListener(onChange)
  })
}

function getColumns(): PortfolioColumns {
  return desktop.matches ? 4 : tablet.matches ? 2 : 1
}

export function Portfolio() {
  const [params, setParams] = useSearchParams()
  const { pathname, search } = useLocation()
  const filter = portfolioFilters.find(item => item.id === params.get('category'))?.id ?? 'all'
  const reducedMotion = !!useReducedMotion()
  const columns = useSyncExternalStore(subscribeToColumns, getColumns)
  const items = portfolioLayout(filter, columns)

  function selectFilter(next: PortfolioFilter) {
    if (next === filter) return
    const updated = new URLSearchParams(params)
    if (next === 'all') updated.delete('category')
    else updated.set('category', next)
    setParams(updated, { replace: true, preventScrollReset: true })
  }

  return (
    <section className="portfolio portfolio-layout" lang="zh-CN" aria-labelledby="portfolio-title">
      <header className="portfolio-header portfolio-inset">
        <ContentReveal as="p" className="portfolio-header__eyebrow" trigger="page-ready" distance={0}>[ WORKS ]</ContentReveal>
        <ContentReveal as="h1" id="portfolio-title" trigger="page-ready" delayMs={55}>设计作品集</ContentReveal>
        <PortfolioMarker className="portfolio-header__marker" />
        <div className="portfolio-controls">
          <div className="portfolio-controls__meta">
            <span id="portfolio-category">[ CATEGORY ]</span>
            <span className="portfolio-controls__count" role="status">{String(items.length).padStart(2, '0')} PROJECTS</span>
          </div>
          <div className="portfolio-controls__pills" role="group" aria-labelledby="portfolio-category">
            {portfolioFilters.map(({ id, label }) => (
              <FilterPill key={id} selected={id === filter} onClick={() => selectFilter(id)}>{label}</FilterPill>
            ))}
          </div>
        </div>
      </header>
      <div className="portfolio-catalog portfolio-inset">
        <div className="portfolio-grid">
          <div className="portfolio-grid__lines" aria-hidden="true">
            {Array.from({ length: columns }, (_, index) => <span key={index} />)}
          </div>
          <ol className="portfolio-grid__items" aria-label="设计项目">
            <AnimatePresence initial={false} mode="popLayout">
              {items.map((item, index) => (
                <ProjectCard item={item} index={index} key={item.project.id}
                  reducedMotion={reducedMotion} returnTo={pathname + search}
                  enterDelay={filter === 'all' ? 0 : 0.075} />
              ))}
            </AnimatePresence>
          </ol>
        </div>
      </div>
    </section>
  )
}
