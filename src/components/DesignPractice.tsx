import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useHref, useLocation } from 'react-router-dom'
import { featuredEndYear, practiceProjects, type PracticeProject } from '../data/practice'
import { usePracticeTransition } from '../motion/usePracticeTransition'
import { CapabilityMarquee } from './CapabilityMarquee'
import { scrollToHomeSection } from './HomeNavigation'
import { CircularArrowButton } from './ui/CircularArrowButton'
import { ScrollButton } from './ui/ScrollButton'
import { PortfolioLink } from './portfolio/PortfolioLink'
import '../styles/practice.css'

function ExploreLink() {
  const { hash, pathname, search } = useLocation()
  const target = useHref({ pathname, search, hash: "#work" })
  return (
    <ScrollButton
      as="anchor"
      href={target}
      direction="down"
      label="SCROLL TO EXPLORE"
      iconSize={16}
      className="practice-explore notranslate"
      translate="no"
      onClick={event => {
        if (!event.button && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
          event.preventDefault()
          if (hash !== '#work') {
            window.history.replaceState(window.history.state, '', target)
          }
          scrollToHomeSection('#work')
        }
      }}
    />
  )
}

function PracticeCard({
  project,
  index,
  onDeckHover,
  loadCovers,
}: {
  project: PracticeProject
  index: number
  onDeckHover: (index: number | null) => void
  loadCovers: boolean
}) {
  const num = String(index + 1).padStart(2, '0')
  return (
    <Link
      className="practice-card"
      to={`/work/${project.slug}`}
      data-landed="false"
      data-index={index}
      style={{ '--card-i': index } as CSSProperties}
      aria-label={`${project.title} · ${project.product}`}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') onDeckHover(index)
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') onDeckHover(null)
      }}
    >
      <span className="practice-card__surface">
        <span className="practice-card__frame" aria-hidden="true">
          <strong className="notranslate" translate="no">{project.title}-{project.product}</strong>
        </span>
        <span className="practice-cover" data-project-cover={project.slug}>
          <span className="practice-cover__fit">
            <span className="practice-cover__zoom">
              {project.layers.map(([file, x, y, w, h], layer) => (
                <img
                  key={layer}
                  src={loadCovers ? '/practice/' + file : undefined}
                  alt=""
                  draggable={false}
                  loading="eager"
                  fetchPriority="low"
                  decoding="async"
                  style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%' }}
                />
              ))}
            </span>
          </span>
        </span>
        <CircularArrowButton as="span" className="practice-arrow" size={32} arrowSize={16} cardDriven />
        <span className="selected-overlay" aria-hidden="true">
          <span className="selected-badge">{num}</span>
          <CircularArrowButton as="span" className="selected-arrow-btn" size={44} arrowSize={18} cardDriven />
        </span>
      </span>
    </Link>
  )
}

function SelectedMeta({ project, index }: { project: PracticeProject; index: number }) {
  return (
    <Link
      className="selected-meta"
      to={`/work/${project.slug}`}
      data-landed="false"
      data-index={index}
      style={{ '--row': Math.floor(index / 2) * 2 + 2, '--card-i': index } as CSSProperties}
    >
      <span className="selected-meta__top">
        <strong className="selected-meta__title notranslate" translate="no">{project.title}-{project.product}</strong>
        <span className="selected-meta__aside">
          <span className="selected-meta__product">{project.product}</span>
          <span className="selected-meta__year">{featuredEndYear(project)}</span>
        </span>
      </span>
      <span className="selected-meta__desc">{project.description}</span>
    </Link>
  )
}

export function DesignPractice() {
  const region = useRef<HTMLDivElement>(null)
  const cardsWrap = useRef<HTMLDivElement>(null)
  usePracticeTransition(region)

  const [loadCovers, setLoadCovers] = useState(false);
  // The deck is below the hero. Let the portrait take the first request slots,
  // but hand priority back to the deck immediately on fast scroll/deep links.
  useEffect(() => {
    const deck = region.current?.querySelector('.practice-deck');
    const portrait = document.querySelector<HTMLImageElement>('img.hero-portrait');
    if (!deck || !portrait) { setLoadCovers(true); return; }
    let frame = 0;
    const start = () => setLoadCovers(true);
    const afterPortrait = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(start);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
    }, { rootMargin: '450px 0px' });
    observer.observe(deck);
    if (portrait.complete && portrait.naturalWidth) afterPortrait();
    else {
      portrait.addEventListener('load', afterPortrait);
      portrait.addEventListener('error', afterPortrait);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      portrait.removeEventListener('load', afterPortrait);
      portrait.removeEventListener('error', afterPortrait);
    };
  }, []);

  useEffect(() => {
    if (!loadCovers) return;
    region.current?.querySelectorAll<HTMLImageElement>('.practice-cover img').forEach(img => {
      img.decode?.().catch(() => {});
    });
  }, [loadCovers]);

  const handleDeckHover = (index: number | null) => {
    const el = cardsWrap.current
    if (!el) return
    if (index === null) delete el.dataset.hoverIndex
    else el.dataset.hoverIndex = String(index)
  }

  return (
    <div ref={region} id="practice" className="practice" lang="zh-CN">
      <section className="practice-intro" aria-labelledby="practice-title">
        <div className="practice-copy">
          <p className="practice-label notranslate" translate="no">（02）DESIGN IN PRACTICE</p>
          <h2 id="practice-title">复杂业务<wbr />设计落地</h2>
          <p>聚焦企业级产品、复杂业务系统与 AI 智能交互，从真实业务场景出发，探索更高效的产品体验。</p>
          <p>从业务理解到原型验证，将复杂需求转化为清晰、可用、可落地的设计方案。</p>
        </div>
        <div className="practice-deck" aria-hidden="true" />
        <ExploreLink />
      </section>
      <CapabilityMarquee />
      <section className="practice-arrival" id="work" aria-labelledby="selected-title">
        <header className="work-title">
          <p className="practice-label notranslate" translate="no">（03）SELECTED PROJECTS</p>
          <h2 id="selected-title">精选项目</h2>
        </header>
        <div className="practice-slots">
          {practiceProjects.map((project, index) => (
            <Fragment key={project.slug}>
              <div style={{ '--row': Math.floor(index / 2) * 2 + 1 } as CSSProperties} aria-hidden="true" />
              <SelectedMeta project={project} index={index} />
            </Fragment>
          ))}
        </div>
        <div className="selected-actions">
          <PortfolioLink className="selected-more" label="查看更多" iconClassName="selected-more__icon" landed={false} />
        </div>
        <div ref={cardsWrap} className="practice-cards">
          {practiceProjects.map((project, index) => (
            <PracticeCard key={project.slug} project={project} index={index} onDeckHover={handleDeckHover} loadCovers={loadCovers} />
          ))}
        </div>
      </section>
    </div>
  )
}
