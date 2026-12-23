import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  DUPLICATE_COMBO_CARD,
  INITIAL_COMBO_CARDS,
  INITIAL_DEVICE_TYPES,
  VR_NATIVE_HEIGHT,
  VR_NATIVE_SCALE,
  VR_NATIVE_WIDTH,
  VR_STAGE_WIDTH,
  VR_TIMINGS,
  visualReuseAsset,
  type CombinationCardItem,
  type VisualReuseStepIndex,
} from './visualReuseData'
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'
import { GalleryArtworkLoading } from '../GalleryArtworkLoading'
import { useInitialArtworkLayers, useProgressiveArtwork } from '../useProgressiveArtwork'
import { flexVisualReuseFirstFrame } from '../galleryFirstFrames'
import './visual-reuse.css'

type DuplicateFlowState = 'idle' | 'loading' | 'done'
type ToastState = 'hidden' | 'entering' | 'visible' | 'exiting'

export interface FlexGalaxyVisualReuseShowcaseProps {
  className?: string
  posterSrc?: string
  commandStep?: VisualReuseStepIndex | null
  commandSeq?: number
  onStepChange?: (step: VisualReuseStepIndex) => void
}

/** Authentic Arco Icons exported from Figma 11066:56435 */
function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M5.60214 5.60214V1.27344H6.62066V5.60214H10.9494V6.62066H6.62066V10.9494H5.60214V6.62066H1.27344V5.60214H5.60214Z" fillRule="evenodd" clipRule="evenodd" fill="currentColor" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg width="16" height="16" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M8.65647 3.05559H11.2028V4.07411H10.1842V10.6945C10.1842 10.9757 9.95625 11.2037 9.67498 11.2037H2.54536C2.2641 11.2037 2.0361 10.9757 2.0361 10.6945V4.07411H1.01758V3.05559H3.56387V1.52781C3.56387 1.24656 3.79188 1.01855 4.07313 1.01855H8.14721C8.42847 1.01855 8.65647 1.24656 8.65647 1.52781V3.05559ZM9.16573 4.07411H3.05462V10.1852H9.16573V4.07411ZM4.58239 2.03707V3.05559H7.63795V2.03707H4.58239Z" fill="currentColor" />
    </svg>
  )
}

function IconMoreVertical() {
  return (
    <svg width="16" height="16" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M6.87543 1.52734H5.34766V3.05512H6.87543V1.52734ZM6.87543 5.34679H5.34766V6.87457H6.87543V5.34679ZM6.87543 9.16623H5.34766V10.694H6.87543V9.16623Z" fillRule="evenodd" clipRule="evenodd" fill="currentColor" />
    </svg>
  )
}

function IconSearch() {
  return (
    <svg width="14" height="14" viewBox="0 0 11 11" fill="none" aria-hidden="true">
      <path d="M8.03407 7.40488L9.94245 9.31325L9.31228 9.94342L7.4039 8.03505C6.71772 8.58403 5.8475 8.91244 4.90104 8.91244C2.68729 8.91244 0.890625 7.11577 0.890625 4.90202C0.890625 2.68827 2.68729 0.891602 4.90104 0.891602C7.11479 0.891602 8.91146 2.68827 8.91146 4.90202C8.91146 5.84848 8.58305 6.71869 8.03407 7.40488ZM7.14006 7.07424C7.68494 6.51269 8.02026 5.7467 8.02026 4.90202C8.02026 3.17865 6.62441 1.78281 4.90104 1.78281C3.17768 1.78281 1.78183 3.17865 1.78183 4.90202C1.78183 6.62538 3.17768 8.02123 4.90104 8.02123C5.74572 8.02123 6.51171 7.68592 7.07326 7.14103L7.14006 7.07424Z" fill="currentColor" />
    </svg>
  )
}

function IconFilter() {
  return (
    <svg width="14" height="14" viewBox="0 0 11 11" fill="none" aria-hidden="true">
      <path d="M1.33594 2.00488L4.54427 5.7519V8.56512L6.14844 9.35731V5.7519L9.35677 2.00488H1.33594Z" strokeWidth="0.95" strokeLinejoin="round" stroke="currentColor" />
    </svg>
  )
}

function IconApps() {
  return (
    <svg width="16" height="16" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M1.7827 1.27344C1.50144 1.27344 1.27344 1.50144 1.27344 1.7827V5.09288C1.27344 5.37414 1.50144 5.60214 1.7827 5.60214H5.09288C5.37414 5.60214 5.60214 5.37414 5.60214 5.09288V1.7827C5.60214 1.50144 5.37414 1.27344 5.09288 1.27344H1.7827ZM2.29196 4.58362V2.29196H4.58362V4.58362H2.29196ZM7.12992 1.27344C6.84866 1.27344 6.62066 1.50144 6.62066 1.7827V5.09288C6.62066 5.37414 6.84866 5.60214 7.12992 5.60214H10.4401C10.7214 5.60214 10.9494 5.37414 10.9494 5.09288V1.7827C10.9494 1.50144 10.7214 1.27344 10.4401 1.27344H7.12992ZM7.63918 4.58362V2.29196H9.93085V4.58362H7.63918ZM1.27344 7.12992C1.27344 6.84866 1.50144 6.62066 1.7827 6.62066H5.09288C5.37414 6.62066 5.60214 6.84866 5.60214 7.12992V10.4401C5.60214 10.7214 5.37414 10.9494 5.09288 10.9494H1.7827C1.50144 10.9494 1.27344 10.7214 1.27344 10.4401V7.12992ZM2.29196 7.63918V9.93085H4.58362V7.63918H2.29196ZM7.12992 6.62066C6.84866 6.62066 6.62066 6.84866 6.62066 7.12992V10.4401C6.62066 10.7214 6.84866 10.9494 7.12992 10.9494H10.4401C10.7214 10.9494 10.9494 10.7214 10.9494 10.4401V7.12992C10.9494 6.84866 10.7214 6.62066 10.4401 6.62066H7.12992ZM7.63918 9.93085V7.63918H9.93085V9.93085H7.63918Z" fillRule="evenodd" clipRule="evenodd" fill="#165DFF" />
    </svg>
  )
}

function IconList() {
  return (
    <svg width="16" height="16" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M2.29196 3.56442H1.27344V2.5459H2.29196V3.56442ZM10.9494 3.56442H3.31047V2.5459H10.9494V3.56442ZM2.29196 6.61997H1.27344V5.60145H2.29196V6.61997ZM10.9494 6.61997H3.31047V5.60145H10.9494V6.61997ZM2.29196 9.67553H1.27344V8.65701H2.29196V9.67553ZM10.9494 9.67553H3.31047V8.65701H10.9494V9.67553Z" fillRule="evenodd" clipRule="evenodd" fill="#4E5969" />
    </svg>
  )
}

function IconChevronDown() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.8 4.4L6 7.6L9.2 4.4" stroke="#4E5969" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconLoadingArco() {
  return (
    <svg className="fg-vr-btn-spinner" width="14" height="14" viewBox="0 0 11 11" fill="none" aria-hidden="true">
      <path
        d="M5.34664 1.78281C3.37785 1.78281 1.78183 3.37883 1.78183 5.34762C1.78183 7.31641 3.37785 8.91243 5.34664 8.91243C7.31544 8.91243 8.91146 7.31641 8.91146 5.34762H9.80266C9.80266 7.80861 7.80763 9.80364 5.34664 9.80364C2.88565 9.80364 0.890625 7.80861 0.890625 5.34762C0.890625 2.88663 2.88565 0.891602 5.34664 0.891602V1.78281Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
    </svg>
  )
}

function IconSuccessCheckAnimated() {
  return (
    <svg className="fg-vr-toast-icon" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" fill="#00B42A" />
      <path
        className="fg-vr-toast-checkpath"
        pathLength={1}
        d="M6.2 10.2L8.9 12.9L14.1 7.6"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const FlexGalaxyVisualReuseShowcase: React.FC<FlexGalaxyVisualReuseShowcaseProps> = ({
  className,
  commandStep = null,
  commandSeq = 0,
  onStepChange,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const gridScrollRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})
  const prevRectsRef = useRef<Record<string, { left: number; top: number }> | null>(null)
  const timersRef = useRef<number[]>([])
  const flipRafRef = useRef<number | null>(null)
  const flipNodesRef = useRef<HTMLElement[]>([])
  const artboardRef = useRef<HTMLDivElement>(null)
  const layers = useInitialArtworkLayers(artboardRef, '.fg-vr-backdrop')
  const backdrop = useProgressiveArtwork(visualReuseAsset('slide-bg-continuous-2x.webp'),
    visualReuseAsset('slide-bg-continuous-1600.webp'), layers === 'ready')
  const flowStateRef = useRef<DuplicateFlowState>('idle')
  const onStepChangeRef = useRef(onStepChange)
  onStepChangeRef.current = onStepChange

  const [stageScale, setStageScale] = useState<number>(0.6)
  const [flowState, setFlowState] = useState<DuplicateFlowState>('idle')
  const [toastState, setToastState] = useState<ToastState>('hidden')
  const [toastSeq, setToastSeq] = useState(0)
  const [isPreviewBtnHover, setIsPreviewBtnHover] = useState(false)
  const [cards, setCards] = useState<CombinationCardItem[]>(() => [...INITIAL_COMBO_CARDS])

  flowStateRef.current = flowState

  const totalCount = flowState === 'done' ? 44 : 43
  const swiftCount = flowState === 'done' ? 9 : 8
  const duplicateButtonRef = useRef<HTMLButtonElement | null>(null)
  const hotspot = useProjectHotspotFeedback({ matchTransformedRadii: true, trackDuringHint: true })
  const handleGuideClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (flowStateRef.current !== 'idle') return
    const button = duplicateButtonRef.current
    if (!button || button.disabled || !(event.target instanceof Node) || button.contains(event.target)) return
    const grid = gridScrollRef.current
    if (grid) {
      const view = grid.getBoundingClientRect()
      const target = button.getBoundingClientRect()
      const scale = grid.clientHeight > 0 ? view.height / grid.clientHeight : 1
      if (target.top < view.top || target.bottom > view.bottom) {
        grid.scrollTop += (target.top - view.top - view.height / 2 + target.height / 2) / (scale || 1)
      }
    }
    hotspot.hint(event.currentTarget, event.currentTarget, '[data-testid="fg-vr-duplicate-btn"]')
  }

  const clearFlipStyles = useCallback(() => {
    for (const el of flipNodesRef.current) {
      el.style.transition = ''
      el.style.transform = ''
    }
    flipNodesRef.current = []
  }, [])

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
    if (flipRafRef.current !== null) {
      window.cancelAnimationFrame(flipRafRef.current)
      flipRafRef.current = null
    }
    clearFlipStyles()
  }, [clearFlipStyles])

  useEffect(() => clearTimers, [clearTimers])

  useLayoutEffect(() => {
    const node = stageRef.current
    if (!node) return

    const updateScale = () => {
      const width = node.clientWidth
      if (width > 0) setStageScale(width / VR_STAGE_WIDTH)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // FLIP animation when inserting the duplicate card into index 1
  useLayoutEffect(() => {
    const prev = prevRectsRef.current
    if (!prev) return
    prevRectsRef.current = null
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const combinedScale = (stageScale > 0 ? stageScale : 0.6) * VR_NATIVE_SCALE
    const movedNodes: HTMLElement[] = []

    for (const card of cards) {
      const el = cardRefs.current[card.id]
      if (!el) continue
      const oldBox = prev[card.id]
      if (!oldBox) continue
      const nextBox = el.getBoundingClientRect()
      const dx = (oldBox.left - nextBox.left) / combinedScale
      const dy = (oldBox.top - nextBox.top) / combinedScale
      if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) continue

      el.style.transition = 'none'
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
      movedNodes.push(el)
    }

    if (movedNodes.length === 0) return
    flipNodesRef.current = movedNodes
    void movedNodes[0].offsetHeight

    flipRafRef.current = window.requestAnimationFrame(() => {
      flipRafRef.current = null
      for (const el of movedNodes) {
        el.style.transition = `transform ${VR_TIMINGS.flipDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
        el.style.transform = 'translate3d(0, 0, 0)'
      }
    })

    const cleanupId = window.setTimeout(clearFlipStyles, VR_TIMINGS.flipDurationMs + 40)
    timersRef.current.push(cleanupId)
  }, [cards, stageScale, clearFlipStyles])

  const showToastSequence = useCallback(() => {
    setToastSeq(n => n + 1)
    setToastState('entering')

    const tVisible = window.setTimeout(() => {
      setToastState('visible')
    }, 220)
    const tExiting = window.setTimeout(() => {
      setToastState('exiting')
    }, 220 + VR_TIMINGS.toastHoldMs)
    const tHidden = window.setTimeout(() => {
      setToastState('hidden')
    }, 220 + VR_TIMINGS.toastHoldMs + VR_TIMINGS.toastExitMs)

    timersRef.current.push(tVisible, tExiting, tHidden)
  }, [])

  const resetToIdle = useCallback(() => {
    clearTimers()
    prevRectsRef.current = null
    setIsPreviewBtnHover(false)
    setFlowState('idle')
    setToastState('hidden')
    setCards([...INITIAL_COMBO_CARDS])
    if (gridScrollRef.current) gridScrollRef.current.scrollTop = 0
    onStepChangeRef.current?.(0)
  }, [clearTimers])

  const commitDuplicateAndToast = useCallback(
    (isAlreadyDone: boolean) => {
      if (isAlreadyDone) {
        onStepChangeRef.current?.(3)
        showToastSequence()
        return
      }

      const snapshot: Record<string, { left: number; top: number }> = {}
      for (const c of INITIAL_COMBO_CARDS) {
        const el = cardRefs.current[c.id]
        if (el) {
          const r = el.getBoundingClientRect()
          snapshot[c.id] = { left: r.left, top: r.top }
        }
      }
      prevRectsRef.current = snapshot

      setCards([INITIAL_COMBO_CARDS[0], DUPLICATE_COMBO_CARD, ...INITIAL_COMBO_CARDS.slice(1)])
      setFlowState('done')
      onStepChangeRef.current?.(3)
      showToastSequence()
    },
    [showToastSequence],
  )

  const startLoadingFlow = useCallback(() => {
    clearTimers()
    prevRectsRef.current = null
    setIsPreviewBtnHover(false)
    setToastState('hidden')
    setCards([...INITIAL_COMBO_CARDS])
    if (gridScrollRef.current) gridScrollRef.current.scrollTop = 0
    setFlowState('loading')
    onStepChangeRef.current?.(2)

    const tDone = window.setTimeout(() => {
      commitDuplicateAndToast(false)
    }, VR_TIMINGS.buttonLoadingMs)

    timersRef.current.push(tDone)
  }, [clearTimers, commitDuplicateAndToast])

  const handleDuplicateClick = () => {
    if (flowStateRef.current !== 'idle') return
    hotspot.clear()
    startLoadingFlow()
  }

  useEffect(() => {
    if (!commandSeq || commandStep === null || commandStep === undefined) return

    if (commandStep === 0) {
      resetToIdle()
      return
    }

    if (commandStep === 1) {
      clearTimers()
      prevRectsRef.current = null
      setToastState('hidden')
      setCards([...INITIAL_COMBO_CARDS])
      if (gridScrollRef.current) gridScrollRef.current.scrollTop = 0
      setFlowState('idle')
      setIsPreviewBtnHover(true)
      onStepChangeRef.current?.(1)

      const tTrigger = window.setTimeout(() => {
        startLoadingFlow()
      }, VR_TIMINGS.triggerPreviewMs)
      timersRef.current.push(tTrigger)
      return
    }

    if (commandStep === 2) {
      startLoadingFlow()
      return
    }

    clearTimers()
    setIsPreviewBtnHover(false)
    if (gridScrollRef.current) gridScrollRef.current.scrollTop = 0
    commitDuplicateAndToast(flowStateRef.current === 'done')
  }, [commandSeq, commandStep, clearTimers, commitDuplicateAndToast, resetToIdle, startLoadingFlow])

  return (
    <div
      ref={stageRef}
      className={`fg-vr-stage ${className ?? ''}`}
      data-testid="fg-visual-reuse-stage"
      data-flow={flowState}
      data-artwork-ready={layers === 'ready' || undefined}
      onClickCapture={handleGuideClick}
    >
      {layers !== 'ready' && <GalleryArtworkLoading failed={backdrop.failed} poster={flexVisualReuseFirstFrame} />}
      {layers === 'ready' && flowState === 'idle' && hotspot.overlay}
      <div
        ref={artboardRef}
        className="fg-vr-artboard"
        style={{ transform: `scale(${stageScale})`, visibility: layers === 'ready' ? undefined : 'hidden' }}
      >
        <img
          className="fg-vr-backdrop"
          src={backdrop.src}
          onLoad={backdrop.onLoad}
          onError={backdrop.onError}
          alt="可视化复用 · 让已有装载方案快速识别与复用"
          width={1920}
          height={1080}
          draggable={false}
        />

        {/* Interactive Product Viewport (Figma 11008:515129: -15, 246, 1116×834) */}
        <div className="fg-vr-window" data-testid="fg-vr-window">
          <div className="fg-vr-screen">
            <div
              className="fg-vr-app"
              data-testid="fg-vr-app"
              style={{
                width: VR_NATIVE_WIDTH,
                height: VR_NATIVE_HEIGHT,
                transform: `scale(${VR_NATIVE_SCALE})`,
              }}
            >
              {/* Scoped Arco Success Toast centered near top inside product UI */}
              {toastState !== 'hidden' && (
                <div
                  key={`toast-${toastSeq}`}
                  className={`fg-vr-toast is-${toastState}`}
                  role="status"
                  aria-live="polite"
                  data-testid="fg-vr-toast"
                >
                  <IconSuccessCheckAnimated />
                  <span className="fg-vr-toast-text">创建副本成功</span>
                </div>
              )}

              {/* Stationary Dark Top Navigation Bar (58px) */}
              <header className="fg-vr-topbar" data-testid="fg-vr-topbar">
                <img
                  src={visualReuseAsset('nav-topbar.webp')}
                  alt="FlexGalaxy.AI 顶部导航栏"
                  width={1440}
                  height={58}
                  draggable={false}
                />
              </header>

              {/* Main Application Body (Top-aligned left sidebar + right container) */}
              <div className="fg-vr-body">
                <aside className="fg-vr-sidebar" data-testid="fg-vr-sidebar">
                  <img
                    className="fg-vr-sidebar-img"
                    src={visualReuseAsset('nav-sidebar.webp')}
                    alt="工具管理 / 容器组合导航菜单"
                    width={180}
                    height={1138}
                    draggable={false}
                  />
                </aside>

                <div className="fg-vr-main">
                  {/* Breadcrumb */}
                  <div className="fg-vr-breadcrumb" aria-hidden="true">
                    <span className="fg-vr-breadcrumb-parent">工具管理</span>
                    <span className="fg-vr-breadcrumb-sep">/</span>
                    <span className="fg-vr-breadcrumb-current">容器组合</span>
                  </div>

                  {/* White Surface Container */}
                  <section className="fg-vr-panel" aria-label="三里屯 容器组合管理">
                    {/* Title Bar + Header Actions (non-interactive visual buttons) */}
                    <div className="fg-vr-header-row">
                      <div className="fg-vr-title-group">
                        <h4 className="fg-vr-page-title">三里屯 容器组合</h4>
                        <span className="fg-vr-total-count" data-testid="fg-vr-total-count">
                          共 5 类设备，{totalCount} 种组合
                        </span>
                      </div>

                      <div className="fg-vr-header-actions" aria-hidden="true">
                        <span className="fg-vr-static-btn fg-vr-static-btn--primary">
                          <span>新建组合</span>
                          <IconPlus />
                        </span>
                        <span className="fg-vr-static-btn fg-vr-static-btn--secondary">
                          <span>回收站</span>
                          <IconTrash />
                        </span>
                        <span className="fg-vr-static-icon-btn">
                          <IconMoreVertical />
                        </span>
                      </div>
                    </div>

                    {/* Split Body: Fixed Left Device List + Right Scrollable Card Workspace */}
                    <div className="fg-vr-workspace">
                      {/* Left Device Type List */}
                      <div className="fg-vr-device-col" data-testid="fg-vr-device-col">
                        <div className="fg-vr-device-head">
                          <span className="fg-vr-device-heading">设备类型</span>
                          <span className="fg-vr-select-pill">
                            <span>全部类型</span>
                            <IconChevronDown />
                          </span>
                        </div>

                        <ul className="fg-vr-device-list" role="list">
                          {INITIAL_DEVICE_TYPES.map(device => {
                            const count = device.id === 'swift' ? swiftCount : device.count
                            return (
                              <li
                                key={device.id}
                                className={`fg-vr-device-item ${device.active ? 'is-active' : ''}`}
                                data-testid={device.id === 'swift' ? 'fg-vr-device-swift' : undefined}
                              >
                                <img
                                  className="fg-vr-device-thumb"
                                  src={visualReuseAsset(device.img)}
                                  alt=""
                                  width={40}
                                  height={40}
                                  draggable={false}
                                />
                                <div className="fg-vr-device-meta">
                                  <span className="fg-vr-device-name">{device.name}</span>
                                  <span className="fg-vr-device-count">{count} 种组合</span>
                                </div>
                              </li>
                            )
                          })}
                        </ul>
                      </div>

                      {/* Right Combination Cards Area */}
                      <div className="fg-vr-cards-col">
                        <div className="fg-vr-subhead">
                          <span className="fg-vr-subhead-bar" aria-hidden="true" />
                          <span className="fg-vr-subhead-title">FlexSwift 小旋风</span>
                          <span className="fg-vr-subhead-count" data-testid="fg-vr-swift-count">
                            共 {swiftCount} 种组合
                          </span>
                        </div>

                        <div className="fg-vr-toolbar" aria-hidden="true">
                          <div className="fg-vr-toolbar-left">
                            <div className="fg-vr-search-input">
                              <span>搜索组合名称/格口数</span>
                              <IconSearch />
                            </div>
                            <div className="fg-vr-filter-btn">
                              <IconFilter />
                              <span>筛选条件</span>
                            </div>
                          </div>

                          <div className="fg-vr-view-toggle">
                            <span className="fg-vr-view-btn is-active">
                              <IconApps />
                            </span>
                            <span className="fg-vr-view-btn">
                              <IconList />
                            </span>
                          </div>
                        </div>

                        <div ref={gridScrollRef} className="fg-vr-grid-scroll" data-testid="fg-vr-grid-scroll">
                          <div className="fg-vr-grid" data-testid="fg-vr-grid">
                            {cards.map(card => {
                              const isInteractiveBtn = Boolean(card.canDuplicate)
                              const isBtnLoading = isInteractiveBtn && flowState === 'loading'
                              const isBtnDone = isInteractiveBtn && flowState === 'done'
                              const isBtnPreviewHover = isInteractiveBtn && isPreviewBtnHover && flowState === 'idle'

                              return (
                                <article
                                  key={card.id}
                                  ref={el => { cardRefs.current[card.id] = el }}
                                  className={`fg-vr-card ${card.isNewCopy ? 'is-new-copy' : ''}`}
                                  data-testid={`fg-vr-card-${card.id}`}
                                  onMouseEnter={() => {
                                    if (flowStateRef.current === 'idle') onStepChangeRef.current?.(0)
                                  }}
                                >
                                  <div className="fg-vr-card-header">
                                    <h5 className="fg-vr-card-title">{card.name}</h5>
                                  </div>

                                  <div className="fg-vr-card-cover">
                                    <img
                                      src={visualReuseAsset(card.img)}
                                      alt={card.name}
                                      width={285}
                                      height={214}
                                      draggable={false}
                                    />
                                  </div>

                                  <div className="fg-vr-card-body">
                                    <div className="fg-vr-card-meta-row">
                                      <span className="fg-vr-card-slots">{card.slots}</span>
                                      <span className={`fg-vr-status-tag is-${card.status}`}>
                                        {card.statusLabel}
                                      </span>
                                    </div>

                                    <div className="fg-vr-card-edit-row">
                                      <span className="fg-vr-edit-label">最后编辑</span>
                                      <span className="fg-vr-edit-time">{card.editedAt}</span>
                                    </div>

                                    <div className="fg-vr-card-actions">
                                      {isInteractiveBtn ? (
                                        <button
                                          type="button"
                                          className={`fg-vr-btn fg-vr-btn--outline-blue is-interactive ${isBtnPreviewHover ? 'is-preview-hover' : ''} ${isBtnLoading ? 'is-loading' : ''} ${isBtnDone ? 'is-completed' : ''}`}
                                          data-testid="fg-vr-duplicate-btn"
                                          ref={duplicateButtonRef}
                                          disabled={flowState !== 'idle'}
                                          aria-busy={isBtnLoading}
                                          onMouseEnter={() => {
                                            if (flowStateRef.current === 'idle') onStepChangeRef.current?.(1)
                                          }}
                                          onMouseLeave={() => {
                                            if (flowStateRef.current === 'idle') onStepChangeRef.current?.(0)
                                          }}
                                          onClick={handleDuplicateClick}
                                        >
                                          {isBtnLoading && <IconLoadingArco />}
                                          <span>{card.primaryLabel}</span>
                                        </button>
                                      ) : (
                                        <span
                                          className={`fg-vr-btn fg-vr-btn--${card.primaryTone} is-inert`}
                                          aria-disabled="true"
                                        >
                                          {card.primaryLabel}
                                        </span>
                                      )}

                                      <span className="fg-vr-btn fg-vr-btn--secondary is-inert" aria-disabled="true">
                                        {card.secondaryLabel}
                                      </span>
                                      <span className="fg-vr-btn fg-vr-btn--icon is-inert" aria-disabled="true">
                                        <IconMoreVertical />
                                      </span>
                                    </div>
                                  </div>
                                </article>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
