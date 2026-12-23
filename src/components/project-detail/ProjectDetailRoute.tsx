import { Suspense, use } from 'react'
import { ZkyLoadingMark } from '../../motion/ZkyLoadingMark'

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
    <Suspense fallback={
      <div className="project-route-loading" role="status" style={{ minHeight: '100vh' }}>
        <ZkyLoadingMark className="site-route-loading__mark project-route-loading__mark" />
        <span className="project-route-loading__label">正在加载项目</span>
      </div>
    }>
      <LoadedProject key={slug} slug={slug} />
    </Suspense>
  )
}
