import { Suspense, use } from 'react'

type DetailModule = typeof import('../../pages/ProjectDetail')

let ready: DetailModule | undefined
let loading: Promise<DetailModule> | undefined

export function preloadProjectDetail() {
  loading ??= import('../../pages/ProjectDetail').then(module => {
    ready = module
    return ready
  }, error => {
    loading = undefined
    throw error
  })
  return loading
}

function LoadedProject({ slug }: { slug: string }) {
  const { default: Detail } = ready ?? use(preloadProjectDetail())
  return <Detail slug={slug} />
}

export function ProjectDetailRoute({ slug }: { slug: string }) {
  return (
    <Suspense fallback={<p className="not-found" role="status">正在加载项目</p>}>
      <LoadedProject key={slug} slug={slug} />
    </Suspense>
  )
}
