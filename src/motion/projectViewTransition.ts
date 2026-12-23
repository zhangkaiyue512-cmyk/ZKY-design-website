import { flushSync } from 'react-dom'
import { preloadProjectDetail } from '../components/project-detail/ProjectDetailRoute'
import { projectDetailSlug } from '../data/project-details/routes'

export function usesProjectViewTransition(from: string, to: string) {
  if (from === to) return false
  const isEntry = (path: string) => path === '/' || /^\/portfolio\/?$/.test(path)
  const fromProject = projectDetailSlug(from)
  const toProject = projectDetailSlug(to)
  return !!(fromProject && (toProject || isEntry(to)) || toProject && isEntry(from))
}

export async function prepareProjectDestination(pathname: string, signal: AbortSignal, maxWaitMs = 500) {
  const slug = projectDetailSlug(pathname)
  if (!slug) return true
  if (signal.aborted) return false

  let finishWaiting: () => void = () => {}
  let timer = 0
  let timedOut = false
  let moduleReady = false
  const deadline = new Promise<void>(resolve => {
    finishWaiting = () => resolve()
    timer = window.setTimeout(() => {
      timedOut = true
      resolve()
    }, maxWaitMs)
    signal.addEventListener('abort', finishWaiting, { once: true })
  })
  const assets = preloadProjectDetail().then(async ({ findProjectDetail }) => {
    const project = findProjectDetail(slug)
    moduleReady = project !== undefined
    if (!project || signal.aborted || timedOut) return

    const image = new Image()
    image.fetchPriority = 'high'
    image.src = project.cover.src
    try {
      await Promise.all([image.decode(), document.fonts.load('500 24px "Project SC"', project.subtitle)])
    } catch {
      // The route still opens if the image or font cannot be fetched.
    }
  })
  try {
    await Promise.race([assets, deadline])
    return moduleReady
  } finally {
    window.clearTimeout(timer)
    signal.removeEventListener('abort', finishWaiting)
  }
}

function visibleCover(element: HTMLElement) {
  const box = element.getBoundingClientRect()
  return box.right > 0 && box.left < innerWidth && box.bottom > 0 && box.top < innerHeight && box.width > 0
}

function findCover(slug: string, preferred: HTMLElement | null = null) {
  if (preferred?.isConnected && preferred.dataset.projectCover === slug && visibleCover(preferred)) return preferred
  return Array.from(document.querySelectorAll<HTMLElement>(`[data-project-cover="${CSS.escape(slug)}"]`)).find(visibleCover)
}

export function startProjectViewTransition(from: string, to: string, preferred: HTMLElement | null, swap: () => void) {
  const fromSlug = projectDetailSlug(from)
  const toSlug = projectDetailSlug(to)
  const before = findCover(fromSlug ?? toSlug!, preferred)
  let after: HTMLElement | undefined
  const name = 'project-cover'
  if (before) before.style.viewTransitionName = name

  const root = document.documentElement
  root.dataset.projectTransition = 'true'
  const cleanup = () => {
    before?.style.removeProperty('view-transition-name')
    after?.style.removeProperty('view-transition-name')
    delete root.dataset.projectTransition
  }
  let transition: ViewTransition
  try {
    transition = document.startViewTransition(() => {
      before?.style.removeProperty('view-transition-name')
      flushSync(swap)
      after = before ? findCover(toSlug ?? fromSlug!) : undefined
      if (after) after.style.viewTransitionName = name
    })
  } catch (error) {
    cleanup()
    throw error
  }
  void transition.ready.catch(() => {})
  void transition.finished.then(cleanup, cleanup)
  return transition
}
