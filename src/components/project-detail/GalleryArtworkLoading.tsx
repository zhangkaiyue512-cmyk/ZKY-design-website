import { useState } from 'react'

/** Shared feedback for media that has not yet painted in the preview. */
export function GalleryArtworkLoading({ failed = false, poster }: { failed?: boolean; poster?: string }) {
  const [posterReady, setPosterReady] = useState(false)
  if (failed) return <span className="project-gallery__opening-image project-gallery__opening-image--failed" role="status">图片加载失败</span>
  return <span className="project-gallery__opening-image" data-first-frame={posterReady || undefined} role="status">
    {poster && <img className="project-gallery__first-frame" src={poster} alt="" aria-hidden="true"
      fetchPriority="high" width={1152} height={648} draggable={false}
      onLoad={event => setPosterReady(event.currentTarget.naturalWidth > 0)} />}
    <span className="project-gallery__opening-image-label">
      <span className="project-gallery__opening-image-lattice" aria-hidden="true"><i /><i /><i /><i /></span>
      加载中
    </span>
  </span>
}
