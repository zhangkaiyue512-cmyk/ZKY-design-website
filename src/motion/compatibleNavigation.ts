import { sitePathname } from './sitePathname'

// Older engines that lack small viewport units can retain stale layout through
// a client-side page swap. Keep normal navigation and the full page layout,
// rather than letting nonessential transition code gate access to the page.
export const needsCompatibleNavigation = typeof window !== 'undefined'
  && !(window.CSS && window.CSS.supports('height', '100svh'))

// History state is entry-local; the one-shot handoff only recognizes the
// exact project linked by an ordinary click on the originating portfolio.
const listEntry = 'zkyLegacyPortfolioEntry'
const detailEntry = 'zkyLegacyPortfolioDetail'
const handoff = 'zky:legacy-portfolio-handoff'
const PORTFOLIO = /^\/portfolio\/?$/
const DETAIL = /^\/work\/[a-z0-9-]+\/?$/
type Receipt = { list: string; detail: string; top: number; t: number }

const currentList = () => PORTFOLIO.test(sitePathname(location.pathname)) && !location.hash
const exactDetail = (href: string, allowRecovery = false) => {
  const u = new URL(href, location.href)
  if (allowRecovery) {
    const retry = u.searchParams.getAll('__zky_reload')
    // Only ignore the app's single recovery marker on a validated return.
    if (retry.length === 1 && /^[a-z0-9]+$/.test(retry[0])) u.searchParams.delete('__zky_reload')
  }
  return u.origin + u.pathname.replace(/\/$/, '') + u.search + u.hash
}
function storeEntry(field: string, r: Receipt) {
  history.replaceState({ ...history.state, [field]: r }, '', location.href)
}
function clearListEntry() {
  const state = history.state
  if (!state?.[listEntry]) return
  const rest = { ...state }
  delete rest[listEntry]
  history.replaceState(rest, '', location.href)
}
function takeListScroll(): number | undefined {
  const r = history.state?.[listEntry] as Receipt | undefined
  if (!currentList() || r?.list !== location.href || !Number.isFinite(r.top) || r.top < 0) return
  // One card visit is one restoration: later Back from an unrelated page
  // must not resurrect this position, even if it uses the same list entry.
  try { clearListEntry() } catch { return }
  return r.top
}
export function legacyPortfolioBackPosition(): number | undefined {
  if (!needsCompatibleNavigation || !currentList()) return
  const entry = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined
  if (entry ? entry.type === 'back_forward' : performance.navigation?.type === 2) return takeListScroll()
}
function recognizeDetailArrival() {
  try {
    const raw = sessionStorage.getItem(handoff)
    if (!raw) return
    sessionStorage.removeItem(handoff)
    const r: Receipt = JSON.parse(raw)
    if (!DETAIL.test(sitePathname(location.pathname)) || location.hash || history.length < 2
      || typeof r?.list !== 'string' || typeof r.detail !== 'string' || r.detail !== exactDetail(location.href)
      || typeof r.t !== 'number' || Date.now() - r.t > 300000 || Date.now() < r.t || !document.referrer) return
    const list = new URL(r.list), referrer = new URL(document.referrer)
    if (list.origin !== location.origin || referrer.href !== list.href || list.hash || !PORTFOLIO.test(sitePathname(list.pathname))) return
    storeEntry(detailEntry, r)
  } catch { /* no storage, invalid data or unsupported history: keep the existing fallback */ }
}

export function installCompatibleNavigation() {
  if (!needsCompatibleNavigation) return
  recognizeDetailArrival()
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return
    const top = takeListScroll()
    if (top !== undefined) window.scrollTo({ top, behavior: 'instant' })
  })
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') || /(?:^|\s)external(?:\s|$)/i.test(link.rel)) return
    if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return
    if (!/^(?:\/|\/portfolio\/?|\/work\/[a-z0-9-]+\/?)$/.test(sitePathname(link.pathname))) return
    const target = sitePathname(link.pathname)
    if (currentList()) {
      try {
        clearListEntry()
        sessionStorage.removeItem(handoff)
        if (link.matches('.portfolio-card__body') && DETAIL.test(target) && !link.search && !link.hash) {
          const r = { list: location.href, detail: exactDetail(link.href), top: window.scrollY, t: Date.now() }
          sessionStorage.setItem(handoff, JSON.stringify(r))
          try { storeEntry(listEntry, r) } catch { sessionStorage.removeItem(handoff) }
        }
      } catch { /* navigation retains its current behavior without storage */ }
    }
    const origin = history.state?.[detailEntry] as Receipt | undefined
    const returnToSource = link.hasAttribute('data-portfolio-return') && PORTFOLIO.test(target)
      && DETAIL.test(sitePathname(location.pathname)) && history.length > 1
      && origin?.detail === exactDetail(location.href, true)
    event.preventDefault()
    event.stopPropagation()
    window.dispatchEvent(new Event('zky:document-leaving'))
    if (returnToSource) history.back()
    else window.location.assign(link.href)
  }, true)
}
