import { flexGalaxyIntro as project } from '../../data/project-details/flexgalaxy-intro'
import { FlexCoverPicture } from './FlexCoverPicture'
// The intro text is shared with the full page; use no browser-only components during Vite config evaluation.
export function FlexStaticDetail({ base }: { base: string }) {
  return (
    <article className="project-detail" data-project="flexgalaxy-ai" data-flex-detail-first-paint>
      <div className="detail-inset">
        <header className="detail-intro">
          <a className="detail-intro__back ui-button-trigger" href={base + 'portfolio/'}>← 返回作品集</a>
          <p className="detail-intro__category">{project.category}</p>
          <div className="detail-intro__layout">
            <h1 id="project-detail-title" lang="en" tabIndex={-1}>{project.title}</h1>
            <span className="brand-crosshair detail-intro__marker" aria-hidden="true">
              {['top', 'right', 'bottom', 'left'].map(arm =>
                <span className={'brand-crosshair__arm brand-crosshair__arm--' + arm} key={arm} />)}
            </span>
            <div className="detail-intro__copy">
              <p className="detail-intro__subtitle">{project.subtitle}</p>
              <p className="detail-intro__description">{project.introduction}</p>
            </div>
          </div>
          <dl className="detail-intro__attributes">
            {project.attributes.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </header>
        <figure className="project-gallery__figure">
          <figcaption className="project-gallery__number">01 / 34</figcaption>
          <div className="project-gallery__frame detail-cover"><FlexCoverPicture base={base} staticPicture /></div>
        </figure>
      </div>
    </article>
  )
}
