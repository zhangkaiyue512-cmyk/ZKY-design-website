import { Suspense, use } from 'react'
import { markRouteAssetError } from '../../motion/RouteAssetBoundary'
import { ZkyLoadingMark } from '../../motion/ZkyLoadingMark'
import { projectDetailSlug } from '../../data/project-details/routes'
import { sitePathname } from '../../motion/sitePathname'
import { FlexDetailFirstPaint } from './FlexDetailFirstPaint'

type DetailModule = typeof import('../../pages/ProjectDetail')

let loading: Promise<DetailModule> | undefined

async function retryRecoveredWebKitModule(error: unknown): Promise<DetailModule> {
  const address = new URL(location.href)
  const retry = address.searchParams.get('__zky_reload')
  // A subsequent document can still see a failed module cached in WebKit.
  // Do not add a second request on the normal path, or recover on a prefetch.
  if (!import.meta.env.PROD || !retry || !/^[a-z0-9]+$/.test(retry)
    || !projectDetailSlug(sitePathname(address.pathname))
    || !(error instanceof TypeError) || !/^Importing a module script failed\.?$/.test(error.message)) throw error

  const assets = new URL(import.meta.env.BASE_URL + 'assets/', location.origin)
  const link = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[as="script"][rel="preload"], link[as="script"][rel="modulepreload"]')).find(hint => {
    const url = new URL(hint.href)
    return url.origin === assets.origin && url.pathname.startsWith(assets.pathname)
      && /^ProjectDetail-[A-Za-z0-9_-]+\.js$/.test(url.pathname.slice(assets.pathname.length))
  })
  if (!link) throw error

  const abort = new AbortController()
  const stop = () => abort.abort()
  const leaveEvents = ['beforeunload', 'pagehide', 'zky:document-leaving']
  leaveEvents.forEach(event => window.addEventListener(event, stop, { once: true }))
  // Check whether the one failed same-origin script is really back. A stale
  // 404 or an HTML fallback stays on the existing manual recovery notice.
  const timer = window.setTimeout(stop, 4500)
  try {
    const fresh = new URL(link.href)
    fresh.searchParams.set('__zky_asset_retry', retry)
    const head = await fetch(fresh.href, {
      method: 'HEAD', cache: 'no-store', redirect: 'error', signal: abort.signal,
    })
    if (abort.signal.aborted || location.href !== address.href || !head.ok
      || !/\b(?:java|ecma)script\b/i.test(head.headers.get('content-type') ?? '')) throw error
    const imported: unknown = await import(/* @vite-ignore */ fresh.href)
    // Rollup may expose the entry namespace as a minified named export when
    // the physical chunk also shares code. Require the same route contract.
    const isDetail = (value: unknown): value is DetailModule => {
      if (!value || typeof value !== 'object') return false
      const part = value as Partial<DetailModule>
      return typeof part.default === 'function' && typeof part.findProjectDetail === 'function'
    }
    if (isDetail(imported)) return imported
    if (!imported || typeof imported !== 'object') throw error
    const entries = Object.values(imported).filter(isDetail)
    if (entries.length !== 1) throw error
    return entries[0]
  } catch {
    throw error
  } finally {
    window.clearTimeout(timer)
    leaveEvents.forEach(event => window.removeEventListener(event, stop))
  }
}

export function preloadProjectDetail() {
  loading ??= import('../../pages/ProjectDetail').catch(retryRecoveredWebKitModule).then(module => {
    if (!module?.default) throw markRouteAssetError(new Error('Project detail module failed to load'))
    return module
  })
  // React must read the same rejection if rendering this route really needs
  // the failed module. A prefetch alone never triggers a document reload.
  return loading
}

function LoadedProject({ slug }: { slug: string }) {
  // Keep reading the same promise after React resumes the suspended render.
  const { default: Detail } = use(preloadProjectDetail())
  return <Detail slug={slug} />
}

export function ProjectDetailRoute({ slug }: { slug: string }) {
  return (
    <Suspense fallback={slug === 'flexgalaxy-ai' ? <FlexDetailFirstPaint /> : (
      <div className="project-route-loading" role="status" style={{ minHeight: '100vh' }}>
        <ZkyLoadingMark className="site-route-loading__mark project-route-loading__mark" />
        <span className="project-route-loading__label">正在加载项目</span>
      </div>
    )}>
      <LoadedProject key={slug} slug={slug} />
    </Suspense>
  )
}
