import { DesignPractice } from '../components/DesignPractice'
import { CapabilitiesSection } from '../components/CapabilitiesSection'
import { MoreWorksSection } from '../components/MoreWorksSection'
import { HomeHero } from '../components/HomeHero'
import '../styles/home.css'

export function Home({ alreadyPainted = false }: { alreadyPainted?: boolean }) {
  return (
    <>
      <HomeHero alreadyPainted={alreadyPainted} />
      <DesignPractice />
      <CapabilitiesSection />
      <MoreWorksSection />
    </>
  )
}
