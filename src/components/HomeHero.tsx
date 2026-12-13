import { lazy, Suspense } from 'react'
import { HeroTitle } from './HeroTitle'
import { Reveal } from '../motion/Reveal'
import '../styles/home-hero.css'

const Lanyard = lazy(() => import('./Lanyard'))

function LocationMark() {
  return <span className="hero-location__mark" aria-hidden="true">
    <img src="/hero/globe-0.svg" alt="" />
    <img src="/hero/globe-1.svg" alt="" />
    <img src="/hero/globe-2.svg" alt="" />
    <img src="/hero/globe-3.svg" alt="" />
    <img src="/hero/globe-3.svg" alt="" />
  </span>
}

export function HomeHero() {
  const portraitSrcSet =
    '/hero/hero-portrait-1280.webp 1280w, /hero/hero-portrait-1920.webp 1920w, /hero/hero-portrait-2560.webp 2560w, /hero/hero-portrait-3840.webp 3840w'
  const portraitSizes = '(max-width: 809px) 1418px, 100vw'

  return (
    <header className="home-hero" id="hero" lang="zh-CN">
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
      <Reveal immediate delay={.09} distance={32} className="hero-heading"><HeroTitle /></Reveal>
      <Reveal immediate delay={.19} distance={19} className="hero-profile">
        <div className="hero-location notranslate" translate="no">
          <LocationMark />
          <span>BEIJING, CHINA<span className="hero-location__separator">  /  </span>OPEN TO WORK</span>
        </div>
        <p>产品体验设计师，聚焦 SaaS、复杂业务系统与 AI Agent，通过业务理解、体验设计与 AI 协作，打造清晰、高效、可靠的数字产品。</p>
      </Reveal>
      <Suspense fallback={null}><Lanyard /></Suspense>
    </header>
  )
}
