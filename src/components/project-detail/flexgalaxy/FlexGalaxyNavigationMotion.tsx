import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import './navigation-motion.css'

const assetBase = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/nav-restructure`
const title = '按业务关系重组导航：对比操作路径，演示侧栏收起与展开'

export interface FlexGalaxyNavigationMotionProps {
  className?: string
  posterSrc?: string
  playbackRef?: RefObject<HTMLVideoElement | null>
}

export function FlexGalaxyNavigationMotion({ className, posterSrc, playbackRef }: FlexGalaxyNavigationMotionProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const videoRef = playbackRef ?? localVideoRef
  const [playing, setPlaying] = useState(false)
  const [hasFrame, setHasFrame] = useState(false)
  const [failed, setFailed] = useState(false)
  const [highRes, setHighRes] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches)
  const poster = `${assetBase}/${highRes ? 'navigation-poster-4k.webp' : 'navigation-poster.jpg'}`

  useEffect(() => {
    const stage = stageRef.current
    const video = videoRef.current
    if (!stage || !video) return
    const minimumVisible = .65
    let inView = false
    let startTimer: number | undefined
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const sync = () => {
      window.clearTimeout(startTimer)
      if (!inView || document.hidden) {
        video.pause()
      } else if (!motion.matches && !video.ended && video.paused) {
        // Don't spend the opening frames while the page is still arriving.
        startTimer = window.setTimeout(() => {
          video.muted = true
          void video.play().catch(() => {})
        }, 180)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= minimumVisible
      sync()
    }, { threshold: minimumVisible })
    observer.observe(stage)
    const onMotionChange = () => { sync(); if (motion.matches) video.pause() }
    motion.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearTimeout(startTimer)
      observer.disconnect()
      motion.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [failed, highRes, videoRef])


  return (
    <div ref={stageRef} className={`fg-nav-stage ${className ?? ''}`}
      data-testid="fg-nav-restructure-stage" data-playing={playing}>
      {failed ? (
        <img className="fg-nav-stage__media" src={posterSrc ?? `${assetBase}/navigation-poster.jpg`}
          width={1920} height={1080} alt={title} />
      ) : (
        <>
          <video
            ref={videoRef}
            className="fg-nav-stage__media"
            src={`${assetBase}/${highRes ? 'navigation-restructure-4k.mp4' : 'navigation-restructure.mp4'}`}
            poster={poster}
            width={1920}
            height={1080}
            muted
            playsInline
            preload="none"
            aria-label={title}
            onPlaying={() => {
              setPlaying(true)
              const video = videoRef.current
              if (video && typeof video.requestVideoFrameCallback === "function") video.requestVideoFrameCallback(() => setHasFrame(true))
              else setHasFrame(true)
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() => { setPlaying(false); setHasFrame(false); if (highRes) setHighRes(false); else setFailed(true) }}
          />
          {!hasFrame && <img
            className="fg-nav-stage__media fg-nav-stage__poster"
            src={posterSrc ?? `${assetBase}/navigation-poster.jpg`}
            width={1920} height={1080} alt="" aria-hidden="true" draggable={false}
          />}
        </>
      )}
    </div>
  )
}
