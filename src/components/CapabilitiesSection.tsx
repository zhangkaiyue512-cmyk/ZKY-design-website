import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ContentReveal } from '../motion/ContentReveal'
import { capabilitiesHeading, capabilityItems } from '../data/capabilities'
import '../styles/capabilities.css'

const previewWidth = 240
const previewHeight = 280
const accordionEase = [0.22, 1, 0.36, 1] as const

export function CapabilitiesSection() {
  const [openIds, setOpenIds] = useState<string[]>([])
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [previewActive, setPreviewActive] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const pointerPos = useRef({ x: 0, y: 0 })
  const reducedMotion = useReducedMotion()

  const canHover = () =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

  const placePreview = (clientX: number, clientY: number) => {
    const padX = previewWidth / 2 + 12
    const padY = previewHeight / 2 + 12
    const x = Math.max(padX, Math.min(window.innerWidth - padX, clientX))
    const y = Math.max(padY, Math.min(window.innerHeight - padY, clientY))
    pointerPos.current = { x, y }
    if (previewRef.current) {
      previewRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
    }
  }

  useEffect(() => {
    if (!previewActive || hoveredIndex === null) return
    placePreview(pointerPos.current.x, pointerPos.current.y)
  }, [previewActive, hoveredIndex])

  const handleRowPointerEnter = (index: number, event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !canHover()) return
    setHoveredIndex(index)
    placePreview(event.clientX, event.clientY)
    setPreviewActive(true)
  }

  const handleListPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !canHover()) return
    placePreview(event.clientX, event.clientY)
    if (!previewActive && hoveredIndex !== null) {
      setPreviewActive(true)
    }
  }

  const handleListPointerLeave = () => {
    setHoveredIndex(null)
    setPreviewActive(false)
  }

  const toggleItem = (id: string) => {
    setOpenIds(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]))
  }

  return (
    <section id="services" className="capabilities" aria-labelledby="capabilities-title" lang="zh-CN">
      <div className="capabilities__inner">
        <div className="capabilities__heading block-heading">
          <ContentReveal as="p" className="capabilities__eyebrow notranslate" translate="no" distance={0}>{capabilitiesHeading.eyebrow}</ContentReveal>
          <ContentReveal as="h2" id="capabilities-title" delayMs={45}>{capabilitiesHeading.title}</ContentReveal>
          <ContentReveal as="p" className="capabilities__lead" distance={0} delayMs={90}>{capabilitiesHeading.lead}</ContentReveal>
        </div>

        <div
          className="capabilities__list"
          data-has-hover={hoveredIndex !== null ? 'true' : 'false'}
          onPointerMove={handleListPointerMove}
          onPointerLeave={handleListPointerLeave}
        >
          {capabilityItems.map((item, index) => {
            const isOpen = openIds.includes(item.id)
            const isHovered = hoveredIndex === index
            return (
              <div
                key={item.id}
                className="cap-item"
                data-open={isOpen ? 'true' : 'false'}
                data-hovered={isHovered ? 'true' : 'false'}
                onPointerEnter={event => handleRowPointerEnter(index, event)}
              >
                <button
                  type="button"
                  className="cap-item__trigger"
                  aria-expanded={isOpen}
                  aria-controls={`cap-panel-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="cap-item__head">
                    <span className="cap-item__index">{item.number}</span>
                    <span className="cap-item__title">{item.title}</span>
                  </span>
                  <span className="cap-item__icon" aria-hidden="true">
                    <span className="cap-item__bar cap-item__bar--v" />
                    <span className="cap-item__bar cap-item__bar--h" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`cap-panel-${item.id}`}
                      className="cap-item__panel"
                      initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.4, ease: accordionEase }}
                    >
                      <div className="cap-item__body">
                        <p className="cap-item__desc">{item.description}</p>
                        <ul className="cap-item__tags" aria-label={`${item.title} 能力标签`}>
                          {item.tags.map(tag => (
                            <li key={tag} className="cap-item__tag">
                              {tag}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>

      <div
        ref={previewRef}
        className="capabilities__preview"
        data-visible={previewActive && hoveredIndex !== null ? 'true' : 'false'}
        aria-hidden="true"
      >
        <div
          className="capabilities__preview-reel"
          style={{
            transform: `translate3d(0, ${-((hoveredIndex ?? 0) * previewHeight)}px, 0)`,
          }}
        >
          {capabilityItems.map(item => (
            <div
              key={item.id}
              className="capabilities__preview-frame"
              style={item.imageBg ? { backgroundColor: item.imageBg } : undefined}
            >
              <img
                src={item.image}
                alt=""
                width={240}
                height={280}
                loading="lazy"
                decoding="async"
                style={
                  item.imageCrop
                    ? {
                        left: item.imageCrop.left,
                        top: item.imageCrop.top,
                        width: item.imageCrop.width,
                        height: item.imageCrop.height,
                      }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
