import type { ProjectImage } from './types'
import { FLEXGALAXY_RETINA_BOARDS } from './flexgalaxy-media-manifest'

const widths = [960, 1440, 2560] as const
const base = 'project-details/flexgalaxy-ai/'
// Match the detail shell, its 248px desktop rail and its responsive gutters.
const shell = 'min(100vw, 1699px) - clamp(64px, 7.534vw, 128px)'
const compact = '(min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)'
const boardSizes = `(min-width: 1200px) calc(${shell} - 248px - clamp(32px, 2.825vw, 48px)), ${compact}`
const coverSizes = `(min-width: 1200px) calc(${shell}), ${compact}`

interface FlexGalaxyResponsiveSources {
  src?: string
  srcSet?: string
  sizes?: string
  previewSrc?: string
  initialPreviewSrc?: string
}

export function flexGalaxyResponsiveMedia(image: ProjectImage, cover = false): FlexGalaxyResponsiveSources {
  if (!image.src.includes('/' + base) || !image.sourceNode) return {}
  const key = image.sourceNode.replace(':', '-')
  if (!FLEXGALAXY_RETINA_BOARDS.has(key)) return {}

  const getSrc = (width: number) => `${import.meta.env.BASE_URL}${base}retina/${key}-${width}.webp`
  return {
    src: getSrc(1440),
    srcSet: widths.map(width => `${getSrc(width)} ${width}w`).join(', '),
    sizes: cover ? coverSizes : boardSizes,
    previewSrc: getSrc(3840),
    ...(key === '8072-394316' ? { initialPreviewSrc: getSrc(960) } : {}),
  }
}
