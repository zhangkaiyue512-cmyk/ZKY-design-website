import { useSyncExternalStore } from 'react'
import { flexGalaxyIntro } from '../../data/project-details/flexgalaxy-intro'

const retina = 'project-details/flexgalaxy-ai/retina/8072-421765'
export const flexEarlyCover = (base: string) => ({
  mobile: base + retina + '-960.webp',
  compact: base + retina + '-1440.webp',
  wide: base + retina + '-2560.webp',
})
export const flexMobileCoverMedia = '(max-width: 767px)'
export const flexCompactCoverMedia = '(min-width: 768px) and (max-width: 1199.98px)'
const wideMedia = '(min-width: 1200px)'

function viewportTier() {
  return matchMedia(flexMobileCoverMedia).matches ? 'mobile'
    : matchMedia(wideMedia).matches && window.devicePixelRatio > 1 ? 'wide' : 'compact'
}
function observeViewport(change: () => void) {
  const media = [matchMedia(flexMobileCoverMedia), matchMedia(wideMedia)]
  media.forEach(q => q.addEventListener('change', change))
  window.addEventListener('resize', change, { passive: true })
  return () => {
    media.forEach(q => q.removeEventListener('change', change))
    window.removeEventListener('resize', change)
  }
}
const skipObserve = () => () => {}
const compactTier = () => 'compact' as const

export function FlexCoverPicture({ base = import.meta.env.BASE_URL, staticPicture = false }: { base?: string; staticPicture?: boolean }) {
  const covers = flexEarlyCover(base)
  const { mobile, compact, wide } = covers
  const tier = useSyncExternalStore(staticPicture ? skipObserve : observeViewport, staticPicture ? compactTier : viewportTier, compactTier)
  const cover = flexGalaxyIntro.cover
  return (
    <picture className="flex-detail-cover-picture">
      {staticPicture && <source media={flexMobileCoverMedia} srcSet={mobile} />}
      {staticPicture && <source media={wideMedia} srcSet={compact + ' 1x, ' + wide + ' 2x'} />}
      <img className="project-gallery__image" src={staticPicture ? compact : covers[tier]} alt={cover.alt}
        width={cover.width} height={cover.height} fetchPriority="high" loading="eager" decoding="async" />
    </picture>
  )
}
