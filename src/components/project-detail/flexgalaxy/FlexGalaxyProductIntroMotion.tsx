import { useEffect, useId, useRef, useState } from 'react'
import type { ProjectImage } from '../../../data/project-details/types'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import './product-intro-motion.css'

export const productIntroMotionNode = '8115:424942'
const folder = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/product-intro-motion/`
let artwork: Promise<string> | undefined

function loadArtwork() {
  artwork ??= fetch(folder + 'artwork.svg').then(response => {
    if (!response.ok) throw new Error('Product introduction artwork unavailable')
    return response.text()
  }).catch(error => { artwork = undefined; throw error })
  return artwork
}

export function FlexGalaxyProductIntroMotion({ image, slot }: { image: ProjectImage | GalleryImage; slot?: string }) {
  const galleryImage = image as GalleryImage
  const stage = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(!slot)
  const [failed, setFailed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [svg, setSvg] = useState('')
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [run, setRun] = useState(0)
  const uid = 'fg02-' + useId().replace(/[^a-z0-9-]/gi, '') + '-'
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (near || !stage.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setNear(true)
    }, { rootMargin: '520px 0px' })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [near])
  useEffect(() => {
    if (visible || !stage.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setVisible(true)
    }, { threshold: 0.4 })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [visible])
  useEffect(() => {
    if ((!near && !visible) || reduced || svg) return
    let active = true
    void loadArtwork().then(source => { if (active) setSvg(source.replaceAll('FG02UNIQUE-', uid)) }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [near, visible, reduced, run, svg, uid])

  const board = <div className="fg02" data-running={visible} ref={stage} role="img" aria-label={image.alt}>
    {svg && !reduced ? <div className="fg02__drawing" key={run} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
      : (reduced || failed) ? <img className="fg02__poster" src={image.src} srcSet={galleryImage.srcSet} sizes={galleryImage.sizes}
        alt="" width={1920} height={1080} decoding="async" loading="lazy" /> : null}
  </div>
  return <div className={slot ? 'detail-story__guided-artwork' : 'fg-gallery-demo'}>
    {slot ? <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork">{board}</ProjectGalleryFigure>
      : <div className="fg-gallery-demo__artwork">{board}</div>}
    <ProjectInteractionGuide id="fg-product-intro" label="产品介绍动效" actions={[{
      key: 'replay', title: '重新预览', src: folder + 'replay.webp', crop: 'cover',
      description: '重看能力汇入',
      run: () => {
        if (slot) stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
        setVisible(true)
        setRun(value => value + 1)
      },
    }]} />
  </div>
}
