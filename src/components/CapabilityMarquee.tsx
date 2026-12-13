import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { capabilities, type Capability } from '../data/practice'

const pixelsPerSecond = 60

function CapabilityRow({ items, reverse }: { items: readonly Capability[], reverse: boolean }) {
  const row = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(2)

  useLayoutEffect(() => {
    const viewport = row.current!
    const unit = viewport.querySelector('ul')!
    function fit() {
      // One trailing gap belongs to the cycle. Use the fractional width, even at 63% size.
      const distance = unit.getBoundingClientRect().width
      if (!distance) return
      viewport.style.setProperty('--cycle', distance + 'px')
      viewport.style.setProperty('--duration', distance / pixelsPerSecond + 's')
      setCopies(Math.ceil(viewport.clientWidth / distance) + 2)
    }
    const observer = new ResizeObserver(fit)
    observer.observe(viewport)
    observer.observe(unit)
    fit()
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={row} className="capability-row">
      <div className="capability-track" data-reverse={reverse}>
        {Array.from({ length: copies }, (_, index) => (
          <ul key={index} aria-hidden={index !== 0}>
            {items.map(([label, icon, width, compact]) => (
              <li key={label} className={/^[A-Za-z]+$/.test(label) ? 'notranslate' : undefined} translate={/^[A-Za-z]+$/.test(label) ? 'no' : undefined} style={{ '--wide': width + 'px', '--small': compact + 'px' } as CSSProperties}>
                <picture>
                  <source media="(max-width: 809px)" srcSet={`/practice/small/${icon}.svg`} />
                  <img src={`/practice/${icon}.svg`} alt="" />
                </picture>
                {label}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

export function CapabilityMarquee() {
  const section = useRef<HTMLElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = section.current
    if (!el) return
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0]
        if (entry) setPaused(!entry.isIntersecting)
      },
      { rootMargin: '250px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={section} className="capability-marquee" data-paused={paused ? 'true' : 'false'} aria-label="设计能力">
      {capabilities.map((items, index) => <CapabilityRow key={index} items={items} reverse={index === 1} />)}
    </section>
  )
}
