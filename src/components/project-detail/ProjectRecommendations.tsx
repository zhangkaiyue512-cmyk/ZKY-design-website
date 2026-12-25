import { useRef } from 'react'
import { useNearArtwork } from './useNearArtwork'
import { portfolioBySlug, type PortfolioProject } from '../../data/portfolio'
import { projectDetailUrl } from '../../data/project-details/routes'
import { emitProjectDetailEvent } from '../../data/project-details/events'
import { ContentReveal } from '../../motion/ContentReveal'
import { PortfolioLink } from '../portfolio/PortfolioLink'
import { ProjectCardBody } from '../portfolio/ProjectCard'
import '../../styles/portfolio.css'

function Recommendation({ item, slug, index, mediaNear }: { item: PortfolioProject; slug: string; index: number; mediaNear: boolean }) {
  const destination = projectDetailUrl(item.slug)
  return (
    <ContentReveal as="li" className="portfolio-card detail-more__card" data-project-slug={item.slug}
      data-shape={item.shape} distance={0} delayMs={index * 60} settleOnHover>
      <ProjectCardBody
        project={item}
        number={item.id}
        titleAs="h3"
        coverSrc={item.compactCover}
        deferCover={!mediaNear}
        to={destination}
        actionLabel={`查看 ${item.brand} · ${item.title}`}
        onActivate={() => emitProjectDetailEvent({ type: 'project-click', slug, targetSlug: item.slug, available: !!destination })}
        fullCardAction
      />
    </ContentReveal>
  )
}

export function ProjectRecommendations({ slug, recommendations }: { slug: string; recommendations?: readonly string[] }) {
  const region = useRef<HTMLElement>(null)
  const mediaNear = useNearArtwork(region, true)
  const items = [...new Set(recommendations ?? portfolioBySlug.keys())].flatMap(itemSlug => {
    const item = portfolioBySlug.get(itemSlug)
    return item && item.slug !== slug ? [item] : []
  }).slice(0, 2)
  if (!items.length) return null

  return (
    <section ref={region} className="detail-more portfolio-layout portfolio-inset" aria-labelledby="detail-more-title">
      <div className="detail-more__heading">
        <ContentReveal as="h2" id="detail-more-title">更多项目</ContentReveal>
        <PortfolioLink className="detail-more__all" label="查看全部" />
      </div>
      <ul className="portfolio-grid__items">
        {items.map((item, index) => <Recommendation key={item.slug} item={item} slug={slug} index={index} mediaNear={mediaNear} />)}
      </ul>
    </section>
  )
}
