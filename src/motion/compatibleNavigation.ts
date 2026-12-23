import { sitePathname } from './sitePathname'

// Older engines that lack small viewport units can retain stale layout through
// a client-side page swap. Keep normal navigation and the full page layout,
// rather than letting nonessential transition code gate access to the page.
export const needsCompatibleNavigation = typeof window !== 'undefined'
  && !(window.CSS && window.CSS.supports('height', '100svh'))

export function installCompatibleNavigation() {
  if (!needsCompatibleNavigation) return
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') || /(?:^|\s)external(?:\s|$)/i.test(link.rel)) return
    if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return
    if (!/^(?:\/|\/portfolio\/?|\/work\/[a-z0-9-]+\/?)$/.test(sitePathname(link.pathname))) return
    event.preventDefault()
    event.stopPropagation()
    window.location.assign(link.href)
  }, true)
}
