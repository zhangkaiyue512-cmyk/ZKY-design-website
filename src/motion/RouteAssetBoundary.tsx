import { Component, type ReactNode } from 'react'
import { sitePathname } from './sitePathname'

// Vite reports a rejected import before it rejects the actual import promise.
// Mark it; do not preventDefault (which makes the import resolve to undefined)
// and do not reload here: a cancelled/prepared route may never render.
const chunkFailures = new WeakSet<object>()
export function markRouteAssetError<T extends object>(error: T): T {
  chunkFailures.add(error)
  return error
}
window.addEventListener('vite:preloadError', event => {
  const error = (event as Event & { payload?: unknown }).payload
  if (error && (typeof error === 'object' || typeof error === 'function')) markRouteAssetError(error)
})

const canonical = (path: string) => path.replace(/\/+$/, '') || '/'
export class RouteAssetBoundary extends Component<{ pathname: string; children: ReactNode }, { failed: boolean; pathname: string }> {
  state = { failed: false, pathname: this.props.pathname }
  static getDerivedStateFromProps(props: { pathname: string }, state: { pathname: string }) {
    return props.pathname !== state.pathname ? { failed: false, pathname: props.pathname } : null
  }
  static getDerivedStateFromError(error: object) {
    if (!chunkFailures.has(error)) throw error
    return { failed: true }
  }
  componentDidCatch() {
    // Transitions can briefly keep the previous route mounted after URL changes.
    if (canonical(sitePathname(location.pathname)) === canonical(this.props.pathname)) {
      window.dispatchEvent(new Event('zky:route-load-error'))
    }
  }
  render() { return this.state.failed ? null : this.props.children }
}
