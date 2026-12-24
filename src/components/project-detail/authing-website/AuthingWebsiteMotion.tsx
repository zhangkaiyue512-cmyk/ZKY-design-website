import { ContentReveal } from '../../../motion/ContentReveal'
import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { missingNativeImageLazy, useNearArtwork } from '../useNearArtwork'
import { GalleryArtworkLoading } from '../GalleryArtworkLoading'
import { useInitialArtworkLayers, useProgressiveArtwork } from '../useProgressiveArtwork'
import { authingFrameworkFirstFrame } from '../galleryFirstFrames'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import type { ProjectImage } from '../../../data/project-details/types'
import { ProjectGalleryFigure, type GalleryImage } from '../ProjectImageGallery'

const clips: Record<string, { key: string; title: string; after: number; cutEnd?: number; sourceHeight: number }> = {
  'authing-website-board-03-framework': { key: 'framework', title: '信息架构', after: 0, cutEnd: 1080, sourceHeight: 1080 },
  'authing-website-board-05': { key: 'homepage', title: '官网首页展示', after: 4250, cutEnd: 10140, sourceHeight: 10140 },
  'authing-website-board-06': { key: 'mobile', title: '官网移动端展示', after: 0, cutEnd: 6444, sourceHeight: 6444 },
  'authing-website-board-08': { key: 'other', title: '官网其他一级页面', after: 0, cutEnd: 18590, sourceHeight: 18590 },
}
const media = `${import.meta.env.BASE_URL}project-details/authing-website/motion`
const stageRatio = () => 16 / 9
const artworkMedia = `${import.meta.env.BASE_URL}project-details/authing-website`
const homeTopBrowse = artworkMedia + '/05-top-browse.webp'
export const authingWebsiteResultBoard = 'authing-website-board-09'
export const authingWebsiteResultBrowse = artworkMedia + '/09-browse.webp'

export function authingWebsiteMotion(assetId?: string) {
  return assetId ? clips[assetId] : undefined
}

function Layer({ file, alt = '', eager = false, square }: { file: string; alt?: string; eager?: boolean; square?: number }) {
  return <img src={`${media}/${file}.webp`} alt={alt} width={square} height={square} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
}

function FrameworkMotion({ title, onStageResize, preview = false }: { title: string; onStageResize?: (ratio: number) => void; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const held = useRef(false)
  const layersRef = useRef<HTMLDivElement>(null)
  const layers = useInitialArtworkLayers(layersRef, '.authing-website-motion__framework-background img')
  const background = useProgressiveArtwork(`${media}/framework-background.webp`, preview ? `${media}/framework-background-1280.webp` : undefined, layers === 'ready')
  const awaitingPreview = preview && layers !== 'ready'
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const node = host.current
    if (!node || !onStageResize) return
    const report = () => {
      const rect = node.getBoundingClientRect()
      if (rect.width) onStageResize(rect.height / rect.width)
    }
    report()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(report)
    observer?.observe(node)
    return () => observer?.disconnect()
  }, [onStageResize])

  useEffect(() => {
    const node = host.current
    if (!node) return
    const scrollRoot = preview ? node.closest<HTMLElement>('[data-gallery-scroll]') : null
    const scrollTarget = scrollRoot ?? window
    let frame = 0
    let replay: Animation | undefined
    const place = (scale: number, center: number) => {
      node.style.setProperty('--framework-zoom', scale.toFixed(5))
      node.style.setProperty('--framework-center-y', center.toFixed(5) + '%')
    }
    const update = () => {
      frame = 0
      const bounds = node.getBoundingClientRect()
      const viewport = scrollRoot?.clientHeight ?? window.innerHeight
      const viewportTop = scrollRoot?.getBoundingClientRect().top ?? 0
      const chart = node.querySelector<HTMLElement>('.authing-website-motion__framework')
      if (!chart || !chart.offsetWidth || !node.clientWidth) return
      const chartSize = node.clientWidth * 1760 / 1920
      const padding = node.clientWidth * 32 / 1920
      const fit = Math.min(1, (Math.min(viewport, node.clientHeight) - 2 * padding) / chartSize)
      if (reduce || preview) {
        place(fit, 50)
        return
      }
      if (bounds.top - viewportTop >= viewport) {
        held.current = false
        place(1, 928 / 1080 * 100)
        return
      }
      if (bounds.bottom <= viewportTop) return
      const center = bounds.top - viewportTop + bounds.height / 2
      const traveled = Math.max(0, (viewport * .92 - center) / (viewport * .42))
      if (traveled >= 1) held.current = true
      const raw = held.current ? 1 : Math.min(1, traveled)
      const eased = raw * raw * (3 - 2 * raw)
      place(1 - (1 - fit) * eased, (928 / 1080 * 100) + (50 - 928 / 1080 * 100) * eased)
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    const restart = () => {
      held.current = false
      if (!preview) { update(); return }
      if (reduce) return
      const chart = node.querySelector<HTMLElement>('.authing-website-motion__framework')
      if (!chart?.animate) return
      replay?.cancel()
      update()
      replay = chart.animate([
        { top: (928 / 1080 * 100) + '%', transform: 'translate(-50%, -50%) scale(1)' },
        { top: '50%', transform: 'translate(-50%, -50%) scale(' + node.style.getPropertyValue('--framework-zoom') + ')' },
      ], { duration: 850, easing: 'cubic-bezier(.45, 0, .25, 1)' })
    }
    update()
    node.addEventListener('authing:framework-restart', restart)
    scrollTarget.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule)
    observer?.observe(node)
    if (scrollRoot) observer?.observe(scrollRoot)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      replay?.cancel()
      node.removeEventListener('authing:framework-restart', restart)
      scrollTarget.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer?.disconnect()
    }
  }, [reduce, preview])

  return (
    <div className="authing-website-motion" ref={host} data-authing-motion="framework" data-gallery-replacement={preview || undefined} data-gallery-open-live={!preview ? '' : undefined} role="group" aria-label={title}>
      {awaitingPreview && <GalleryArtworkLoading failed={background.failed} poster={authingFrameworkFirstFrame} />}
      <div ref={layersRef} data-artwork-ready={!awaitingPreview || undefined} style={{ visibility: awaitingPreview ? 'hidden' : undefined }}>
      <div className="authing-website-motion__framework-background" aria-hidden="true">
        <img src={background.src} alt="" loading={preview ? 'eager' : 'lazy'} decoding="async" draggable={false}
          onLoad={background.onLoad} onError={background.onError} />
      </div>
      <div className="authing-website-motion__framework">
        <Layer file="framework-chart" square={1760} eager alt="完整信息架构：Authing 官网七条主分支、子页面和外圈" />
      </div>
      <div className="authing-website-motion__framework-heading">
        <Layer file="framework-heading" eager={preview} alt="INFORMATION ARCHITECTURE / 信息架构" />
      </div>
      </div>
    </div>
  )
}

// Positions are Keynote’s 1920 × 1080 Magic Move poses, in scroll order.
const homePoses = [
  [[383.048, 46.639, 890], [1237.651, 78.496, 650], [1903.812, 88.62, 699.548]],
  [[323.048, 46.639, 890], [1034.202, 139.612, 601.64], [1404, 296.429, 509.643]],
  [[104.973, 46.639, 890], [872.826, 139.612, 601.64], [1403.955, 296.429, 509.643]],
  [[104.973, -1008.847, 890], [872.826, -523.338, 601.64], [1403.955, -187.699, 509.643]],
] as const
const homeStops = [0, .38, .62, 1] as const
const homeLayers = ['main', 'mid', 'light'] as const

function renderHomePose(node: HTMLDivElement, progress: number) {
  const p = Math.min(1, Math.max(0, progress))
  // Retire the Figma caption as soon as the artwork starts to spread.
  const captionOpacity = Math.max(0, 1 - p / .105)
  node.style.setProperty('--home-caption-opacity', String(captionOpacity))
  node.dataset.homeCaptionHidden = String(captionOpacity === 0)
  const i = p < homeStops[1] ? 0 : p < homeStops[2] ? 1 : 2
  const u = (p - homeStops[i]) / (homeStops[i + 1] - homeStops[i])
  homeLayers.forEach((layer, index) => {
    const a = homePoses[i][index]
    const b = homePoses[i + 1][index]
    const value = (j: 0 | 1 | 2) => a[j] + (b[j] - a[j]) * u
    node.style.setProperty(`--home-${layer}-x`, `${value(0) / 19.2}%`)
    node.style.setProperty(`--home-${layer}-y`, `${value(1) / 10.8}%`)
    node.style.setProperty(`--home-${layer}-w`, `${value(2) / 19.2}%`)
  })
}

// Y positions in the Figma 392px screen, matched against the reference clip.
const mobileStops = [[0, 0], [.12, 0], [.22, 394], [.30, 794], [.43, 794],
  [.54, 1014], [.70, 1120], [.81, 1341], [.89, 1770], [1, 1770]] as const
const clampMotion = (value: number) => Math.max(0, Math.min(1, value))

function renderMobilePose(node: HTMLDivElement, progress: number) {
  const caption = 1 - clampMotion((progress - .035) / .075)
  const phone = clampMotion((progress - .11) / .065)
  const p = clampMotion((progress - .175) / (.985 - .175))
  node.style.setProperty('--mobile-caption', String(caption))
  node.style.setProperty('--mobile-reveal', String(phone * phone * (3 - 2 * phone)))
  const end = mobileStops.findIndex(([stop]) => p <= stop)
  const next = Math.max(1, end === -1 ? mobileStops.length - 1 : end)
  const [a, y0] = mobileStops[next - 1]
  const [b, y1] = mobileStops[next]
  const amount = clampMotion((p - a) / (b - a))
  const y = y0 + (y1 - y0) * amount
  const sides = clampMotion((p - .875) / .105)
  const [intro, cards, logos] = [[.035, .23], [.09, .275], [.174, .355]].map(([start, finish]) =>
    Math.min(clampMotion((p - start) / .046), clampMotion((finish - p) / .06)))
  node.style.setProperty('--mobile-scroll-ratio', String(y / 3502.911865))
  node.style.setProperty('--mobile-sides', String(sides * sides * (3 - 2 * sides)))
  node.style.setProperty('--mobile-note-intro', String(intro))
  node.style.setProperty('--mobile-note-cards', String(cards))
  node.style.setProperty('--mobile-note-logos', String(logos))
  const mobileNote = p < .131 ? 'intro' : p < .212 ? 'cards' : 'logos'
  node.dataset.mobileNote = mobileNote
}

// Width and top of the first artboard, matched to Keynote’s reference frames.
const otherStops = [
  [0, 794, 456], [.045, 794, 456], [.09, 760, 400], [.15, 696, 280],
  [.205, 624, 144], [.265, 576, 64], [.35, 569, 48], [.415, 520, 48],
  [.51, 432, 48], [.565, 400, 48], [.645, 384, 48], [.735, 336, 48],
  [.79, 296, 48], [.855, 261.6, 48], [.91, 261.6, 40], [.94, 261.6, 0],
  [.97, 261.6, -88], [1, 261.6, -145],
] as const
const otherPages = [
  [1, 1590, 4868], [2, 1591, 5718], [4, 1591, 5405],
  [3, 1590, 5113], [6, 1591, 5980], [5, 1590, 7213],
] as const

function renderOtherPose(node: HTMLDivElement, progress: number) {
  const p = clampMotion(progress)
  const end = otherStops.findIndex(([stop]) => p <= stop)
  const [a, w0, y0] = otherStops[Math.max(0, end - 1)]
  const [b, w1, y1] = otherStops[Math.max(1, end)]
  const u = clampMotion((p - a) / (b - a))
  const w = w0 + (w1 - w0) * u
  const y = y0 + (y1 - y0) * u
  const pullback = clampMotion((794 - w) / (794 - 261.6))
  const slide = clampMotion((48 - y) / 193)
  const caption = 1 - clampMotion((p - .055) / .145)
  node.style.setProperty('--other-caption', String(caption))
  node.style.setProperty('--other-desktop-width', `${w / 19.2}%`)
  node.style.setProperty('--other-desktop-step', `${(w + 16 + 16 * (1 - pullback)) / 19.2}%`)
  node.style.setProperty('--other-desktop-top', `${y / 10.8}%`)
  const mobileWidth = 43 - 29 * pullback
  node.style.setProperty('--other-mobile-width', `${mobileWidth}%`)
  node.style.setProperty('--other-mobile-step', `${mobileWidth + 1.7}%`)
  const lead = clampMotion((456 - y) / 408)
  node.style.setProperty('--other-mobile-top', `${51 - 18 * lead - slide * 11}%`)
  node.style.setProperty('--other-narrow-top', `${63 - 30 * lead - slide * 11}%`)
}

function InlineMotion({ clip, preview = false }: { clip: NonNullable<ReturnType<typeof authingWebsiteMotion>>; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  useLegacyArtworkUnit(host, '--authing-motion-unit')
  const reduce = useReducedMotion()
  const [near, setNear] = useState(false)
  const [otherMedia, setOtherMedia] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    const el = host.current
    if (clip.key !== 'other' || !near || !el) return
    let active = true
    const images = [...el.querySelectorAll<HTMLImageElement>('.authing-website-motion__other-pages img')]
    async function decode(img: HTMLImageElement) {
      try {
        await img.decode()
      } catch {
        // If the selected retina file failed, retry the lighter source.
        if (!active || !img.dataset.small) throw new Error('Missing artwork')
        img.removeAttribute('srcset')
        img.src = img.dataset.small + '?retry=1'
        await img.decode()
      }
    }
    Promise.all(images.map(decode)).then(
      () => { if (active) setOtherMedia('ready') },
      () => { if (active) setOtherMedia('failed') },
    )
    return () => { active = false }
  }, [clip.key, near])

  useEffect(() => {
    const node = host.current
    if (!node || reduce) return
    if (!('IntersectionObserver' in window)) { setNear(true); return }
    const root = preview ? node.closest<HTMLElement>('[data-gallery-scroll]') : null
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { root, rootMargin: '180px 0px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduce, preview])

  useEffect(() => {
    const node = host.current
    if (!node) return
    if (reduce) { node.style.removeProperty('--motion-progress'); return }
    if (!near && !preview) return
    const scrollRoot = preview ? node.closest<HTMLElement>('[data-gallery-scroll]') : null
    const scrollTarget = scrollRoot ?? window
    const track = node.closest<HTMLElement>('[data-authing-motion-track]')
    const sticky = node.closest<HTMLElement>('[data-authing-sticky-scene]') ?? node
    const legacyViewportSizing = !CSS.supports('height', '1svh') || !CSS.supports('width', '1cqw')
    let frame = 0
    const update = () => {
      frame = 0
      const bounds = node.getBoundingClientRect()
      const viewport = scrollRoot?.clientHeight ?? window.innerHeight
      const origin = scrollRoot?.getBoundingClientRect().top ?? 0
      if (track) {
        if (scrollRoot) track.closest<HTMLElement>('[data-authing-motion-preview]')?.style.setProperty('--motion-pin-viewport', `${viewport}px`)
        if (legacyViewportSizing) {
          track.style.setProperty('--motion-pin-viewport', `${viewport}px`)
          track.style.setProperty('--pin-scene-height', `${node.offsetHeight}px`)
          track.style.setProperty('--mobile-bar-height', `${sticky.querySelector<HTMLElement>('.authing-website-motion__mobile-bar')?.offsetHeight ?? 0}px`)
        }
        const pinTop = Number.parseFloat(window.getComputedStyle(sticky).top) || 0
        const scale = scrollRoot ? scrollRoot.getBoundingClientRect().height / scrollRoot.offsetHeight || 1 : 1
        const trackTop = (track.getBoundingClientRect().top - origin) / scale
        const travel = Math.max(1, track.offsetHeight - sticky.offsetHeight)
        const traversed = Math.min(1, Math.max(0, (pinTop - trackTop) / travel))
        node.style.setProperty('--motion-progress', traversed.toFixed(4))
        if (clip.key === 'homepage') renderHomePose(node, traversed / .94)
        if (clip.key === 'mobile') renderMobilePose(node, traversed)
        if (clip.key === 'other' && otherMedia === 'ready') renderOtherPose(node, traversed / .97)
      } else {
        const traversed = Math.min(1, Math.max(0, (viewport - (bounds.top - origin)) / (viewport + bounds.height)))
        node.style.setProperty('--motion-progress', traversed.toFixed(4))
      }
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    update()
    scrollTarget.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule)
    observer?.observe(node)
    if (scrollRoot) observer?.observe(scrollRoot)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      scrollTarget.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer?.disconnect()
    }
  }, [clip.key, near, reduce, preview, otherMedia])

  return (
    <div className="authing-website-motion" ref={host} data-authing-motion={clip.key} data-gallery-replacement={preview && clip.key === 'other' || undefined}
      role="group" aria-label={clip.title} data-gallery-open-live={!preview ? '' : undefined}>
      {clip.key === 'homepage' && <div className="authing-website-motion__home" aria-hidden="true">
        <div className="authing-website-motion__home-backdrop"><Layer file="authing-home-clean-grain" /></div>
        <div className="authing-website-motion__home-caption"><Layer file="figma-home-caption" /></div>
        {[...homeLayers].reverse().map(layer => (
          <div className="authing-website-motion__home-layer" data-home-layer={layer} key={layer}>
            <picture>
              <source media="(max-width: 575px)" srcSet={`${media}/keynote-home-${layer}-small.webp`} />
              <Layer file={`keynote-home-${layer}`} />
            </picture>
          </div>
        ))}
      </div>}
      {clip.key === 'mobile' && <div className="authing-website-motion__mobile">
        <div className="authing-website-motion__mobile-grain" aria-hidden="true"><Layer file="authing-mobile-grain" eager={near} /></div>
        <div className="authing-website-motion__mobile-caption">
          <div className="authing-website-motion__mobile-kicker"><span lang="en">MOBILE EXPERIENCE</span><span lang="en">Website Design V3.0</span></div>
          <h3>移动端</h3>
          <p>此次改版，也考虑到了用户在移动端的操作体验。<br />
          通过对 banner 图、顶部导航、卡片式锚点、手指操作等方面的更新与探索，使其交互体验更符合移动端的交互方式，保障与 PC 端体验一致性。<br />
          同时，通过调整排版与布局方式、调节字体、字号、精简信息、划分视觉层级等方式，确保移动端的易读性及易操作性，力求为用户带来更加舒适、便捷的体验。</p>
        </div>
        <div className="authing-website-motion__mobile-sides" aria-hidden="true">
          {(['leftglow', 'rightglow', 'left', 'right'] as const).map(layer => (
            <div className="authing-website-motion__mobile-side" data-phone-part={layer} key={layer}>
              <Layer file={`figma-authing-mobile-${layer}`} eager={near} />
            </div>
          ))}
        </div>
        <div className="authing-website-motion__phone" aria-hidden="true">
          <div className="authing-website-motion__phone-screen">
            <div className="authing-website-motion__phone-window"><Layer file="figma-authing-mobile-content" eager={near} /></div>
          </div>
          <div className="authing-website-motion__phone-nav"><Layer file="figma-authing-mobile-nav" eager={near} /></div>
          <div className="authing-website-motion__phone-status"><Layer file="figma-authing-mobile-status" eager={near} /></div>
          <div className="authing-website-motion__phone-shell"><Layer file="figma-authing-mobile-shell" eager={near} /></div>
        </div>
        {(['intro', 'cards', 'logos'] as const).map(note => (
          <div className="authing-website-motion__mobile-note" data-mobile-note-part={note} key={note} aria-hidden="true">
            <Layer file={`figma-authing-mobile-${note}`} eager={near} />
          </div>
        ))}
      </div>}
      {clip.key === 'other' && <div className="authing-website-motion__other" data-other-media={otherMedia}>
        <div className="authing-website-motion__other-grain" aria-hidden="true">
          <div className="authing-website-motion__other-grain-tile">
            <img src={`${media}/figma-authing-other-background.png`} alt="" loading={near ? 'eager' : 'lazy'} decoding="async" draggable={false} />
            <img src={`${media}/figma-authing-other-background-overlay.png`} alt="" loading={near ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          </div>
        </div>
        <div className="authing-website-motion__other-caption">
          <div className="authing-website-motion__mobile-kicker"><span lang="en">OTHER PRIMARY PAGES</span><span lang="en">Website Design V3.0</span></div>
          <h3>其他一级页面</h3>
          <p>基于首页的视觉与信息架构，延展产品、解决方案、成功案例及开发者等一级页面。<br />
          按不同场景任务组织内容，并复用 Banner、图标、卡片、按钮等组件，保持全站视觉与交互一致。</p>
        </div>
        {otherMedia === 'failed' && <img className="authing-website-motion__other-fallback"
          src={`${media}/../08.webp`} alt="其他一级页面展板" />}
        <div className="authing-website-motion__other-pages" aria-hidden="true">
          {otherPages.map(([id, width, height], index) => {
            const src = `${media}/keynote-other-${id}`
            return <img key={src} src={`${src}-small.webp`} data-small={`${src}-small.webp`} srcSet={`${src}-small.webp 840w, ${src}.webp ${width}w`}
              sizes="(max-width: 575px) 45vw, (max-width: 1200px) 43vw, min(42vw, 690px)"
              alt="" width={width} height={height} draggable={false} loading={near ? 'eager' : 'lazy'} decoding="async"
              style={{ left: `calc(var(--other-left) + ${index} * var(--other-step))` }} />
          })}
        </div>
      </div>}

    </div>
  )
}

function MotionBar({ pageNumber }: { pageNumber: string }) {
  const reduce = useReducedMotion()
  return <div className="authing-website-motion__mobile-bar" onClick={event => event.stopPropagation()}>
    <span className="project-gallery__number" aria-hidden="true">{pageNumber}</span>
    {!reduce && <span className="authing-website-motion__mobile-scroll-hint">滚动查看</span>}
  </div>
}

function PinnedMotionTrack({ clip, onStageResize, chrome, preview = false }: {
  clip: NonNullable<ReturnType<typeof authingWebsiteMotion>>
  onStageResize?: (ratio: number) => void
  preview?: boolean
  chrome?: { pageNumber: string; zoom: ReactNode }
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node || !onStageResize) return
    const measure = () => {
      const rect = node.getBoundingClientRect()
      if (rect.width) onStageResize(rect.height / rect.width)
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(node)
    return () => observer?.disconnect()
  }, [onStageResize])
  return <div className="authing-website-motion__pin-track" data-authing-motion-track={clip.key}
    data-authing-home-track={clip.key === 'homepage' ? '' : undefined} data-gallery-replacement={preview || undefined} ref={ref}>
    {chrome ? (
      <div className="authing-website-motion__sticky-scene" data-authing-sticky-scene>
        <MotionBar pageNumber={chrome.pageNumber} />
        <div className="authing-website-motion__mobile-artwork">
          <InlineMotion clip={clip} />
          {chrome.zoom}
        </div>
      </div>
    )  : <InlineMotion clip={clip} preview={preview} />}
  </div>
}

export function AuthingWebsiteMotionBoard({ image, slot, clip }: {
  image: ProjectImage
  slot: string
  clip: NonNullable<ReturnType<typeof authingWebsiteMotion>>
}) {
  const reduce = useReducedMotion()
  const split = clip.after / clip.sourceHeight
  const cutEnd = (clip.cutEnd ?? clip.after) / clip.sourceHeight
  const originalHeight = image.height / image.width
  const [frameworkHeight, setFrameworkHeight] = useState(9 / 16)
  const [pinHeight, setPinHeight] = useState(9 / 16)
  const pinned = clip.key === 'homepage' || clip.key === 'mobile' || clip.key === 'other'
  const pinnedChrome = clip.key === 'mobile' || clip.key === 'other'
  const stageHeight = clip.key === 'framework' ? frameworkHeight : pinned ? pinHeight : 1 / stageRatio()
  const displayHeight = originalHeight * (1 - cutEnd + split) + stageHeight
  if (pinnedChrome && reduce) {
    return <ProjectGalleryFigure imageId={slot} frameClassName="detail-story__artwork" />
  }
  return (
    <ProjectGalleryFigure imageId={slot}
      frameClassName={`detail-story__artwork authing-website-motion-frame authing-website-motion-frame--${clip.key}`}
      inlineInsert={{ at: split, end: cutEnd, height: stageHeight / displayHeight }}
      renderArtwork={chrome => (
        <>
          {!pinnedChrome && <MotionBar pageNumber={chrome.pageNumber} />}
          {!pinnedChrome && chrome.zoom}
          {split > 0 && (clip.key === 'homepage'
            ? <ProgressiveAuthingSlice image={image} to={split} small={homeTopBrowse} quality={artworkMedia + '/05-top-compact.webp'} />
            : <ArtworkSlice image={image} from={0} to={split} />)}
          {clip.key === 'framework' ? <FrameworkMotion title={clip.title} onStageResize={setFrameworkHeight} />
            : pinned ? <PinnedMotionTrack clip={clip} onStageResize={setPinHeight} chrome={pinnedChrome ? chrome : undefined} />
            : <InlineMotion clip={clip} />}
          {cutEnd < 1 && <ArtworkSlice image={image} from={cutEnd} to={1} />}
        </>
      )}
    />
  )
}

/** Progressive source only for these two static areas. Their existing layout
 * ratio, clipping and animation track remain independent of image arrival. */
function ProgressiveAuthingSlice({ image, to, small, quality, reveal = false }: {
  image: Pick<GalleryImage, 'height' | 'width' | 'src' | 'alt'>
  to: number
  small: string
  quality: string
  reveal?: boolean
}) {
  const host = useRef<HTMLDivElement>(null)
  const near = useNearArtwork(host, true)
  const [visible, setVisible] = useState(false)
  const [painted, setPainted] = useState(false)
  useEffect(() => {
    const node = host.current
    if (!node || !near) return
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { root: node.closest<HTMLElement>('[data-gallery-scroll]') })
    observer.observe(node)
    return () => observer.disconnect()
  }, [near])
  const media = useProgressiveArtwork(quality, small, visible && painted)
  const target = media.failed ? image.src : media.src
  const paintFrame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(paintFrame.current), [])
  const img = {
    className: 'project-gallery__image',
    src: near ? target : undefined,
    width: image.width,
    height: image.height,
    alt: image.alt,
    loading: 'eager' as const,
    decoding: 'async' as const,
    onLoad: () => {
      media.onLoad()
      if (target !== small) return
      cancelAnimationFrame(paintFrame.current)
      paintFrame.current = requestAnimationFrame(() => {
        paintFrame.current = requestAnimationFrame(() => setPainted(true))
      })
    },
    onError: media.onError,
  }
  return (
    <div ref={host} className="authing-website-motion__slice" style={{ aspectRatio: `1 / ${image.height / image.width * to}` }}>
      {reveal ? <ContentReveal as="img" distance={0} {...img} /> : <img {...img} />}
    </div>
  )
}

export function AuthingWebsiteResultArtwork({ image }: { image: ProjectImage }) {
  return <ProgressiveAuthingSlice image={image} to={1} small={authingWebsiteResultBrowse} quality={image.src} reveal />
}

function ArtworkSlice({ image, from, to }: { image: Pick<GalleryImage, 'height' | 'width' | 'src' | 'srcSet' | 'sizes' | 'alt'>; from: number; to: number }) {
  const host = useRef<HTMLDivElement>(null)
  const ready = useNearArtwork(host, missingNativeImageLazy())
  return (
    <div ref={host} className="authing-website-motion__slice" style={{ aspectRatio: `1 / ${image.height / image.width * (to - from)}` }}>
      <img className="project-gallery__image" src={ready ? image.src : undefined} srcSet={ready ? image.srcSet : undefined} sizes={image.sizes}
        width={image.width} height={image.height} alt={from === 0 ? image.alt : ''}
        loading="lazy" decoding="async" style={{ transform: `translateY(-${from * 100}%)` }} />
    </div>
  )
}

export function AuthingWebsiteLivePreview({ image, zoom }: { image: GalleryImage; zoom: number }) {
  const reduce = useReducedMotion()
  const clip = authingWebsiteMotion(image.assetId)
  const artwork = useRef<HTMLDivElement>(null)
  const original = { ...image, src: image.previewSrc ?? image.src, srcSet: undefined }
  if (!clip || reduce) return <div data-gallery-artwork className="authing-website-motion-preview" style={{ width: `${zoom}%` }}>
    <ArtworkSlice image={original} from={0} to={1} />
  </div>
  const split = clip.after / clip.sourceHeight
  const end = (clip.cutEnd ?? clip.after) / clip.sourceHeight
  return (
    <>
    <div ref={artwork} className="authing-website-motion-frame authing-website-motion-preview" data-gallery-artwork
      data-authing-motion-preview={clip.key} data-insert-start={split} data-insert-end={end} style={{ width: `${zoom}%` }}>
      {split > 0 && (clip.key === 'homepage'
        ? <ProgressiveAuthingSlice image={original} to={split} small={homeTopBrowse} quality={artworkMedia + '/05-top-hd.webp'} />
        : <ArtworkSlice image={original} from={0} to={split} />)}
      {clip.key === 'framework' ? <FrameworkMotion title={clip.title} preview />
        : clip.key === 'homepage' || clip.key === 'mobile' || clip.key === 'other' ? <PinnedMotionTrack clip={clip} preview />
        : <InlineMotion clip={clip} preview />}
      {end < 1 && <ArtworkSlice image={original} from={end} to={1} />}
    </div>
    <ProjectInteractionGuide id={`authing-preview-${clip.key}`} label={clip.title} actions={[{
      key: clip.key === 'framework' ? 'replay' : 'scroll',
      title: clip.key === 'framework' ? '重播缩放' : '从头滚动查看',
      description: clip.key === 'framework' ? '从原尺寸缩到全图' : '返回演示起点',
      run: () => {
        const viewport = artwork.current?.closest('[data-gallery-scroll]')
        const track = artwork.current?.querySelector('[data-authing-motion-track], [data-authing-motion]')
        if (clip.key === 'framework') { track?.dispatchEvent(new Event('authing:framework-restart')); return }
        if (!viewport || !track) return
        viewport.scrollTo({ top: Math.max(0, viewport.scrollTop + track.getBoundingClientRect().top - viewport.getBoundingClientRect().top), behavior: 'instant' })
      },
    }]} />
    </>
  )
}
