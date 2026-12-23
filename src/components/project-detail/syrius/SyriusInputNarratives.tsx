import { createContext, useCallback, useContext, useEffect, useId, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import type { GalleryImage } from '../ProjectImageGallery'
import { ProjectInteractionGuide } from '../ProjectInteractionGuide'
import { EmptySend } from './SyriusEmptySend'
import './input-narratives.css'

type Board = Pick<GalleryImage, 'src' | 'alt' | 'width' | 'height'>
export const syriusInputNarrativesNode = '8587:400946'
const media = `${import.meta.env.BASE_URL}project-details/syrius-ai/input-narratives/`
// Replace only the two illustration rectangles, including the room that the
// original opened dropdowns occupy. All coordinates use the 1920×1080 design.
const clips = [
  { key: 'keyword', title: '业务关键词联想', y: 386, height: 220,
    summary: '输入「帮我配置大促」，从联想菜单选择「大促高峰出库」，补全为「帮我配置大促高峰出库」。' },
  { key: 'prompt', title: '差异化 Prompt 与业务对象引用', y: 730, height: 312,
    summary: '第一个模板选定后标记为已选且不可重复选择。最终显示：帮我对比「日常运营－边拣边分－V1.0」与「大促应急－边拣边分－V2.0」，重点比较「扫码校验规则」。不发送。' },
] as const

// First nonempty frame in each recording (30 fps); the rasterized
// gradient button is only correct once those characters are visible.
const sendPreview = [
  { firstText: 0.30, style: { left: '90.89947%', top: '38.63636%', width: '3.86243%', height: '11.06061%' } },
  { firstText: 19 / 30, style: { left: '90.89947%', top: '52.24359%', width: '3.86243%', height: '7.79915%' } },
] as const

// The video is pre-rendered. Match the old glyph tiles before compositing the
// new ones, so open suggestion menus keep their original foreground pixels.
const toolbarTile = 35
const toolbarX = [115, 208, 312, 555] as const
const toolbarY = [274, 509] as const
function createToolbarPatch(index: number) {
  const sample = document.createElement('canvas')
  sample.width = toolbarX.length * toolbarTile
  sample.height = toolbarTile
  const sampleContext = sample.getContext('2d', { willReadFrequently: true })
  const atlas = new Image()
  let reference: Uint8ClampedArray | undefined
  let cancelled = false
  atlas.onload = () => {
    if (cancelled || !sampleContext) return
    sampleContext.drawImage(atlas, 0, 0)
    reference = sampleContext.getImageData(0, 0, sample.width, sample.height).data
  }
  atlas.src = media + clips[index].key + '-toolbar-patch.png'
  return {
    draw(video: HTMLVideoElement, ctx: CanvasRenderingContext2D, width: number, height: number) {
      if (!reference || !sampleContext || video.videoWidth !== 1890 || video.videoHeight !== clips[index].height * 3) return
      const y = toolbarY[index]
      const sx = width / video.videoWidth, sy = height / video.videoHeight
      toolbarX.forEach((x, i) => sampleContext.drawImage(video, x, y, toolbarTile, toolbarTile, i * toolbarTile, 0, toolbarTile, toolbarTile))
      const current = sampleContext.getImageData(0, 0, sample.width, sample.height).data
      toolbarX.forEach((x, i) => {
        let error = 0
        for (let row = 0; row < toolbarTile; row++) {
          for (let col = 0; col < toolbarTile; col++) {
            const offset = (row * sample.width + i * toolbarTile + col) * 4
            error += Math.abs(current[offset] - reference![offset])
          }
        }
        if (error / (toolbarTile * toolbarTile) <= 4) {
          ctx.drawImage(atlas, i * toolbarTile, toolbarTile, toolbarTile, toolbarTile, x * sx, y * sy, toolbarTile * sx, toolbarTile * sy)
        }
      })
    },
    dispose() { cancelled = true; atlas.onload = null },
  }
}

const trail = Array.from({ length: 24 }, (_, i) => {
  const t = i / 23
  return { '--p8-trail-offset': -i * .66, stroke: `color-mix(in srgb, #AE48FF ${(1 - t) * 100}%, #53D1FF)`,
    opacity: Math.min(1, i / 7, (23 - i) / 4) } as CSSProperties
})

function KeywordInputGlow() {
  const maskId = useId()
  return (
    <svg className="syrius-input-narrative__glow" viewBox="0 0 630 220" aria-hidden="true">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="630" height="220">
          <rect width="630" height="220" fill="white" />
          <rect className="syrius-input-narrative__glow-cutout" x="67" y="52" width="164" height="155" rx="5" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        {['halo', 'ribbon'].map(kind => (
          <g key={kind} className={`syrius-input-narrative__glow-${kind}`}>
            {trail.map((style, i) => <rect key={i} x="16.8" y="21.8" width="595.4" height="100.2" rx="17.5"
              pathLength="100" style={style} />)}
          </g>
        ))}
      </g>
    </svg>
  )
}

type InputSelection = 0 | 1
const ReplayContext = createContext<RefObject<((choice: InputSelection) => void) | null> | null>(null)

export function SyriusInputNarrativesGuide({ children }: { children: ReactNode; thumbnail?: string }) {
  const replay = useRef<((choice: InputSelection) => void) | null>(null)
  const controls = [
    { key: 'keyword', title: '关键词联想', description: '输入大促关键词', src: media + 'keyword-guide.webp', crop: 'cover' as const, run: () => replay.current?.(0) },
    { key: 'prompt', title: '模板对比', description: '对比业务模板', src: media + 'prompt-guide.webp', crop: 'cover' as const, run: () => replay.current?.(1) },
  ]
  return <div className="detail-story__guided-artwork">
    <ReplayContext.Provider value={replay}>{children}</ReplayContext.Provider>
    <ProjectInteractionGuide id="syrius-input-narratives" label="差异化输入交互提示" actions={controls} />
  </div>
}

export function SyriusInputNarratives({ image, preview = false }: { image: Board; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const replay = useContext(ReplayContext)
  const videos = useRef<Array<HTMLVideoElement | null>>([])
  const surfaces = useRef<Array<HTMLCanvasElement | null>>([])
  const visibility = useRef([false, false])
  const engaged = useRef([false, false])
  const firstFinished = useRef(false)
  const manualSelection = useRef(false)
  const attempt = useRef<() => void>(() => {})

  const play = useCallback((index: number, restart = false) => {
    const video = videos.current[index]
    if (!video || video.error || (!restart && (engaged.current[index] || video.ended))) return
    if (restart) {
      manualSelection.current = true
      video.currentTime = 0
      if (video.parentElement) video.parentElement.dataset.sendEmpty = "true"
    }
    engaged.current[index] = true
    video.muted = true
    void video.play().catch(() => {
      if (video.paused && !video.ended) engaged.current[index] = false
    })
  }, [])

  useEffect(() => {
    if (!replay) return
    const handler = (choice: InputSelection) => {
      manualSelection.current = true
      firstFinished.current = false
      engaged.current = [false, false]
      for (const video of videos.current) {
        if (!video) continue
        video.pause()
        video.currentTime = 0
        if (video.parentElement) video.parentElement.dataset.sendEmpty = "true"
      }
      play(choice, true)
    }
    replay.current = handler
    return () => { if (replay.current === handler) replay.current = null }
  }, [play, replay])

  useEffect(() => {
    const node = host.current
    if (!node) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (preference.matches || document.hidden || manualSelection.current) return
      if (visibility.current[0]) play(0)
      if (firstFinished.current && visibility.current[1]) play(1)
    }
    attempt.current = sync
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const clip = entry.target as HTMLElement
        const index = Number(clip.dataset.narrativeIndex)
        visibility.current[index] = entry.isIntersecting && entry.intersectionRatio >= 0.5
        clip.dataset.visible = String(visibility.current[index])
      }
      sync()
    }, { threshold: 0.5 })
    node.querySelectorAll('[data-narrative-index]').forEach(clip => observer.observe(clip))
    document.addEventListener('visibilitychange', sync)
    preference.addEventListener('change', sync)
    const cleanupSurfaces = videos.current.map((video, index) => {
      const canvas = surfaces.current[index]
      const ctx = canvas?.getContext('2d', { alpha: false })
      if (!video || !canvas) return
      const updateFrameUI = () => {
        const t = video.currentTime
        if (video.parentElement) video.parentElement.dataset.sendEmpty = String(t < sendPreview[index].firstText)
        if (index !== 0) return
        const ease = (value: number) => {
          const k = Math.min(1, Math.max(0, value))
          return k * k * (3 - 2 * k)
        }
        // Match the dropdown's fade in the MP4 so light never runs over the menu.
        const alpha = Math.min(ease((t - 1.4) / .16), 1 - ease((t - 2.52) / .16))
        video.parentElement?.style.setProperty('--p8-glow-menu-coverage', String(alpha))
      }
      if (!ctx || !video.requestVideoFrameCallback) {
        video.addEventListener('timeupdate', updateFrameUI)
        return () => video.removeEventListener('timeupdate', updateFrameUI)
      }
      // Downsample decoded frames at the display's pixel density. This avoids
      // unreadable small Chinese glyphs in browsers that undersample video textures.
      const toolbar = createToolbarPatch(index)
      const draw = () => {
        updateFrameUI()
        if (video.readyState < 2 || !video.videoWidth) return
        const scale = Math.min(3, window.devicePixelRatio || 1)
        const width = Math.min(video.videoWidth, Math.round(canvas.clientWidth * scale))
        const height = Math.min(video.videoHeight, Math.round(canvas.clientHeight * scale))
        if (!width || !height) return
        if (canvas.width !== width) canvas.width = width
        if (canvas.height !== height) canvas.height = height
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(video, 0, 0, width, height)
        toolbar.draw(video, ctx, width, height)
        canvas.dataset.ready = 'true'
      }
      let ticket = 0
      const next = () => {
        draw()
        ticket = video.requestVideoFrameCallback(next)
      }
      const resize = new ResizeObserver(draw)
      resize.observe(canvas)
      ticket = video.requestVideoFrameCallback(next)
      video.addEventListener('seeked', draw)
      video.addEventListener('ended', draw)
      return () => {
        toolbar.dispose()
        video.cancelVideoFrameCallback(ticket)
        resize.disconnect()
        video.removeEventListener('seeked', draw)
        video.removeEventListener('ended', draw)
      }
    })
    return () => {
      cleanupSurfaces.forEach(cleanup => cleanup?.())
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      preference.removeEventListener('change', sync)
      attempt.current = () => {}
    }
  }, [play])

  return (
    <div className="syrius-input-narratives" ref={host} data-gallery-open-live="">
      <img className="syrius-input-narratives__original" src={image.src} alt={image.alt}
        width={image.width} height={image.height} draggable={false}
        loading={preview ? 'eager' : 'lazy'} decoding="async" />
      <EmptySend style={{ left: '49.609375%', top: '56.94444%', width: '1.796875%', height: '3.26389%' }} />
      {clips.map(({ key, title, y, height, summary }, index) => {
        const placement: CSSProperties = { top: `${y / 10.8}%`, height: `${height / 10.8}%` }
        const finish = () => {
          if (index === 0 && !firstFinished.current) {
            firstFinished.current = true
            attempt.current()
          }
        }
        return (
          <div key={key} className="syrius-input-narrative" style={placement}
            data-narrative-index={index} data-narrative-kind={key} data-testid={`syrius-input-${key}`}>
            <div className="syrius-input-narrative__media" data-send-empty="true">
              <video ref={video => { videos.current[index] = video }}
                src={`${media}${key}.mp4`} poster={`${media}${key}.webp`}
                aria-label={`${title}：${summary}`}
                muted playsInline preload="none" disablePictureInPicture
                onEnded={finish} onError={finish} />
              <canvas ref={surface => { surfaces.current[index] = surface }} aria-hidden="true" />
              {index === 0 && <KeywordInputGlow />}
              <EmptySend style={sendPreview[index].style} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function SyriusInputNarrativesPreview({ image }: { image: Board }) {
  return <SyriusInputNarrativesGuide thumbnail={image.src}><SyriusInputNarratives image={image} preview /></SyriusInputNarrativesGuide>
}
