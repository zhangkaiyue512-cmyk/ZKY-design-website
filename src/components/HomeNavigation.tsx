import { resumeDownload } from '../data/resume'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { scrollToSection } from '../motion/scrollToSection'
import { DownloadButton } from './ui/DownloadButton'
import { RollingText } from './ui/RollingText'
import '../styles/home-navigation.css'

const sections = [
  { id: 'hero', label: '首页', target: '#hero' },
  { id: 'work', label: '项目', target: '#work .work-title' },
  { id: 'services', label: '能力', target: '#services .block-heading' },
  { id: 'about', label: '实践', target: '#about > .eyebrow' },
  { id: 'contact', label: '联系', target: '#contact' },
] as const

type Section = (typeof sections)[number]
type SectionId = Section['id']
const mobileQuery = '(max-width: 809px)'

export const homeSectionClearance = () => window.matchMedia(mobileQuery).matches ? 84 : 112

// The section headings animate into view. Layout offsets stay stable throughout a reveal.
function sectionPosition(section: Section) {
  let node = document.querySelector<HTMLElement>(section.target) ?? document.getElementById(section.id)
  if (!node) return null
  let top = 0
  while (node) {
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return Math.max(0, top - homeSectionClearance())
}

export function scrollToHomeSection(hash: string, behavior: ScrollBehavior = 'smooth') {
  const section = sections.find(item => '#' + item.id === hash)
  if (!section) return false
  const top = sectionPosition(section)
  if (top === null) return false
  scrollToSection(top, behavior)
  return true
}

function usePagePosition() {
  const [compact, setCompact] = useState(() => window.scrollY > 24)
  const [condensed, setCondensed] = useState(false)
  const [active, setActive] = useState<SectionId>('hero')
  useLayoutEffect(() => {
    let frame = 0
    let lastY = Math.max(0, window.scrollY)
    let turnY = lastY
    let direction = 0
    let endScrollY = Infinity
    let positions: { id: SectionId, top: number }[] = []
    function update() {
      frame = 0
      const y = Math.max(0, window.scrollY)
      const sign = Math.sign(y - lastY)
      if (sign && sign !== direction) {
        turnY = lastY
        direction = sign
      }
      if (y <= 24) setCondensed(false)
      else if (direction > 0 && y >= 72 && y - turnY >= 24) setCondensed(true)
      else if (direction < 0 && turnY - y >= 18) setCondensed(false)
      lastY = y
      if (y > 24) setCompact(true)
      else if (y <= 12) setCompact(false)
      // The current page puts About before Services, unlike the navigation.
      const atEnd = y >= endScrollY - 2
      const current = positions.find(section => section.top <= y + 2)
      setActive(atEnd ? 'contact' : current?.id ?? 'hero')
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function measure() {
      // Read document geometry on resize, not after scroll animation style writes.
      endScrollY = document.documentElement.scrollHeight - window.innerHeight
      positions = sections.flatMap(section => {
        const top = sectionPosition(section)
        return top === null ? [] : [{ id: section.id, top }]
      }).sort((a, b) => b.top - a.top)
      schedule()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('pageshow', measure)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      window.removeEventListener('pageshow', measure)
    }
  }, [])
  return { compact, condensed, active }
}

function ResumeLink({ onDownload }: { onDownload?: () => void }) {
  return (
    <DownloadButton
      className="home-resume notranslate"
      translate="no"
      href={resumeDownload.url}
      downloadName={resumeDownload.filename}
      label="个人简历"
      ariaLabel="个人简历"
      iconVariant="nav"
      iconSize={20}
      onDownloadStart={onDownload}
    />
  )
}

export function HomeNavigation({ portfolio = false, linkToHome = false }: { portfolio?: boolean; linkToHome?: boolean }) {
  const { compact, condensed, active } = usePagePosition()
  const { hash, key, search } = useLocation()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const localSections = !portfolio && !linkToHome

  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia(portfolio ? '(min-width: 1200px)' : '(min-width: 810px)')
    const close = () => setOpen(false)
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close()
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      close()
      toggle.current?.focus({ preventScroll: true })
    }
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, portfolio])

  function navigate(event: MouseEvent<HTMLAnchorElement>, target: string) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    setOpen(false)
    // A second click on the same URL should scroll again without adding another history entry.
    if (localSections && hash === target) {
      event.preventDefault()
      scrollToHomeSection(target)
    }
  }

  function link({ id, label }: Section) {
    return (
      <Link key={id} to={localSections ? { search, hash: '#' + id } : '/#' + id} className="home-nav-link ui-roll-trigger notranslate" translate="no"
        aria-current={localSections && active === id ? 'location' : undefined} onClick={event => navigate(event, '#' + id)}>
        <RollingText text={label} />
      </Link>
    )
  }

  return (
    <header ref={header} className="home-navigation notranslate" translate="no" data-compact={portfolio || compact}
      data-scroll-condensed={!open && condensed || undefined}
      data-portfolio={portfolio || undefined} lang="zh-CN">
      <div className="home-navigation__bar">
        <Link className="home-navigation__logo notranslate" translate="no" to={localSections ? { search, hash: '#hero' } : '/'} aria-label="首页"
          aria-current={localSections && active === 'hero' ? 'location' : undefined} onClick={event => navigate(event, '#hero')}>
          <img src="/brand/logo-white.svg" width="996" height="492" alt="" />
          <span className="home-navigation__logo-metallic" aria-hidden="true" />
        </Link>
        <nav className="home-navigation__desktop notranslate" translate="no" aria-label="主导航">
          {sections.slice(1).map(link)}
          <ResumeLink />
        </nav>
        <button type="button" ref={toggle} className="home-navigation__toggle notranslate" translate="no"
          aria-label={open ? '关闭导航' : '打开导航'} aria-controls="home-mobile-menu"
          aria-expanded={open} onClick={() => setOpen(value => !value)}>
          菜单<span aria-hidden="true" />
        </button>
      </div>
      <nav id="home-mobile-menu" className="notranslate" translate="no" aria-label="手机导航" hidden={!open}>
        {sections.map(link)}
        <ResumeLink onDownload={() => setOpen(false)} />
      </nav>
    </header>
  )
}
