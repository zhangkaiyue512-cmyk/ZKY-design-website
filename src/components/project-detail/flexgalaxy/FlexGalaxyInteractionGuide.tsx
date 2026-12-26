import { openGalleryDialog, closeGalleryDialog } from '../galleryDialog'
import { useNearArtwork } from '../useNearArtwork'
import { createContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { GalleryPreviewControls, mobilePreviewQuery, useGalleryPreviewControlsDock } from '../ProjectImageGallery'
import { BATCH_ENTRY_STEPS } from './batchEntryData'
import { VISUAL_REUSE_STEPS } from './visualReuseData'
import './flexgalaxy-interaction-guide.css'

// Keep the same real controls below the inline artboard and in the gallery dock.
export const SiteContextInlineDock = createContext<HTMLDivElement | null>(null)
export function SiteContextInlineGuide({ children }: { children: ReactNode }) {
  const [dock, setDock] = useState<HTMLDivElement | null>(null)
  return <SiteContextInlineDock.Provider value={dock}>
    <div className="detail-story__guided-artwork" data-avoid-floating-controls>{children}<div ref={setDock} /></div>
  </SiteContextInlineDock.Provider>
}

const guideAssets = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/guides`
export const flexGalaxyReplayThumb = (board: '09' | '12' | '14' | '15' | '26' | '28' | '29' | '31' | '32' | '33') => `${guideAssets}/replay-${board}.webp`
const mapFolderGuideAssets = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/map-folders`

const authingThemeAssets = `${import.meta.env.BASE_URL}project-details/authing/theme`

const AUTHING_THEME_STEPS: readonly GuideStepItem[] = [
  { key: 'dark', title: '切换深色', description: '点击画面左侧齿轮', src: `${authingThemeAssets}/guide-dark.webp`, crop: 'cover' },
  { key: 'light', title: '切回浅色', description: '点击画面右侧齿轮', src: `${authingThemeAssets}/guide-light.webp`, crop: 'cover' },
]

export type FlexGalaxyGuideVariant = 'site-context' | 'map-folders' | 'batch-entry' | 'visual-reuse' | 'dispatch' | 'navigation-motion' | 'authing-theme'

export interface GuideStepItem {
  key: string
  title: string
  description: string
  src?: string
  crop?: string
  disabled?: boolean
}

const SITE_CONTEXT_STEPS: readonly GuideStepItem[] = [
  { key: 'selector', title: '选择仓库', description: '打开场地选择器', src: `${guideAssets}/site-context-selector.png`, crop: 'selector' },
  { key: 'warehouse', title: '切换场地', description: '选择目标仓库', src: `${guideAssets}/site-context-selector.png`, crop: 'warehouse' },
  { key: 'results', title: '查看结果', description: '查看新仓数据', src: `${guideAssets}/site-context-results.png`, crop: 'results' },
]

const MAP_FOLDER_STEPS: readonly GuideStepItem[] = [
  { key: 'mf-switch', title: '切换地图夹', description: '切到高位存储区', src: `${mapFolderGuideAssets}/guide-step-1.webp`, crop: 'cover' },
  { key: 'mf-menu', title: '展开操作菜单', description: '悬浮后点击更多', src: `${mapFolderGuideAssets}/guide-step-2.webp`, crop: 'cover' },
  { key: 'mf-sort', title: '上移地图夹', description: '将 F2 上移一位', src: `${mapFolderGuideAssets}/guide-step-3.webp`, crop: 'cover' },
]

const DISPATCH_STEPS: readonly GuideStepItem[] = [
  { key: 'track', title: '设备追踪', description: '查看设备状态', src: `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/dispatch/guide-1.webp`, crop: 'cover' },
  { key: 'detect', title: '异常感知', description: '查看故障通知', src: `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/dispatch/guide-2.webp`, crop: 'cover' },
  { key: 'impact', title: '影响判断', description: '查看关联任务', src: `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/dispatch/guide-3.webp`, crop: 'cover' },
  { key: 'assign', title: '任务改派', description: '确认推荐后改派', src: `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/dispatch/guide-4.webp`, crop: 'cover' },
]

const NAVIGATION_MOTION_STEPS: readonly GuideStepItem[] = [
  { key: 'compare', title: '路径对比', description: '对比前后路径', src: `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/nav-restructure/guide-compare.jpg`, crop: 'cover' },
  { key: 'collapse', title: '侧栏收展', description: '切换侧栏状态', src: `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/nav-restructure/guide-navigation.jpg`, crop: 'cover' },
]

function getGuideConfig(variant: FlexGalaxyGuideVariant): { steps: readonly GuideStepItem[]; label: string } {
  switch (variant) {
    case 'authing-theme':
      return { steps: AUTHING_THEME_STEPS, label: '主题切换交互提示' }
    case 'navigation-motion':
      return { steps: NAVIGATION_MOTION_STEPS, label: '重组导航演示说明' }
    case 'dispatch':
      return { steps: DISPATCH_STEPS, label: '实时调度交互提示' }
    case 'map-folders':
      return { steps: MAP_FOLDER_STEPS, label: '地图夹交互引导' }
    case 'batch-entry':
      return { steps: BATCH_ENTRY_STEPS, label: '高效录入交互提示' }
    case 'visual-reuse':
      return { steps: VISUAL_REUSE_STEPS, label: '可视化复用交互提示' }
    default:
      return { steps: SITE_CONTEXT_STEPS, label: '统一选仓操作步骤' }
  }
}

function GuideThumbnail({ src, crop, index }: { src?: string; crop?: string; index: number }) {
  const node = useRef<HTMLDivElement>(null)
  const ready = useNearArtwork(node, !!src?.includes('/flexgalaxy-ai/'))
  return <div ref={node} className={`fg-interaction-guide__thumbnail${src ? '' : ' fg-interaction-guide__thumbnail--number'}`} aria-hidden="true">
    {src && <div className="fg-interaction-guide__crop" data-crop={crop}>
      {ready && <img src={src} alt="" loading="lazy" decoding="async" />}
    </div>}
    <span className="fg-interaction-guide__number">{index + 1}</span>
  </div>
}

function ReplayCard({ title, description, run }: Pick<GuideStepItem, 'title' | 'description'> & { run: () => void }) {
  return <li className="fg-interaction-guide__step fg-interaction-guide__step--interactive" data-replay-card>
    <button type="button" className="fg-interaction-guide__step-button fg-interaction-guide__replay-button" aria-label={title.startsWith('重播') ? title : `重播 · ${title}`} title={description} onClick={run}>
      <span className="fg-interaction-guide__thumbnail fg-interaction-guide__replay-square" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 2.8v3.7h3.7M3.2 6a5 5 0 1 1 .1 4.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      </span>
      <span className="fg-interaction-guide__title">重播</span>
    </button>
  </li>
}

export interface GuideClickCue { index: number; time: number }

export interface FlexGalaxyInteractionGuideProps {
  config?: { id: string; label: string; steps: readonly GuideStepItem[]; singleLineCopy?: boolean; mistakeOnly?: boolean; compactInline?: boolean }
  variant?: FlexGalaxyGuideVariant
  activeStep?: number
  onSelectStep?: (index: number) => void
  hotspotFlashId?: number
  stepCue?: GuideClickCue
  pending?: boolean
  completed?: boolean
  onReplay?: () => void
}

export function FlexGalaxyInteractionGuide({
  config,
  variant = 'site-context',
  activeStep,
  onSelectStep,
  hotspotFlashId = 0,
  stepCue,
  pending = false,
  completed = false,
  onReplay,
}: FlexGalaxyInteractionGuideProps) {
  const { steps, label } = config ?? getGuideConfig(variant)
  const isInteractive = typeof onSelectStep === 'function'
  const isVideo = !config && variant === 'navigation-motion'
  const showSelectedStep = variant !== 'batch-entry' && !config?.mistakeOnly
  const [localCue, setLocalCue] = useState<GuideClickCue>()
  const cue = config?.mistakeOnly ? stepCue : stepCue && (!localCue || stepCue.time > localCue.time) ? stepCue : localCue

  const actionCount = steps.filter(step => step.key !== 'replay').length
  const replaySteps = onSelectStep ? steps.length - actionCount : 0
  const hasReplay = Boolean(onReplay || replaySteps)
  const previewDock = useGalleryPreviewControlsDock()
  const mobileSheet = Boolean(previewDock || config?.compactInline) && isInteractive && (actionCount > 2 || (actionCount > 1 && hasReplay))
  const [compact, setCompact] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const sheet = useRef<HTMLDialogElement>(null)
  const sheetId = useId()
  useEffect(() => {
    if (!mobileSheet) {
      closeGalleryDialog(sheet.current)
      setSheetOpen(false)
      setCompact(false)
      return
    }
    const query = matchMedia(mobilePreviewQuery)
    const update = () => {
      if (sheet.current?.hasAttribute('open')) {
        closeGalleryDialog(sheet.current)
        setSheetOpen(false)
      }
      setCompact(query.matches)
    }
    update()
    query.addEventListener('change', update)
    return () => {
      query.removeEventListener('change', update)
    }
  }, [mobileSheet])
  const openSheet = () => {
    if (!sheet.current) return
    if (sheet.current.hasAttribute('open')) { closeGalleryDialog(sheet.current); return }
    openGalleryDialog(sheet.current)
    sheet.current.querySelector<HTMLButtonElement>('.fg-interaction-guide__sheet-heading button')?.focus({ preventScroll: true })
    setSheetOpen(true)
  }
  const choose = (index: number) => {
    if (sheet.current?.hasAttribute('open')) closeGalleryDialog(sheet.current)
    if (variant !== 'batch-entry') setLocalCue({ index, time: performance.now() })
    onSelectStep?.(index)
  }

  const visibleReplayCount = compact ? 0 : replaySteps + Number(Boolean(onReplay))
  const visibleActionCount = steps.length - replaySteps
  const stepList = (
    <ol className="fg-interaction-guide__steps" role="list"
      data-step-count={visibleActionCount}
      data-total-count={visibleActionCount + visibleReplayCount}
      data-has-replay={visibleReplayCount > 0 ? 'true' : undefined}>
        {steps.map(({ key, title, description, src, crop, disabled }, index) => {
          if (onSelectStep && key === 'replay') {
            return compact ? null : <ReplayCard key={key} title={title} description={description} run={() => onSelectStep(index)} />
          }
          const isActive = (isInteractive || variant === 'dispatch') && activeStep === index
          const inner = (
            <>
              <GuideThumbnail src={src} crop={key === 'replay' ? 'full-board' : crop} index={index} />
              <div className="fg-interaction-guide__copy">
                <p className="fg-interaction-guide__title">{title}</p>
                <p className="fg-interaction-guide__description">{description}</p>
              </div>
            </>
          )

          if (isInteractive) {
            return (
              <li
                className="fg-interaction-guide__step fg-interaction-guide__step--interactive"
                key={key}
                data-active={showSelectedStep && isActive ? 'true' : 'false'}
                data-completed={variant === 'dispatch' && completed && index === steps.length - 1 ? true : undefined}
              >
                <button
                  type="button"
                  className="fg-interaction-guide__step-button"
                  disabled={disabled}
                  aria-pressed={!config && showSelectedStep ? isActive : undefined}
                  data-testid={config ? undefined : `fg-guide-step-${index + 1}`}
                  onClick={() => choose(index)}
                >
                  {inner}
                  {((hotspotFlashId > 0 && isActive) || cue?.index === index) && (
                    <span
                      key={`guide-hs-${key}-${hotspotFlashId}-${cue?.time ?? 0}`}
                      className={`fg-interaction-guide__hotspot-flash${config?.mistakeOnly ? ' project-hotspot-feedback project-hotspot-feedback--exact' : ''}`}
                      data-testid={`fg-guide-hotspot-flash-${index + 1}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            )
          }

          return (
            <li className="fg-interaction-guide__step" key={key}
              data-active={variant === 'dispatch' ? isActive : undefined}
              data-completed={variant === 'dispatch' && completed && index === steps.length - 1 ? true : undefined}
              aria-current={isActive ? 'step' : undefined}
            >
              {inner}
            </li>
          )
        })}
        {onReplay && !compact && <ReplayCard
          title={variant === 'navigation-motion' ? '重播导航演示' : '重播'}
          description={variant === 'navigation-motion' ? '从头重看导航收展' : '重新演示实时调度'}
          run={onReplay}
        />}
    </ol>
  )

  return (
    <GalleryPreviewControls>
      <aside
        className={`fg-interaction-guide${isInteractive ? ' fg-interaction-guide--interactive' : ''}${compact ? ' fg-interaction-guide--compact-entry' : ''}`}
        aria-label={label}
        aria-hidden={pending || undefined}
        data-pending={pending || undefined}
        data-single-line-copy={config?.singleLineCopy || undefined}
        data-mistake-only={config?.mistakeOnly || undefined}
        data-testid={config ? `project-interaction-guide-${config.id}` : `fg-interaction-guide-${variant}`}
      >
        {compact ? <>
          <div className="fg-interaction-guide__mobile-actions" data-has-replay={hasReplay ? 'true' : undefined}>
          <button type="button" className="fg-interaction-guide__sheet-trigger"
            aria-haspopup="dialog" aria-controls={sheetId} aria-expanded={sheetOpen} onClick={openSheet}>
            <img src={`${guideAssets}/cursor-arrow-rays.svg`} alt="" />
            <span>试试交互 · {actionCount} 项</span>
            <span className="fg-interaction-guide__sheet-chevron" aria-hidden="true" />
            {!sheetOpen && ((config?.mistakeOnly && cue) || (variant === 'batch-entry' && hotspotFlashId > 0)) && <span key={cue?.time ?? hotspotFlashId} className="fg-interaction-guide__hotspot-flash project-hotspot-feedback project-hotspot-feedback--exact" data-testid="fg-guide-mobile-hotspot-flash" aria-hidden="true" />}
          </button>
          {hasReplay && (
            <ol className="fg-interaction-guide__mobile-replay" role="list">
              {steps.map((step, index) => step.key === 'replay' && onSelectStep &&
                <ReplayCard key={step.key} title={step.title} description={step.description} run={() => onSelectStep(index)} />)}
              {onReplay && <ReplayCard title="重播" description="从头看一次" run={onReplay} />}
            </ol>
          )}
          </div>
          <dialog ref={sheet} id={sheetId} className="fg-interaction-guide__sheet"
            aria-labelledby={`${sheetId}-title`} onClose={() => setSheetOpen(false)}
            onKeyDown={event => {
              event.stopPropagation()
              if (event.key === 'Escape') {
                event.preventDefault()
                closeGalleryDialog(sheet.current)
              }
            }} onCancel={event => {
              event.preventDefault()
              event.stopPropagation()
              closeGalleryDialog(sheet.current)
            }}
            onClick={event => { if (event.target === event.currentTarget) closeGalleryDialog(sheet.current) }}>
            <header className="fg-interaction-guide__sheet-heading">
              <h3 id={`${sheetId}-title`}>试试交互</h3>
              <button type="button" autoFocus aria-label="关闭交互提示" onClick={() => closeGalleryDialog(sheet.current)}>×</button>
            </header>
            {stepList}
          </dialog>
        </> : <>
          <p className="fg-interaction-guide__label">
            {isVideo ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M5 3.5 12 8l-7 4.5v-9Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              </svg>
            ) : <img src={`${guideAssets}/cursor-arrow-rays.svg`} alt="" />}
            交互提示
          </p>
          {stepList}
        </>}
      </aside>
    </GalleryPreviewControls>
  )
}
