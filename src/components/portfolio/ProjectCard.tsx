import { forwardRef } from 'react'
import { motion, useIsPresent } from 'motion/react'
import { Link } from 'react-router-dom'
import { projectDetailPath, type PlacedProject, type PortfolioProject } from '../../data/portfolio'
import { CircularArrowButton } from '../ui/CircularArrowButton'
import { useToast } from '../ui/Toast'

interface ProjectCardProps {
  item: PlacedProject
  index: number
  reducedMotion: boolean
  returnTo: string
  enterDelay: number
}

export function PortfolioMarker({ className = '' }: { className?: string }) {
  return (
    <span className={'portfolio-marker ' + className} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  )
}

interface ProjectCardBodyProps {
  project: PortfolioProject
  number: string
  titleAs?: 'h2' | 'h3'
  markers?: Pick<PlacedProject, 'topRight' | 'bottomRight'>
  eager?: boolean
  coverSrc?: string
  to?: string
  returnTo?: string
  actionLabel?: string
  onActivate?: () => void
  fullCardAction?: boolean
  deferCover?: boolean
}

export function ProjectCardBody({
  project, number, titleAs: Title = 'h2', markers, eager = false, coverSrc = project.cover,
  to, returnTo, actionLabel, onActivate, fullCardAction = false, deferCover = false,
}: ProjectCardBodyProps) {
  const { showToast } = useToast()

  function handleUnavailable() {
    onActivate?.()
    showToast({ status: 'info', message: `「${project.title}」详情暂未上线` })
  }

  const content = (
    <>
      <div className="portfolio-card__artwork">
        <div className="portfolio-card__cover" data-project-cover={project.slug}>
          <img
            src={deferCover ? undefined : coverSrc}
            alt=""
            className={project.crop ? 'portfolio-card__image--cropped' : undefined}
            style={project.crop}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            aria-hidden="true"
          />
          <CircularArrowButton
            as={to ? 'span' : 'button'}
            className="portfolio-card__jump"
            ariaLabel={to ? undefined : actionLabel ?? `查看${project.title}详情`}
            cardDriven
            onClick={to || fullCardAction ? undefined : handleUnavailable}
          />
        </div>
        {markers && (
          <>
            <PortfolioMarker className="portfolio-marker--top-left" />
            {markers.topRight && <PortfolioMarker className="portfolio-marker--top-right" />}
            <PortfolioMarker className="portfolio-marker--bottom-left" />
            {markers.bottomRight && <PortfolioMarker className="portfolio-marker--bottom-right" />}
          </>
        )}
      </div>
      <div className="portfolio-card__meta">
        <div className="portfolio-card__identity">
          <p className="portfolio-card__brand">
            <span className="portfolio-card__number">[{number}]</span>{'  '}{project.brand}
          </p>
          <p className="portfolio-card__type">{project.type}</p>
        </div>
        <div className="portfolio-card__description">
          <Title className="portfolio-card__title">{project.title}</Title>
          <p>{project.tags}</p>
        </div>
      </div>
    </>
  )

  return to ? (
    <Link
      className="portfolio-card__body"
      to={to}
      state={returnTo ? { portfolioReturn: returnTo } : undefined}
      aria-label={actionLabel}
      onClick={onActivate}
    >
      {content}
    </Link>
  ) : (
    <article className="portfolio-card__body" onClick={fullCardAction ? handleUnavailable : undefined}>
      {content}
    </article>
  )
}

export const ProjectCard = forwardRef<HTMLLIElement, ProjectCardProps>(function ProjectCard(
  { item, index, reducedMotion, returnTo, enterDelay }, ref
) {
  const { project, column, span, row, rightEdge } = item
  const present = useIsPresent()

  return (
    <motion.li
      ref={ref}
      className="portfolio-card"
      inert={!present}
      aria-hidden={present ? undefined : true}
      data-project-id={project.id}
      data-project-slug={project.slug}
      data-shape={project.shape}
      data-right-edge={rightEdge}
      style={{ gridColumn: column + ' / span ' + span, gridRow: row }}
      layout={reducedMotion ? false : 'position'}
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : 0.12 } }}
      transition={{
        opacity: { duration: reducedMotion ? 0 : 0.24, delay: reducedMotion ? 0 : enterDelay },
        layout: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      <ProjectCardBody
        project={project}
        number={String(index + 1).padStart(2, '0')}
        markers={item}
        eager={row === 1}
        to={projectDetailPath(project)}
        returnTo={returnTo}
      />
    </motion.li>
  )
})
