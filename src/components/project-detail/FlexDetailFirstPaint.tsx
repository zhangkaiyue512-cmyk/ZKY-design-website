import { flexGalaxyIntro } from '../../data/project-details/flexgalaxy-intro'
import { chapterNumber } from '../../data/project-details/types'
import { ProjectIntro } from './ProjectIntro'

import { FlexCoverPicture } from './FlexCoverPicture'

export function FlexDetailFirstPaint({ base = import.meta.env.BASE_URL }: { base?: string }) {
  return (
    <article className="project-detail" data-project="flexgalaxy-ai" data-flex-detail-first-paint>
      <div className="detail-inset">
        <ProjectIntro project={flexGalaxyIntro} alreadyVisible />
        <figure className="project-gallery__figure">
          <figcaption className="project-gallery__number">{chapterNumber(0)} / 34</figcaption>
          <div className="project-gallery__frame detail-cover">
            <FlexCoverPicture base={base} />
          </div>
        </figure>
      </div>
    </article>
  )
}
