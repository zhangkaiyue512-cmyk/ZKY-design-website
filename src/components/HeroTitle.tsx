import { useId, useLayoutEffect, useRef } from 'react'

// Figma 2141:6793 and 2141:6801 contain the outlined letters, including the
// designer's spacing and condensed proportions. Reuse each glyph for both states.
const words = [
  { label: 'PRODUCT', width: 765.835, left: [0, 111.786, 224.553, 338.301, 451.068, 563.835, 676.602] },
  { label: 'DESIGNER', width: 799.175, left: [0, 112.767, 210.825, 323.592, 376.544, 490.291, 603.058, 700.136] },
]

function Word({ label, width, left }: typeof words[number]) {
  const maskId = useId()
  const svg = useRef<SVGSVGElement>(null)
  const name = label.toLowerCase()
  useLayoutEffect(() => {
    const el = svg.current!
    const observer = new ResizeObserver(([entry]) => {
      // Keep the 2px mark and 4px gap in CSS pixels as the viewBox scales.
      el.style.setProperty('--unit', String(width / Math.max(entry.contentRect.width, 1)))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])

  return (
    <svg ref={svg} viewBox={`0 0 ${width} 353.01`} aria-hidden="true" className={`hero-word hero-word--${name}`}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-4" y="-4" width={width + 8} height="361">
          <rect x="-4" y="-4" width={width + 8} height="361" fill="white" />
          {left.map((_, i) => (
            <use key={i} href={`/hero/${name}.svg#Vector${i ? '_' + (i + 1) : ''}`} style={{ filter: 'brightness(0)' }} />
          ))}
        </mask>
      </defs>
      {Array.from(label, (letter, i) => {
        const glyph = `/hero/${name}.svg#Vector${i ? '_' + (i + 1) : ''}`
        return (
          <g key={i} className="hero-letter" data-letter={letter}>
            <rect x={left[i]} y="0" width={(left[i + 1] ?? width) - left[i] - (i + 1 < left.length ? 13.728 : 0)} height="353.01" fill="transparent" />
            <use className="hero-letter__ink" href={glyph} />
            <use className="hero-letter__line" href={glyph} mask={`url(#${maskId})`} stroke="currentColor" />
          </g>
        )
      })}
    </svg>
  )
}

export function HeroTitle() {
  return <h1 className="hero-title notranslate" translate="no" aria-label="PRODUCT DESIGNER">
    <span className="sr-only">PRODUCT DESIGNER</span>
    {words.map(word => <Word key={word.label} {...word} />)}
  </h1>
}
