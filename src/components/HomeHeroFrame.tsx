import type { ReactNode } from 'react'
import { HeroTitle } from './HeroTitle'

function LocationMark() {
  return <span className="hero-location__mark" aria-hidden="true">
    <img src="/hero/globe-0.svg" alt="" />
    <img src="/hero/globe-1.svg" alt="" />
    <img src="/hero/globe-2.svg" alt="" />
    <img src="/hero/globe-3.svg" alt="" />
    <img src="/hero/globe-3.svg" alt="" />
  </span>
}

type HeroBand = 'hero-heading' | 'hero-profile'

const visibleBand = (band: HeroBand, content: ReactNode) => <div className={band}>{content}</div>

// One source for production HTML and the interactive first screen.
export function HomeHeroFrame({ staticPreview, wrap = visibleBand, children }: {
  staticPreview?: boolean
  wrap?: (band: HeroBand, content: ReactNode) => ReactNode
  children?: ReactNode
}) {
  const portraitSrcSet =
    '/hero/hero-portrait-1280.webp 1280w, /hero/hero-portrait-1920.webp 1920w, /hero/hero-portrait-2560.webp 2560w, /hero/hero-portrait-3840.webp 3840w'
  const portraitSizes = 'max(100vw, 195svh)'

  return (
    <header className="home-hero" id="hero" lang="zh-CN" data-home-first-paint={staticPreview || undefined}>
      <picture className="hero-portrait-picture" aria-hidden="true">
        <source srcSet={portraitSrcSet} sizes={portraitSizes} type="image/webp" />
        <img
          className="hero-portrait"
          src="/hero/hero-portrait-1920.webp"
          srcSet={portraitSrcSet}
          sizes={portraitSizes}
          width={1920}
          height={982}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      {wrap("hero-heading", <HeroTitle />)}
      {wrap("hero-profile", <>
        <div className="hero-location notranslate" translate="no">
          <LocationMark />
          <span>BEIJING, CHINA<span className="hero-location__separator">  /  </span>OPEN TO WORK</span>
        </div>
        <p>产品体验设计师，聚焦 SaaS、复杂业务系统与 AI Agent，通过业务理解、体验设计与 AI 协作，打造清晰、高效、可靠的数字产品。</p>
      </>)}
      {children}
    </header>
  )
}
