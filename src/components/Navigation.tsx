import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import { media, profile, projects } from '../data/site'
import { easeInOut, easeOut } from '../motion/Reveal'
import { Arrow, Spark } from './Icons'
import { SocialLinks } from './Footer'

export function Navigation() {
  const { pathname, key } = useLocation()
  const [openAt, setOpenAt] = useState<string>()
  const isOpen = openAt === key
  const wasOpen = useRef(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const isWork = pathname === '/work'
  const isDetail = pathname.startsWith('/work/')

  useEffect(() => {
    if (!isOpen) {
      if (wasOpen.current) menuButton.current?.focus({ preventScroll: true })
      wasOpen.current = false
      return
    }

    wasOpen.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus({ preventScroll: true })
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpenAt(undefined)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  function trapFocus(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Tab') return
    const items = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button')
    const first = items.item(0)
    const last = items.item(items.length - 1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <div className={`site-navigation ${isWork ? 'site-navigation--work' : ''} ${isDetail || pathname === '/contact' ? 'site-navigation--detail' : ''}`}>
        <Link className="site-avatar" to="/" aria-label="Home">
          <img src={media.avatar} alt="" width="60" height="74" decoding="async" />
        </Link>
        {isDetail && <Link className="all-work mono" to="/work"><Arrow direction="left" /> All work</Link>}
        {isWork && <div className="work-heading"><h1>Selected work</h1><p className="mono">{projects.length} PROJECTS — 2023–2026</p></div>}
      </div>

      <button className="menu-toggle" ref={menuButton} aria-label="Open menu" aria-expanded={isOpen} aria-controls="site-menu" onClick={() => setOpenAt(key)}>
        Menu<span className="menu-icon" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div className="menu-layer" key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.38 }}>
            <div className="menu-scrim" onClick={() => setOpenAt(undefined)} aria-hidden="true" />
            <motion.aside
              id="site-menu"
              className="menu-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              onKeyDown={trapFocus}
              initial={reduced ? false : { x: '103%' }}
              animate={{ x: 0 }}
              exit={{ x: '103%' }}
              transition={{ duration: reduced ? 0 : 0.57, ease: easeInOut }}
            >
              <button className="menu-toggle menu-close" ref={closeButton} aria-label="Close menu" onClick={() => setOpenAt(undefined)}>
                Close<span className="menu-icon" aria-hidden="true" />
              </button>
              <nav className="menu-links" aria-label="Main navigation">
                {['Work', 'About', 'Contact'].map((label, index) => (
                  <motion.div key={label} initial={reduced ? false : { y: 19, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduced ? 0 : 0.17 + index * 0.058, duration: reduced ? 0 : 0.44, ease: easeOut }}>
                    <Link to={`/${label.toLowerCase()}`} onClick={() => setOpenAt(undefined)}>{label}</Link>
                  </motion.div>
                ))}
                <Link to="/contact" onClick={() => setOpenAt(undefined)} className="menu-availability"><Spark /> Open for projects</Link>
              </nav>
              <div className="menu-details">
                <p>Business enquiry</p>
                <a href={`mailto:${profile.email}`}>E.&nbsp; {profile.email}</a>
                <a href={`tel:${profile.telephone}`}>P.&nbsp; {profile.phone}</a>
                <p>Social</p>
                <div><SocialLinks /></div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
