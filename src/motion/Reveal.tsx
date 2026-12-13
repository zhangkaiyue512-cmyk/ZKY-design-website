import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ContentReveal } from './ContentReveal'

export const easeOut = [0.22, 1, 0.36, 1] as const
export const easeInOut = [0.76, 0, 0.24, 1] as const

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  distance?: number
  duration?: number
  immediate?: boolean
  amount?: number
}

export function Reveal({ children, className, delay = 0, distance = 30, duration = 0.78, immediate = false, amount = 0.15 }: RevealProps) {
  return (
    <ContentReveal className={className} distance={distance} amount={amount}
      durationMs={duration * 1000} delayMs={delay * 1000} trigger={immediate ? 'page-ready' : 'viewport'}>
      {children}
    </ContentReveal>
  )
}

function ScrollWord({ word, index, count, progress }: { word: string; index: number; count: number; progress: MotionValue<number> }) {
  const start = index / count * 0.83
  const opacity = useTransform(progress, [start, start + 0.17], [0.24, 1])
  return <motion.span style={{ opacity }}>{word}</motion.span>
}

export function ScrollWords({ text }: { text: string }) {
  const target = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target, offset: ['start 91%', 'end 41%'] })
  const words = text.split(' ')
  return (
    <h2 ref={target} className="statement" aria-label={text}>
      {reduced ? text : words.map((word, index) => (
        <span key={index} aria-hidden="true">
          <ScrollWord word={word} index={index} count={words.length} progress={scrollYProgress} />{' '}
        </span>
      ))}
    </h2>
  )
}

export function MovingImage({ src, alt = '', className = '', eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  const target = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-4%', '4%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.095])
  return (
    <div className={`moving-image ${className}`} ref={target}>
      <motion.img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : 'auto'}
        style={reduced ? undefined : eager ? { scale } : { y }}
      />
    </div>
  )
}
