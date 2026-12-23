import { Link } from 'react-router-dom'
import { PortfolioReturn } from '../components/project-detail/PortfolioReturn'
import { ProjectGalleryFigure, ProjectImageGallery, type GalleryImage } from '../components/project-detail/ProjectImageGallery'
import { ProjectRecommendations } from '../components/project-detail/ProjectRecommendations'
import { formatDetailText } from '../components/project-detail/detailText'
import type { PracticeProject } from '../data/practice'
import { projectBySlug, type Project } from '../data/site'
import { MovingImage, Reveal } from '../motion/Reveal'
import imageSizes from '../data/legacy-gallery-image-sizes.json'
import '../styles/project.css'

function StoryCopy({ label, children }: { label: string; children: string }) {
  return (
    <div className="case-story-copy">
      <Reveal className="eyebrow"><h2>{label}</h2></Reveal>
      <Reveal delay={.1}><p>{children}</p></Reveal>
    </div>
  )
}

function caseImage(id: string, src: string, alt: string): GalleryImage {
  const [width, height] = (imageSizes as Record<string, number[]>)[src] ?? [1600, 900]
  return { id, src, alt, width, height }
}

function CaseMedia({ images, layout }: { images: GalleryImage[]; layout: 'intro' | 'wide' | 'final' }) {
  return (
    <div className={`case-media case-media--${layout}`}>
      {images.map(image => (
        <ProjectGalleryFigure imageId={image.id} key={image.id} showPageNumber={false}>
          <MovingImage src={image.src} alt={image.alt} />
        </ProjectGalleryFigure>
      ))}
    </div>
  )
}

function NextProject({ project }: { project: Project }) {
  const next = projectBySlug.get(project.next ?? '')
  return (
    <section className={`case-next ${next ? '' : 'case-next--last'}`}>
      <div>
        <Reveal className="eyebrow"><h2>(04) Next project</h2></Reveal>
        {next && (
          <>
            <Reveal className="case-next-title" delay={.08}><Link className="display" to={`/work/${next.slug}`}>{next.title}</Link></Reveal>
            <Link className="case-next-image" to={`/work/${next.slug}`} aria-label={`Next project: ${next.title}`}>
              <MovingImage src={next.cover} />
            </Link>
          </>
        )}
      </div>
    </section>
  )
}

function PracticeDetail({ project }: { project: PracticeProject }) {
  const cover = {
    ...project.detailCover,
    id: 'cover',
    src: '/practice/' + project.layers[project.layers.length - 1][0],
    alt: formatDetailText(project.product),
  }

  return (
    <ProjectImageGallery images={[cover]}>
      <article className="case practice-detail">
        <section className="case-intro">
          <Reveal className="practice-label" immediate delay={.13} distance={19}><p>{project.year} · {cover.alt}</p></Reveal>
          <Reveal immediate delay={.22} distance={31}><h1>{formatDetailText(project.title)}</h1></Reveal>
          <Reveal className="case-summary" immediate delay={.3} distance={22}><p>{formatDetailText(project.description)}</p></Reveal>
        </section>
        <ProjectGalleryFigure imageId={cover.id} className="practice-detail__cover" coverSlug={project.slug}>
          <MovingImage src={cover.src} alt={cover.alt} className="case-hero" eager />
        </ProjectGalleryFigure>
        <div className="practice-detail__return">
          <PortfolioReturn className="practice-detail__portfolio-link ui-button-trigger" />
        </div>
        <ProjectRecommendations slug={project.slug} />
      </article>
    </ProjectImageGallery>
  )
}

export function ProjectPage({ project }: { project: Project | PracticeProject }) {
  if ('layers' in project) return <PracticeDetail project={project} />
  const details = [
    ['Client', project.client],
    ['Year', project.year],
    ['Role', project.role],
    ['Duration', project.duration],
  ]
  const cover = caseImage('cover', project.cover, project.title)
  const photos = project.images.map((src, index) => caseImage(`photo-${index + 1}`, src, `${project.title} · ${index + 1}`))
  return (
    <ProjectImageGallery images={[cover, ...photos]}>
      <article className="case">
        <section className="case-intro">
          <Reveal className="eyebrow" immediate delay={.13} distance={19}><p>{project.category}</p></Reveal>
          <Reveal immediate delay={.22} distance={31}><h1 className="display">{project.title}</h1></Reveal>
          <Reveal className="case-summary" immediate delay={.3} distance={22}><p>{project.description}</p></Reveal>
        </section>
        <ProjectGalleryFigure imageId={cover.id} showPageNumber={false} coverSlug={project.slug} eager>
          <MovingImage src={cover.src} alt={cover.alt} className="case-hero" eager />
        </ProjectGalleryFigure>
        <Reveal className="case-meta-shell">
          <dl className="case-meta">
            {details.map(([label, body]) => <div key={label}><dt>{label}</dt><dd>{body}</dd></div>)}
          </dl>
        </Reveal>
        <div className="case-story">
          <StoryCopy label="(01) Challenge">{project.challenge}</StoryCopy>
          <CaseMedia images={photos.slice(0, 3)} layout="intro" />
          <StoryCopy label="(02) Approach">{project.approach}</StoryCopy>
          <CaseMedia images={photos.slice(3, 5)} layout="wide" />
          <StoryCopy label="(03) Outcome">{project.outcome}</StoryCopy>
          <CaseMedia images={photos.slice(5)} layout="final" />
        </div>
        <NextProject project={project} />
      </article>
    </ProjectImageGallery>
  )
}
