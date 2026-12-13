import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Arrow } from '../components/Icons'
import { clientNotes, hobbies, media, profile } from '../data/site'
import { easeOut, MovingImage, Reveal } from '../motion/Reveal'
import '../styles/about.css'

function AboutHero() {
  const reduced = useReducedMotion()
  return (
    <section className="about-hero">
      <Reveal className="about-hero-intro" immediate delay={.18} distance={21}>
        <p className="eyebrow">(01) About</p>
        <p>I’m Miko Miller, <strong>a designer who also writes the code.</strong> For ten years I’ve taken brands, products and sites from the first sketch to the final commit.</p>
      </Reveal>
      <Reveal className="about-hero-title" immediate delay={.14} distance={40}>
        <h1 className="display">Designs it.<br /><em>Builds it.</em></h1>
      </Reveal>
      <div className="about-portrait" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <motion.div className="portrait-strip" style={{ '--strip': index } as CSSProperties}
            initial={reduced ? false : { opacity: 0, y: 36, clipPath: 'inset(100% 0 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0 0)' }}
            transition={{ duration: reduced ? 0 : 1, delay: .12 + index * .09, ease: easeOut }} key={index}
          >
            <img src={media.portrait} alt="" />
          </motion.div>
        ))}
      </div>
      <Reveal immediate delay={.37} className="about-hero-meta mono"><span>San Francisco</span><span>Est. 2016</span><Link to="/about#letter">Scroll <Arrow direction="down" /></Link></Reveal>
    </section>
  )
}

function Letter() {
  return (
    <section className="about-letter" id="letter">
      <aside>
        <Reveal className="eyebrow"><h2>(02) A note from Miko</h2></Reveal>
        <figure>
          <MovingImage src={media.desk} alt="A desk lamp over a laptop at night" />
          <figcaption>From the desk, San Francisco. Usually written after midnight.</figcaption>
        </figure>
      </aside>
      <div className="about-letter-copy">
        <Reveal className="letter-greeting"><p>Hi, glad you made it this far.</p></Reveal>
        <Reveal><p>I started designing at sixteen, making gig posters for friends’ bands. I learned to code because I was tired of handing my designs over and watching them come back wrong.</p></Reveal>
        <Reveal><p>Ten years on, that’s still the whole idea. I take a brand, a product or a site from the first sketch to the last commit, so nothing gets lost between the mockup and the browser.</p></Reveal>
        <Reveal><p>I take on <strong>four to six projects a year.</strong> It keeps the work close and the details mine.</p></Reveal>
        <Reveal className="letter-signoff"><p>Talk soon,</p><span>Miko</span><p className="mono">Miko Miller — Designer &amp; developer</p></Reveal>
      </div>
    </section>
  )
}

function Hobbies() {
  const drag = useRef<{ id: number; x: number; offset: number } | null>(null)
  function start(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { id: event.pointerId, x: event.clientX, offset: event.currentTarget.scrollLeft }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.dataset.dragging = 'true'
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    event.currentTarget.scrollLeft = drag.current.offset + drag.current.x - event.clientX
  }
  function stop(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    event.currentTarget.dataset.dragging = 'false'
  }

  return (
    <section className="off-clock">
      <Reveal className="eyebrow">(05) Off the clock</Reveal>
      <div className="off-clock-stage">
        <Reveal className="off-clock-title"><h2 className="display">Off the clock</h2></Reveal>
        <div className="hobby-track" tabIndex={0} aria-label="Off the clock photos. Scroll horizontally to browse."
          onPointerDown={start} onPointerMove={move} onPointerUp={stop} onLostPointerCapture={stop}>
          {hobbies.map(([slug, caption, alt], index) => (
            <figure className="hobby-card" key={slug}>
              <img src={`/media/about-${slug}.webp`} alt={alt} loading="lazy" decoding="async" draggable={false} />
              <figcaption><span className="mono">{String(index + 1).padStart(2, '0')}</span>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="off-clock-note"><p>Most good ideas show up away from the screen. On a trail at 6am, in a record crate, halfway through a roll of film.</p><span className="mono">Drag to browse ↔</span></div>
    </section>
  )
}

function QuoteCard({ entry }: { entry: typeof clientNotes[number] }) {
  const target = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'start 35%'] })
  const scale = useTransform(scrollYProgress, [0, 1], [.969, 1])
  return (
    <div className="quote-step" ref={target}>
      <motion.figure className="quote-card" style={reduced ? undefined : { scale }}>
        <div className="quote-card-head"><span aria-hidden="true">“</span><p className="mono">Client note</p></div>
        <div className="quote-card-content">
          <blockquote>{entry.quote}</blockquote>
          <figcaption><h3>{entry.name}</h3><p>{entry.role}</p><p className="mono">{entry.company}</p></figcaption>
        </div>
      </motion.figure>
    </div>
  )
}

function KindWords() {
  return (
    <section className="kind-words">
      <div className="kind-words-heading">
        <Reveal><p className="eyebrow">(06) Kind words</p><h2 className="display">In their<br />words</h2></Reveal>
        <Reveal><p>Notes from founders, product leads and creative directors I’ve shipped with. Unedited, apart from the typos.</p></Reveal>
      </div>
      <div className="quote-stack">{clientNotes.map(entry => <QuoteCard key={entry.name} entry={entry} />)}</div>
    </section>
  )
}

function NextStep() {
  return (
    <section className="about-next-step" style={{ '--next-image': `url(${media.silhouette})` } as CSSProperties}>
      <div className="about-next-top mono"><span>(07) What’s next</span><span>Booking projects for Q1 2027</span></div>
      <div className="about-next-bottom">
        <Reveal><h2 className="display">Your<br />move.</h2></Reveal>
        <Reveal className="about-next-cta" delay={.12}>
          <p>Tell me what you’re building.<br />I reply to every message within two working days.</p>
          <Link to="/contact" className="pill pill--light">Start a project <Arrow /></Link>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </Reveal>
      </div>
    </section>
  )
}

export function About() {
  return <><AboutHero /><Letter /><Hobbies /><KindWords /><NextStep /></>
}
