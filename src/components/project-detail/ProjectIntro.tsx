import { useLayoutEffect, useRef, useState } from 'react'
import type { ProjectDetail } from '../../data/project-details/types'
import { ContentReveal } from '../../motion/ContentReveal'
import { BrandCrosshair } from '../ui/BrandCrosshair'
import { PortfolioReturn } from './PortfolioReturn'
import { formatDetailText } from './detailText'
import '../../styles/project-detail.css'

type ProjectIntroData = Pick<ProjectDetail, 'slug' | 'title' | 'subtitle' | 'category' | 'introduction' | 'attributes'>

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

export function ProjectIntro({ project, alreadyVisible = false }: { project: ProjectIntroData; alreadyVisible?: boolean }) {
  const title = formatDetailText(project.title)
  const mixedTitle = title.match(/^([A-Za-z][A-Za-z0-9. -]*?)\s+(\p{Script=Han}.*)$/u)
  const titleLang = /\p{Script=Han}/u.test(title) ? 'zh-CN' : 'en'
  const subtitle = formatDetailText(project.subtitle)
  const { ref: titleRef, fontSize: titleSize } = useResponsiveProjectTitle(title)
  const subtitleRef = useFittedText<HTMLParagraphElement>(subtitle)

  return (
    <header className="detail-intro">
      <PortfolioReturn className="detail-intro__back ui-button-trigger" />
      <ContentReveal as="p" disabled={alreadyVisible} className="detail-intro__category" distance={0}>{formatDetailText(project.category)}</ContentReveal>
      <div className="detail-intro__layout">
        <ContentReveal
          as="h1" disabled={alreadyVisible}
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
          <ContentReveal as="p" disabled={alreadyVisible} ref={subtitleRef} className="detail-intro__subtitle" delayMs={45}>{subtitle}</ContentReveal>
          <ContentReveal as="p" disabled={alreadyVisible} className="detail-intro__description" distance={0} delayMs={90}>{formatDetailText(project.introduction)}</ContentReveal>
        </div>
      </div>
      <ContentReveal as="dl" disabled={alreadyVisible} className="detail-intro__attributes" distance={0}>
        {project.attributes.map(({ label, value }) => (
          <div key={label}><dt>{formatDetailText(label)}</dt><dd>{formatDetailText(value)}</dd></div>
        ))}
      </ContentReveal>
    </header>
  )
}
