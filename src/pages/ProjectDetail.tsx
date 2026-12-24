import { ProjectInteractionGuide, ProjectMotionGuide } from '../components/project-detail/ProjectInteractionGuide'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AuthingWebsiteLivePreview, AuthingWebsiteMotionBoard, AuthingWebsiteResultArtwork, authingWebsiteMotion, authingWebsiteResultBoard, authingWebsiteResultBrowse } from '../components/project-detail/authing-website/AuthingWebsiteMotion'
import { AuthingThemeSwitch, AuthingThemeSwitchPreview } from '../components/project-detail/authing/AuthingThemeSwitch'
import { ChapterNavigation } from '../components/project-detail/ChapterNavigation'
import { NciBoard } from '../components/project-detail/nci/NciBoard'
import { NciChapterNavigation } from '../components/project-detail/nci/NciChapterNavigation'
import {
  FlexGalaxyBatchEntryFlow, FlexGalaxyVisualReuseFlow, flexGalaxyGalleryPreview,
} from '../components/project-detail/flexgalaxy/FlexGalaxyGalleryPreview'
import { FlexGalaxyConsoleMotion, isFlexGalaxyConsoleMotion } from '../components/project-detail/flexgalaxy/FlexGalaxyConsoleMotion'
import { FlexGalaxyLayoutTradeoff, layoutTradeoffNode } from '../components/project-detail/flexgalaxy/FlexGalaxyLayoutTradeoff'
import { FlexGalaxyProductIntroMotion, productIntroMotionNode } from '../components/project-detail/flexgalaxy/FlexGalaxyProductIntroMotion'
import { FlexGalaxyMonitorMotion, monitorMotionNode } from '../components/project-detail/flexgalaxy/FlexGalaxyMonitorMotion'
import { FlexGalaxyMapSetupMotion, mapSetupNode } from '../components/project-detail/flexgalaxy/FlexGalaxyMapSetupMotion'
import { FlexGalaxyFlowConfigMotion } from '../components/project-detail/flexgalaxy/FlexGalaxyFlowConfigMotion'
import { FlexGalaxyInteractionGuide, SiteContextInlineGuide, flexGalaxyReplayThumb } from '../components/project-detail/flexgalaxy/FlexGalaxyInteractionGuide'
import { SyriusCoverMotion, SyriusCoverMotionPreview } from '../components/project-detail/syrius/SyriusCoverMotion'
import { SyriusHomeMotion, SyriusHomeMotionPreview } from '../components/project-detail/syrius/SyriusHomeMotion'
import { SyriusSidebarMotion, SyriusSidebarMotionPreview } from '../components/project-detail/syrius/SyriusSidebarMotion'
import { SyriusProfessionalQA, SyriusProfessionalQAGuide, SyriusProfessionalQAPreview, syriusProfessionalQANode } from '../components/project-detail/syrius/SyriusProfessionalQA'
import { SyriusGeneralQA, SyriusGeneralQAGuide, SyriusGeneralQAPreview, syriusGeneralQANode } from '../components/project-detail/syrius/SyriusGeneralQA'
import { SyriusWorkflow, SyriusWorkflowGuide, SyriusWorkflowPreview, syriusWorkflowNode } from '../components/project-detail/syrius/SyriusWorkflow'
import { SyriusInputNarratives, SyriusInputNarrativesGuide, SyriusInputNarrativesPreview, syriusInputNarrativesNode } from '../components/project-detail/syrius/SyriusInputNarratives'
import { InteractiveArtwork } from '../components/project-detail/InteractiveArtwork'
import { PortfolioReturn } from '../components/project-detail/PortfolioReturn'
import { ProjectGalleryFigure, ProjectImageGallery, type GalleryImage } from '../components/project-detail/ProjectImageGallery'
import { ProjectRecommendations } from '../components/project-detail/ProjectRecommendations'
import { formatDetailText } from '../components/project-detail/detailText'
import { BrandCrosshair } from '../components/ui/BrandCrosshair'
import { authingDetail, authingPageLabel, authingSlug } from '../data/project-details/authing'
import { authingWebsiteDetail, authingWebsitePageLabel, authingWebsiteSlug } from '../data/project-details/authing-website'
import { flexGalaxy } from '../data/project-details/flexgalaxy'
import { icbcBigdata, icbcScroll } from '../data/project-details/icbc'
import { IcbcAidMapDemo, IcbcAidMapPreview } from '../components/project-detail/icbc/IcbcAidMapMotion'
import { IcbcCoverDemo, IcbcCoverMotionPreview } from '../components/project-detail/icbc/IcbcCoverMotion'
import { authingVisualDetail } from '../data/project-details/authing-visual'
import { alibabaGiftboxDetail } from '../data/project-details/alibaba-giftbox'
import { flexGalaxyResponsiveMedia } from '../data/project-details/flexgalaxy-media'
import { createFlourishDetail, flourishSlug } from '../data/project-details/flourish'
import { flourishArtwork } from '../data/project-details/flourish-artwork'
import { resolveLongImageNavigation, type LongImageNavigation } from '../data/project-details/longImageAnchors'
import { createNciDetail, nciBoardViewsByAsset, nciSlug } from '../data/project-details/nci'
import { nciMedia } from '../data/project-details/nci-media'
import { syrius } from '../data/project-details/syrius'
import { emitProjectDetailEvent } from '../data/project-details/events'
import { chapterNumber, type ContentBlock, type ProjectDetail, type ProjectImage } from '../data/project-details/types'
import { ContentReveal } from '../motion/ContentReveal'
import { useProjectChapters } from '../motion/useProjectChapters'
import '../styles/project-detail.css'
import '../styles/project-nci.css'
import '../styles/project-authing.css'
import '../styles/project-authing-website.css'

const flourish = createFlourishDetail(flourishArtwork)
const nci = createNciDetail(nciMedia)
const nciBoards = nciBoardViewsByAsset(nciMedia)
const projects = new Map([[flexGalaxy.slug, flexGalaxy], [syrius.slug, syrius], [flourish.slug, flourish], [nci.slug, nci], [authingSlug, authingDetail], [authingWebsiteSlug, authingWebsiteDetail], [icbcBigdata.slug, icbcBigdata], [icbcScroll.slug, icbcScroll], [authingVisualDetail.slug, authingVisualDetail], [alibabaGiftboxDetail.slug, alibabaGiftboxDetail]])

export function findProjectDetail(slug: string) {
  return projects.get(slug)
}

function imageSlot(subsectionId: string, entryIndex: number, blockIndex: number) {
  return `${subsectionId}/${entryIndex}/${blockIndex}`
}

function getGalleryImages(project: ProjectDetail, targets: LongImageNavigation['targetsByAsset'] | undefined) {
  const cover = project.cover
  const isNci = project.slug === nciSlug
  const getNumber = project.slug === authingSlug ? authingPageLabel : project.slug === authingWebsiteSlug ? authingWebsitePageLabel : undefined
  const images: GalleryImage[] = [{ ...cover, ...(project.slug === flexGalaxy.slug ? { ...flexGalaxyResponsiveMedia(cover, true) } : {}), id: 'cover', alt: formatDetailText(cover.alt), ...(project.slug === syrius.slug ? { LongPreview: SyriusCoverMotionPreview } : project.slug === icbcBigdata.slug ? { LongPreview: IcbcCoverMotionPreview } : {}), ...(isNci ? { pageLabel: '封面' } : getNumber ? { pageLabel: getNumber(cover) } : {}) }]

  for (const [chapterIndex, chapter] of project.chapters.entries()) {
    const pageLabel = project.slug === flourishSlug ? chapterNumber(chapterIndex) : undefined
    for (const subsection of chapter.subsections) {
      subsection.entries.forEach((entry, entryIndex) => {
        entry.content.forEach((block, blockIndex) => {
          if (block.type === 'image') {
            const board = isNci && block.assetId ? nciBoards.get(block.assetId) : undefined
            images.push({
              ...block,
              ...(project.slug === flexGalaxy.slug ? { ...flexGalaxyResponsiveMedia(block), LongPreview: flexGalaxyGalleryPreview(block.interactive) } : {}),
              id: imageSlot(subsection.id, entryIndex, blockIndex),
              alt: formatDetailText(block.alt),
              ...(board ? { pageLabel: board.pageLabel, previewSrc: board.previewSrc } : { pageLabel: getNumber?.(block) ?? pageLabel }),
              ...(project.slug === flexGalaxy.slug && block.sourceNode === mapSetupNode ? { LongPreview: FlexGalaxyMapSetupMotion } : {}),
              ...(project.slug === flexGalaxy.slug && block.sourceNode === productIntroMotionNode ? { LongPreview: FlexGalaxyProductIntroMotion } : {}),
              ...(project.slug === flexGalaxy.slug && block.sourceNode === monitorMotionNode ? { LongPreview: FlexGalaxyMonitorMotion } : {}),
              ...(project.slug === flexGalaxy.slug && isFlexGalaxyConsoleMotion(block.sourceNode) ? { LongPreview: FlexGalaxyConsoleMotion } : {}),
              ...(project.slug === flexGalaxy.slug && block.sourceNode === layoutTradeoffNode ? { LongPreview: FlexGalaxyLayoutTradeoff } : {}),
              ...(project.slug === flexGalaxy.slug && subsection.id === 'fg-flow-config' && block.sourceNode === '8072:403145' ? { LongPreview: FlexGalaxyFlowConfigPreview } : {}),
              ...(block.assetId === 'icbc-bigdata-02' ? { LongPreview: IcbcAidMapPreview } : {}),
              ...(project.slug === authingSlug && block.assetId === 'authing-board-10' ? { LongPreview: AuthingThemeSwitchPreview } : {}),
              ...(project.slug === authingWebsiteSlug && authingWebsiteMotion(block.assetId)
                ? { LongPreview: AuthingWebsiteLivePreview } : {}),
              ...(block.assetId === authingWebsiteResultBoard
                ? { initialPreviewSrc: authingWebsiteResultBrowse, immediatePreviewTurn: true } : {}),
              ...(project.slug === syrius.slug && block.sourceNode === '8469:492628' ? { LongPreview: SyriusHomeMotionPreview } : {}),
              ...(project.slug === syrius.slug && block.sourceNode === '8469:489907' ? { LongPreview: SyriusSidebarMotionPreview } : {}),
              ...(project.slug === syrius.slug && block.sourceNode === syriusInputNarrativesNode ? { LongPreview: SyriusInputNarrativesPreview } : {}),
              ...(project.slug === syrius.slug && block.sourceNode === syriusProfessionalQANode ? { LongPreview: SyriusProfessionalQAPreview } : {}),
              ...(project.slug === syrius.slug && block.sourceNode === syriusGeneralQANode ? { LongPreview: SyriusGeneralQAPreview } : {}),
              ...(project.slug === syrius.slug && block.sourceNode === syriusWorkflowNode ? { LongPreview: SyriusWorkflowPreview } : {}),
              longImageTargets: block.assetId ? targets?.get(block.assetId) : undefined,
            })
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

function useResponsiveProjectTitle(text: string) {
  const ref = useRef<HTMLHeadingElement>(null)
  const [fontSize, setFontSize] = useState<number>()
  useLayoutEffect(() => {
    const title = ref.current
    if (!title) return
    // Measure intrinsic width outside the normal layout. Keep the rendered size in React state
    // so content-reveal style updates cannot clear the fitted heading size.
    const probe = document.createElement('span')
    probe.textContent = text
    probe.setAttribute('aria-hidden', 'true')
    Object.assign(probe.style, {
      position: 'absolute', inset: '0 auto auto 0', width: 'max-content', display: 'inline-block',
      visibility: 'hidden', whiteSpace: 'pre', margin: '0', padding: '0',
      fontSize: 'var(--detail-title-base)', letterSpacing: '-.02em',
    })
    let frame = 0
    let stopped = false
    const fit = () => {
      if (stopped || !title.isConnected || !title.clientWidth) return
      const width = title.getBoundingClientRect().width
      const limit = width - Math.max(4, width * 0.02)
      probe.style.fontSize = 'var(--detail-title-base)'
      title.append(probe)
      let size: number | undefined
      try {
        const metrics = getComputedStyle(probe)
        const base = Number.parseFloat(metrics.fontSize)
        const floor = Number.parseFloat(metrics.getPropertyValue('--detail-title-min')) || 34
        const naturalWidth = probe.getBoundingClientRect().width
        if (naturalWidth > limit) {
          size = Math.max(floor, Math.floor(base * limit / naturalWidth * 10) / 10)
        }
      } finally {
        probe.remove()
      }
      setFontSize(current => current === size ? current : size)
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }
    fit()
    const observer = new ResizeObserver(schedule)
    observer.observe(title)
    document.fonts.addEventListener('loadingdone', schedule)
    void document.fonts.ready.then(() => { if (!stopped) schedule() }, () => {})
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', schedule)
    }
  }, [text])
  return { ref, fontSize }
}

function FlexGalaxyNavigationGuided({ slot, block }: { slot: string; block: ProjectImage }) {
  const playbackRef = useRef<HTMLVideoElement>(null)
  const replay = () => {
    const video = playbackRef.current
    if (!video) return
    video.muted = true
    if (video.readyState > 0) video.currentTime = 0
    video.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    void video.play().catch(() => {})
  }

  return (
    <div className="detail-story__guided-artwork">
      <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">
        <InteractiveArtwork image={{ ...block, alt: formatDetailText(block.alt) }}
          navigationPlaybackRef={playbackRef} />
      </ProjectGalleryFigure>
      <FlexGalaxyInteractionGuide variant="navigation-motion" onReplay={replay} />
    </div>
  )
}

function FlexGalaxyFlowConfigGuided({ slot, block }: { slot?: string; block: ProjectImage }) {
  const [run, setRun] = useState(0)
  const artwork = <FlexGalaxyFlowConfigMotion block={block} run={run} />
  return (
    <div className={slot ? 'detail-story__guided-artwork' : 'fg-gallery-demo'}>
      {slot ? (
        <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{artwork}</ProjectGalleryFigure>
      ) : <div className="fg-gallery-demo__artwork">{artwork}</div>}
      <ProjectInteractionGuide id="fg-flow-config" label="流程化配置交互提示" actions={[
        { key: 'replay', title: '重新预览', src: flexGalaxyReplayThumb('26'), crop: 'cover', description: '从头播放配置展开、扫码和拣货点切换', run: () => setRun(value => value + 1) },
      ]} />
    </div>
  )
}

function FlexGalaxyFlowConfigPreview({ image }: { image: GalleryImage }) {
  return <FlexGalaxyFlowConfigGuided block={{ ...image, type: 'image' }} />
}

function ProjectIntro({ project }: { project: ProjectDetail }) {
  const title = formatDetailText(project.title)
  const mixedTitle = title.match(/^([A-Za-z][A-Za-z0-9. -]*?)\s+(\p{Script=Han}.*)$/u)
  const titleLang = /\p{Script=Han}/u.test(title) ? 'zh-CN' : 'en'
  const subtitle = formatDetailText(project.subtitle)
  const { ref: titleRef, fontSize: titleSize } = useResponsiveProjectTitle(title)
  const subtitleRef = useFittedText<HTMLParagraphElement>(subtitle)

  return (
    <header className="detail-intro">
      <PortfolioReturn className="detail-intro__back ui-button-trigger" />
      <ContentReveal as="p" className="detail-intro__category" distance={0}>{formatDetailText(project.category)}</ContentReveal>
      <div className="detail-intro__layout">
        <ContentReveal
          as="h1"
          ref={titleRef}
          style={titleSize === undefined ? undefined : { fontSize: titleSize }}
          id="project-detail-title"
          data-title-fit={project.slug === 'authing-visual' ? 'compact' : undefined}
          lang={titleLang}
          tabIndex={-1}
        >
          {mixedTitle ? <><span className="detail-intro__title-part" lang="en">{mixedTitle[1]}</span>{' '}<span className="detail-intro__title-part">{mixedTitle[2]}</span></> : title}
        </ContentReveal>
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
  const longImageNavigation = useMemo(() => resolveLongImageNavigation(project), [project])
  const bodyRef = useRef<HTMLDivElement>(null)
  const { hash } = useLocation()
  const initialHash = useRef(hash)
  const lastHash = useRef(hash)
  const reading = useProjectChapters(project.chapters, bodyRef, longImageNavigation?.anchors)
  const chapterId = project.chapters[reading.chapter]?.id
  const images = useMemo(() => getGalleryImages(project, longImageNavigation?.targetsByAsset), [project, longImageNavigation])

  useLayoutEffect(() => {
    const id = initialHash.current.slice(1)
    if (!id) return
    initialHash.current = ''
    const anchorId = longImageNavigation?.legacyTargets.get(id) ?? id
    document.getElementById(anchorId)?.scrollIntoView({ behavior: 'instant' })
  }, [longImageNavigation])

  useLayoutEffect(() => {
    if (lastHash.current === hash) return
    lastHash.current = hash
    const legacyAnchor = longImageNavigation?.legacyTargets.get(hash.slice(1))
    if (!legacyAnchor) return
    // Resolve project-specific legacy aliases after the parent has handled the URL change.
    const frame = requestAnimationFrame(() => {
      document.getElementById(legacyAnchor)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [hash, longImageNavigation])

  useEffect(() => emitProjectDetailEvent({ type: 'page-view', slug: project.slug }), [project.slug])
  useEffect(() => {
    if (chapterId && reading.inBody) emitProjectDetailEvent({ type: 'chapter-view', slug: project.slug, chapterId })
  }, [chapterId, project.slug, reading.inBody])

  return (
    <ProjectImageGallery images={images} deferFlexArtwork={project.slug === flexGalaxy.slug}>
      <article className="project-detail" data-project={project.slug}>
        <div className="detail-inset">
          <ProjectIntro project={project} />
          {project.slug === syrius.slug ? (
            <ProjectMotionGuide id="syrius-cover" label="Syrius 封面" kind="replay" thumbnails={{ replay: project.cover.src }}>
              <ProjectGalleryFigure imageId="cover" frameClassName="detail-cover" coverSlug={project.slug} eager>
                <SyriusCoverMotion image={{ ...project.cover, alt: formatDetailText(project.cover.alt) }} />
              </ProjectGalleryFigure>
            </ProjectMotionGuide>
          ) : project.slug === icbcBigdata.slug ? (
            <>
              <IcbcCoverDemo image={{ ...project.cover, alt: formatDetailText(project.cover.alt) }} />
              <details className="icbc-motion-credits"><summary>动效素材来源</summary>
                <p>地球：<a href="https://science.nasa.gov/svs/blue-marble-a-seamless-image-mosaic-of-the-earth-wms/" target="_blank" rel="noreferrer">NASA Blue Marble</a>。
                工行照片：<a href="https://commons.wikimedia.org/wiki/File:Paris_Haussmann_ICBC.jpg" target="_blank" rel="noreferrer">巴黎（Boubloub，CC0）</a>、
                <a href="https://commons.wikimedia.org/wiki/File:ICBC_ChanganAVe.jpg" target="_blank" rel="noreferrer">北京（Boubloub，CC0）</a>、
                <a href="https://commons.wikimedia.org/wiki/File:ICBC_Tokyo_Branch.jpg" target="_blank" rel="noreferrer">东京（多摩に暇人，CC BY 3.0）</a>、
                <a href="https://commons.wikimedia.org/wiki/File:Banco_icbc_martinez.jpg" target="_blank" rel="noreferrer">马丁内斯（Fma12，CC BY-SA 4.0）</a>、
                <a href="https://commons.wikimedia.org/wiki/File:Bank_ICBC_Luxembourg.jpg" target="_blank" rel="noreferrer">卢森堡（Boubloub，CC BY-SA 4.0）</a>、
                <a href="https://commons.wikimedia.org/wiki/File:HK_Tin_Hau_Electric_Road_Industrial_and_Commercial_Bank_of_China_-_ICBC_Asia.JPG" target="_blank" rel="noreferrer">香港天后（Haingh，CC BY-SA 3.0）</a>、
                <a href="https://commons.wikimedia.org/wiki/File:Shanghai_ICBC_Building_(6057389581).jpg" target="_blank" rel="noreferrer">上海外滩（Can Pac Swire，CC BY-SA 2.0）</a>。照片经缩放，卡片内按比例裁切。</p>
              </details>
            </>
          ) : <ProjectGalleryFigure imageId="cover" frameClassName="detail-cover" coverSlug={project.slug} eager />}
          <div className="detail-body" ref={bodyRef}>
            <aside className="detail-rail">
              {project.slug === nciSlug ? (
                <NciChapterNavigation chapters={project.chapters} navigation={longImageNavigation} reading={reading} />
              ) : (
                <ChapterNavigation chapters={project.chapters} reading={reading} numbersOnly={project.slug === flourishSlug && !longImageNavigation} longImageNavigation={longImageNavigation} keepActiveInViewOnResize={project.slug === authingSlug || project.slug === authingWebsiteSlug} />
              )}
            </aside>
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
                                if (block.type !== 'image') return <ProjectBlock key={slot} block={block} />
                                if (block.assetId === 'icbc-bigdata-02') {
                                  return <IcbcAidMapDemo key={slot} slot={slot} image={{ ...block, alt: formatDetailText(block.alt) }} />
                                }
                                if (project.slug === authingSlug && block.assetId === 'authing-board-10') {
                                  return <AuthingThemeSwitch key={slot} slot={slot} block={block} />
                                }
                                const websiteMotion = project.slug === authingWebsiteSlug ? authingWebsiteMotion(block.assetId) : undefined
                                if (websiteMotion) return (
                                  <ProjectMotionGuide key={slot} id={websiteMotion.key} label={websiteMotion.title} kind="scroll">
                                    <AuthingWebsiteMotionBoard slot={slot} image={block} clip={websiteMotion} />
                                  </ProjectMotionGuide>
                                )
                                if (block.assetId === authingWebsiteResultBoard) return (
                                  <ProjectGalleryFigure key={slot} imageId={slot} frameClassName="detail-story__artwork">
                                    <AuthingWebsiteResultArtwork image={block} />
                                  </ProjectGalleryFigure>
                                )
                                if (project.slug === flexGalaxy.slug && block.sourceNode === productIntroMotionNode) {
                                  return <FlexGalaxyProductIntroMotion key={slot} slot={slot} image={{ ...block, ...flexGalaxyResponsiveMedia(block) }} />
                                }
                                if (project.slug === flexGalaxy.slug && block.sourceNode === monitorMotionNode) {
                                  return <FlexGalaxyMonitorMotion key={slot} slot={slot} image={{ ...block, ...flexGalaxyResponsiveMedia(block) }} />
                                }
                                if (project.slug === flexGalaxy.slug && block.sourceNode === mapSetupNode) {
                                  return <FlexGalaxyMapSetupMotion key={slot} slot={slot} image={{ ...block, ...flexGalaxyResponsiveMedia(block) }} />
                                }
                                if (project.slug === flexGalaxy.slug && isFlexGalaxyConsoleMotion(block.sourceNode)) {
                                  return <FlexGalaxyConsoleMotion key={slot} slot={slot} image={block} />
                                }
                                if (project.slug === flexGalaxy.slug && block.sourceNode === layoutTradeoffNode) {
                                  return <FlexGalaxyLayoutTradeoff key={slot} slot={slot} image={block} />
                                }
                                if (project.slug === flexGalaxy.slug && subsection.id === 'fg-flow-config' && block.sourceNode === '8072:403145') {
                                  return <FlexGalaxyFlowConfigGuided key={slot} slot={slot} block={block} />
                                }
                                if (block.interactive === 'flexgalaxy-navigation-motion') {
                                  return <FlexGalaxyNavigationGuided key={slot} slot={slot} block={block} />
                                }
                                if (block.interactive === 'flexgalaxy-batch-entry') {
                                  return <FlexGalaxyBatchEntryFlow key={slot} block={block} wrapArtwork={art => <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{art}</ProjectGalleryFigure>} />
                                }
                                if (block.interactive === 'flexgalaxy-visual-reuse') {
                                  return <FlexGalaxyVisualReuseFlow key={slot} block={block} wrapArtwork={art => <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{art}</ProjectGalleryFigure>} />
                                }
                                const nciBoard = project.slug === nciSlug && block.assetId ? nciBoards.get(block.assetId) : undefined
                                const artwork = (
                                  <ProjectGalleryFigure key={slot} imageId={slot} frameClassName="detail-story__artwork"
                                    preloadNearViewport={project.slug === authingSlug}>
                                    {project.slug === syrius.slug && block.sourceNode === '8469:492628' ? (
                                      <SyriusHomeMotion image={block} />
                                    ) : project.slug === syrius.slug && block.sourceNode === '8469:489907' ? (
                                      <SyriusSidebarMotion image={block} />
                                    ) : project.slug === syrius.slug && block.sourceNode === syriusInputNarrativesNode ? (
                                      <SyriusInputNarratives image={block} />
                                    ) : project.slug === syrius.slug && block.sourceNode === syriusProfessionalQANode ? (
                                      <SyriusProfessionalQA image={block} />
                                    ) : project.slug === syrius.slug && block.sourceNode === syriusGeneralQANode ? (
                                      <SyriusGeneralQA image={block} />
                                    ) : project.slug === syrius.slug && block.sourceNode === syriusWorkflowNode ? (
                                      <SyriusWorkflow image={block} />
                                    ) : nciBoard ? (
                                      <NciBoard image={{ ...block, alt: formatDetailText(block.alt) }}
                                        hiRes={nciBoard.previewSrc} overlays={nciBoard.overlays} />
                                    ) : block.interactive && <InteractiveArtwork image={{ ...block, alt: formatDetailText(block.alt) }} />}
                                  </ProjectGalleryFigure>
                                )
                                if (project.slug === syrius.slug && block.sourceNode === '8469:492628') {
                                  return <ProjectMotionGuide key={slot} id="syrius-home" label="Syrius 首页" kind="replay" thumbnails={{ replay: block.src }}>{artwork}</ProjectMotionGuide>
                                }
                                if (project.slug === syrius.slug && block.sourceNode === '8469:489907') {
                                  return <ProjectMotionGuide key={slot} id="syrius-sidebar" label="Syrius 侧栏" kind="sidebar">{artwork}</ProjectMotionGuide>
                                }
                                if (project.slug === syrius.slug && block.sourceNode === syriusInputNarrativesNode) {
                                  return <SyriusInputNarrativesGuide key={slot} thumbnail={block.src}>{artwork}</SyriusInputNarrativesGuide>
                                }
                                if (project.slug === syrius.slug && block.sourceNode === syriusProfessionalQANode) {
                                  return <SyriusProfessionalQAGuide key={slot} thumbnail={block.src}>{artwork}</SyriusProfessionalQAGuide>
                                }
                                if (project.slug === syrius.slug && block.sourceNode === syriusGeneralQANode) {
                                  return <SyriusGeneralQAGuide key={slot} thumbnail={block.src}>{artwork}</SyriusGeneralQAGuide>
                                }
                                if (project.slug === syrius.slug && block.sourceNode === syriusWorkflowNode) {
                                  return <SyriusWorkflowGuide key={slot} thumbnail={block.src}>{artwork}</SyriusWorkflowGuide>
                                }
                                if (block.interactive === 'flexgalaxy-spatial-link') {
                                  return <ProjectMotionGuide
                                    key={slot} id="flexgalaxy-spatial-link" label="空间关联演示" kind="replay"
                                    thumbnails={{
                                      replay: flexGalaxyReplayThumb('15'),
                                    }}
                                  >{artwork}</ProjectMotionGuide>
                                }
                                if (block.interactive === 'flexgalaxy-site-context') {
                                  return <SiteContextInlineGuide key={slot}>{artwork}</SiteContextInlineGuide>
                                }
                                if (block.interactive === 'flexgalaxy-map-folders') {
                                  return (
                                    <div className="detail-story__guided-artwork" key={slot}>
                                      {artwork}
                                      <FlexGalaxyInteractionGuide
                                        variant="map-folders"
                                      />
                                    </div>
                                  )
                                }
                                return artwork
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
