import { alibabaGiftboxDetail } from '../data/project-details/alibaba-giftbox'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { ChapterNavigation } from '../components/project-detail/ChapterNavigation'
import { PortfolioReturn } from '../components/project-detail/PortfolioReturn'
import { ProjectGalleryFigure, ProjectImageGallery, type GalleryImage } from '../components/project-detail/ProjectImageGallery'
import { ProjectRecommendations } from '../components/project-detail/ProjectRecommendations'
import { formatDetailText } from '../components/project-detail/detailText'
import { BrandCrosshair } from '../components/ui/BrandCrosshair'
import { flexGalaxy } from '../data/project-details/flexgalaxy'
import { emitProjectDetailEvent } from '../data/project-details/events'
import { chapterNumber, type ContentBlock, type ProjectDetail, type ProjectImage } from '../data/project-details/types'
import { ContentReveal } from '../motion/ContentReveal'
import { useProjectChapters } from '../motion/useProjectChapters'
import '../styles/project-detail.css'

const projects = new Map([[flexGalaxy.slug, flexGalaxy], [alibabaGiftboxDetail.slug, alibabaGiftboxDetail]])

export function findProjectDetail(slug: string) {
  return projects.get(slug)
}

function imageSlot(subsectionId: string, entryIndex: number, blockIndex: number) {
  return `${subsectionId}/${entryIndex}/${blockIndex}`
}

function getGalleryImages(project: ProjectDetail) {
  const cover = project.cover
  const images: GalleryImage[] = [{ ...cover, id: 'cover', alt: formatDetailText(cover.alt) }]

  for (const chapter of project.chapters) {
    for (const subsection of chapter.subsections) {
      subsection.entries.forEach((entry, entryIndex) => {
        entry.content.forEach((block, blockIndex) => {
          if (block.type === 'image') {
            images.push({ ...block, id: imageSlot(subsection.id, entryIndex, blockIndex), alt: formatDetailText(block.alt) })
          }
        })
      })
    }
  }

  return images
}

function ProjectBlock({ block }: { block: Exclude<ContentBlock, ProjectImage> }) {
  switch (block.type) {
    case 'text':
      return (
        <ContentReveal className="detail-story__text" distance={0}>
          {block.heading && <h5>{formatDetailText(block.heading)}</h5>}
          <p>{formatDetailText(block.text)}</p>
        </ContentReveal>
      )
    case 'video':
      return (
        <figure className="detail-story__artwork">
          <video
            src={block.src}
            poster={block.poster}
            width={block.width}
            height={block.height}
            aria-label={formatDetailText(block.label)}
            controls
            preload="none"
            playsInline
          />
        </figure>
      )
    case 'demo':
      return (
        <figure className="detail-story__artwork">
          <iframe
            src={block.src}
            title={formatDetailText(block.label)}
            width={block.width}
            height={block.height}
            style={{ aspectRatio: `${block.width} / ${block.height}` }}
            loading="lazy"
            sandbox="allow-scripts allow-forms"
          />
        </figure>
      )
  }
}

function useFittedText<T extends HTMLElement>(text: string) {
  const ref = useRef<T>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const range = document.createRange()
    range.selectNodeContents(element)
    let previousWidth = 0

    const fit = (force = false) => {
      const width = element.clientWidth
      if (!width || (!force && width === previousWidth)) return
      previousWidth = width

      // Read the natural text width at the responsive font size for this breakpoint.
      const { style } = element
      style.removeProperty('--detail-fitted-size')
      style.whiteSpace = 'nowrap'
      const fontSize = Number.parseFloat(getComputedStyle(element).fontSize)
      const naturalWidth = range.getBoundingClientRect().width
      style.removeProperty('white-space')

      if (naturalWidth > width) {
        style.setProperty('--detail-fitted-size', `${Math.floor(fontSize * width / naturalWidth * 10) / 10}px`)
      }
    }

    fit()
    const observer = new ResizeObserver(() => fit())
    observer.observe(element)
    const fitAfterFonts = () => fit(true)
    document.fonts.addEventListener('loadingdone', fitAfterFonts)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', fitAfterFonts)
    }
  }, [text])

  return ref
}

function ProjectIntro({ project }: { project: ProjectDetail }) {
  const title = formatDetailText(project.title)
  const subtitle = formatDetailText(project.subtitle)
  const titleRef = useFittedText<HTMLHeadingElement>(title)
  const subtitleRef = useFittedText<HTMLParagraphElement>(subtitle)

  return (
    <header className="detail-intro">
      <PortfolioReturn className="detail-intro__back ui-button-trigger" />
      <ContentReveal as="p" className="detail-intro__category" distance={0}>{formatDetailText(project.category)}</ContentReveal>
      <div className="detail-intro__layout">
        <ContentReveal as="h1" ref={titleRef} id="project-detail-title" lang="en" tabIndex={-1}>{title}</ContentReveal>
        <BrandCrosshair className="detail-intro__marker" />
        <div className="detail-intro__copy">
          <ContentReveal as="p" ref={subtitleRef} className="detail-intro__subtitle" delayMs={45}>{subtitle}</ContentReveal>
          <ContentReveal as="p" className="detail-intro__description" distance={0} delayMs={90}>{formatDetailText(project.introduction)}</ContentReveal>
        </div>
      </div>
      <ContentReveal as="dl" className="detail-intro__attributes" distance={0}>
        {project.attributes.map(({ label, value }) => (
          <div key={label}><dt>{formatDetailText(label)}</dt><dd>{formatDetailText(value)}</dd></div>
        ))}
      </ContentReveal>
    </header>
  )
}

function DetailTemplate({ project }: { project: ProjectDetail }) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const initialHash = useRef(useLocation().hash)
  const reading = useProjectChapters(project.chapters, bodyRef)
  const chapterId = project.chapters[reading.chapter]?.id
  const images = useMemo(() => getGalleryImages(project), [project])

  useLayoutEffect(() => {
    if (initialHash.current) document.getElementById(initialHash.current.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => emitProjectDetailEvent({ type: 'page-view', slug: project.slug }), [project.slug])
  useEffect(() => {
    if (chapterId && reading.inBody) emitProjectDetailEvent({ type: 'chapter-view', slug: project.slug, chapterId })
  }, [chapterId, project.slug, reading.inBody])

  return (
    <ProjectImageGallery images={images}>
      <article className="project-detail" data-project={project.slug}>
        <div className="detail-inset">
          <ProjectIntro project={project} />
          <ProjectGalleryFigure imageId="cover" frameClassName="detail-cover" coverSlug={project.slug} eager />
          <div className="detail-body" ref={bodyRef}>
            <aside className="detail-rail"><ChapterNavigation chapters={project.chapters} reading={reading} /></aside>
            <div className="detail-story">
              {project.chapters.map((chapter, chapterIndex) => (
                <section
                  className="detail-story__chapter"
                  key={chapter.id}
                  id={chapter.id}
                  data-chapter-anchor
                  tabIndex={-1}
                  aria-labelledby={`${chapter.id}-heading`}
                >
                  <div className="detail-story__chapter-heading">
                    <ContentReveal as="span" distance={0}>PART {chapterNumber(chapterIndex)}</ContentReveal>
                    <ContentReveal as="h2" id={`${chapter.id}-heading`} delayMs={45}>{formatDetailText(chapter.title)}</ContentReveal>
                  </div>
                  {chapter.subsections.map(subsection => {
                    const hasImages = subsection.entries.some(entry => entry.content.some(block => block.type === 'image'))
                    const headingId = `${subsection.id}-heading`

                    return (
                      <section
                        className="detail-story__subsection"
                        key={subsection.id}
                        id={subsection.id}
                        data-chapter-anchor
                        tabIndex={-1}
                        aria-labelledby={headingId}
                      >
                        {hasImages ? (
                          <h3 className="sr-only" id={headingId}>{formatDetailText(subsection.title)}</h3>
                        ) : (
                          <header className="detail-story__page-bar">
                            <h3 id={headingId}>{formatDetailText(subsection.title)}</h3>
                            {subsection.summary && <p className="detail-story__page-summary">{formatDetailText(subsection.summary)}</p>}
                          </header>
                        )}
                        {subsection.entries.map((entry, entryIndex) => (
                          <div className="detail-story__entry" key={entryIndex}>
                            {entry.title && entry.title !== subsection.title && entry.content.every(block => block.type !== 'image') && (
                              <div className="detail-story__entry-heading">
                                <h4>{formatDetailText(entry.title)}</h4>
                                {entry.summary && <p>{formatDetailText(entry.summary)}</p>}
                              </div>
                            )}
                            <div className="detail-story__blocks">
                              {entry.content.map((block, blockIndex) => {
                                const slot = imageSlot(subsection.id, entryIndex, blockIndex)
                                return block.type === 'image'
                                  ? <ProjectGalleryFigure key={slot} imageId={slot} frameClassName="detail-story__artwork" />
                                  : <ProjectBlock key={slot} block={block} />
                              })}
                            </div>
                          </div>
                        ))}
                      </section>
                    )
                  })}
                </section>
              ))}
            </div>
          </div>
        </div>
        <ProjectRecommendations slug={project.slug} recommendations={project.recommendations} />
      </article>
    </ProjectImageGallery>
  )
}

export default function ProjectDetailPage({ slug }: { slug: string }) {
  const project = findProjectDetail(slug)
  return project ? <DetailTemplate project={project} /> : null
}
