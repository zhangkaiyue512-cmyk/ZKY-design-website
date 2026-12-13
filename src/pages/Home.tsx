import { DesignPractice } from '../components/DesignPractice'
import { CapabilitiesSection } from '../components/CapabilitiesSection'
import { MoreWorksSection } from '../components/MoreWorksSection'
import { HomeHero } from '../components/HomeHero'
import '../styles/home.css'

export function Home() {
  return (
    <>
      <HomeHero />
      <DesignPractice />
      <CapabilitiesSection />
      <MoreWorksSection />
    </>
  )
}
