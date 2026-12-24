import { lazy, Suspense, type ReactNode } from 'react'
import { HomeHeroFrame } from './HomeHeroFrame'
import { Reveal } from '../motion/Reveal'
import '../styles/home-hero.css'

const Lanyard = lazy(() => import('./Lanyard'))

export function HomeHero({ alreadyPainted = false }: { alreadyPainted?: boolean }) {
  const reveal = (band: 'hero-heading' | 'hero-profile', content: ReactNode) => (
    <Reveal immediate delay={band === 'hero-heading' ? .09 : .19}
      distance={band === 'hero-heading' ? 32 : 19} className={band}>{content}</Reveal>
  )
  return <HomeHeroFrame wrap={alreadyPainted ? undefined : reveal}>
    <Suspense fallback={null}><Lanyard /></Suspense>
  </HomeHeroFrame>
}
