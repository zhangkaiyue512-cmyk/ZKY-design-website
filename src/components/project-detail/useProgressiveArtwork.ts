import { useEffect, useState, type RefObject } from 'react'

/** Show the small, same-ratio render first; swap only once the original has decoded. */
export function useProgressiveArtwork(original: string, compact?: string, upgrade = true) {
  const [smallReady, setSmallReady] = useState(false)
  const [useOriginal, setUseOriginal] = useState(false)
  const [failed, setFailed] = useState(false)
  const src = compact && !useOriginal ? compact : original

  useEffect(() => {
    if (!upgrade || !compact || !smallReady || useOriginal || failed) return
    const photo = new Image()
    let active = true
    photo.src = original
    const show = () => { if (active) setUseOriginal(true) }
    if (typeof photo.decode === 'function') void photo.decode().then(show, () => {})
    else if (photo.complete && photo.naturalWidth) show()
    else photo.onload = show
    return () => { active = false; photo.onload = null }
  }, [original, compact, smallReady, useOriginal, failed, upgrade])

  return {
    src,
    onLoad: () => { if (src === compact) setSmallReady(true) },
    onError: () => { if (src === compact) setUseOriginal(true); else setFailed(true) },
    failed,
  }
}

/** Observe only the preview's initial layers; never wait on offscreen page media. */
export function useInitialArtworkLayers(host: RefObject<HTMLElement | null>, primary: string) {
  const [state, setState] = useState<'loading' | 'ready'>('loading')
  useEffect(() => {
    const node = host.current
    if (!node) return
    const main = node.querySelector<HTMLImageElement>(primary)
    const images = Array.from(node.querySelectorAll<HTMLImageElement>('img'))
    const update = () => {
      if (!main?.complete) return
      if (!main.naturalWidth) {
        // Let the progressive image switch from a failed compact URL to the original.
        return
      }
      if (images.every(image => image.complete)) setState('ready')
    }
    const events = ['load', 'error'] as const
    events.forEach(event => node.addEventListener(event, update, true))
    update()
    return () => events.forEach(event => node.removeEventListener(event, update, true))
  }, [host, primary])
  return state
}
