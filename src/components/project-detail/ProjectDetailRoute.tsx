import { Suspense, use } from 'react'

type DetailModule = typeof import('../../pages/ProjectDetail')

let loading: Promise<DetailModule> | undefined

export function preloadProjectDetail() {
  loading ??= import('../../pages/ProjectDetail').catch(error => {
    loading = undefined
    throw error
  })
  return loading
}

function LoadedProject({ slug }: { slug: string }) {
  // Keep reading the same promise after React resumes the suspended render.
  const { default: Detail } = use(preloadProjectDetail())
  return <Detail slug={slug} />
}

export function ProjectDetailRoute({ slug }: { slug: string }) {
  return (
    <Suspense fallback={<div className="project-route-loading" role="status" style={{ minHeight: '100vh' }}>正在加载项目</div>}>
      <LoadedProject key={slug} slug={slug} />
    </Suspense>
  )
}
