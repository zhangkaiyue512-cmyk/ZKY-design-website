import { useEffect, useState, type RefObject } from 'react'

export const missingNativeImageLazy = () => typeof HTMLImageElement === 'undefined' || !('loading' in HTMLImageElement.prototype)

export function useNearArtwork(host: RefObject<HTMLElement | null>, defer: boolean, pause = false) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const node = host.current
    if (!defer || near || !node || pause) return
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      setNear(true)
      observer.disconnect()
    }, { rootMargin: `${Math.max(750, window.innerHeight)}px 0px` })
    observer.observe(node)
    return () => observer.disconnect()
  }, [defer, host, near, pause])
  return !defer || near
}
