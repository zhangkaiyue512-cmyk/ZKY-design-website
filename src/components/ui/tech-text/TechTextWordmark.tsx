import { useEffect, useState, type CSSProperties } from 'react'
import TechText from './TechText.jsx'
import { readSvgWordmark, svgWordmarkOutset, type SvgWordmark } from './svgWordmark'
import './TechTextWordmark.css'

interface TechTextWordmarkProps {
  src: string
  text: string
  color: string
  accentColor?: string
  className: string
}

const hoverMedia = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function TechTextWordmark({ src, text, color, accentColor = 'currentColor', className }: TechTextWordmarkProps) {
  const [loaded, setLoaded] = useState<{ src: string; text: string; art: SvgWordmark } | null>(null)
  const art = loaded?.src === src && loaded.text === text ? loaded.art : null

  useEffect(() => {
    const hover = window.matchMedia(hoverMedia)
    const controller = new AbortController()
    let requested = false

    async function prepare() {
      if (!hover.matches || requested) return
      requested = true
      try {
        const response = await fetch(src, { signal: controller.signal })
        if (!response.ok) return
        const art = readSvgWordmark(await response.text(), text)
        if (art && !controller.signal.aborted) setLoaded({ src, text, art })
      } catch {
        // Keep the original image when the SVG or canvas is unavailable.
      }
    }

    void prepare()
    hover.addEventListener('change', prepare)
    return () => {
      hover.removeEventListener('change', prepare)
      controller.abort()
    }
  }, [src, text])

  const style = { color, '--tech-text-wordmark-outset': `${svgWordmarkOutset}px` } as CSSProperties

  return (
    <div className={`tech-text-wordmark ${className}`} style={style}>
      <img src={src} alt={text} />
      {art && (
        <div className="tech-text-wordmark__effect" aria-hidden="true">
          <TechText
            text={text}
            svgWordmark={art}
            color="currentColor"
            accentColor={accentColor}
            reveal="letter"
            lineStyle="dashed"
            dashLength={4}
            dashGap={2}
            strokeWidth={1.5}
            specks={15}
            selection={true}
            labels={false}
            sweep={false}
            intro="none"
            draggable={false}
            clickKick={false}
            guides={false}
          />
        </div>
      )}
    </div>
  )
}
