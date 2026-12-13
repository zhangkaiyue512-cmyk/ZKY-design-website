type ProjectDetailEvent = { slug: string } & (
  | { type: 'page-view' }
  | { type: 'chapter-view'; chapterId: string }
  | { type: 'project-click'; targetSlug: string; available: boolean }
)

export function emitProjectDetailEvent(detail: ProjectDetailEvent) {
  window.dispatchEvent(new CustomEvent('portfolio:project-detail', { detail }))
}
