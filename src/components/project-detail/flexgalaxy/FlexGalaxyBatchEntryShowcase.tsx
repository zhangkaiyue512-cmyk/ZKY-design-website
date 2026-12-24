import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BATCH_ENTRY_PRELOAD_ASSETS,
  BATCH_ENTRY_TIMINGS,
  MOBILE_SCALE_STYLE,
  PHONE_BEZEL,
  PHONE_SCREEN,
  STAGE_WIDTH,
  batchEntryAsset,
  type BatchEntryStepIndex,
} from './batchEntryData'
import './batch-entry.css'

export type BatchEntryPhase =
  | 'product-idle'
  | 'product-pulse'
  | 'scan-empty'
  | 'scan-empty-tap'
  | 'scan1-sweep'
  | 'scan1-check'
  | 'scan1-sheet'
  | 'scan1-sheet-tap'
  | 'scan2-sweep'
  | 'scan2-check'
  | 'scan2-sheet'
  | 'scan2-sheet-tap'
  | 'scan-backfill'
  | 'workgroup-form'
  | 'workgroup-submit-tap'
  | 'workgroup-loading'
  | 'workgroup-check'
  | 'workgroup-done'
  | 'success-check'
  | 'success-done'

export interface FlexGalaxyBatchEntryShowcaseProps {
  activeStep: BatchEntryStepIndex
  replayToken: number
  onSelectStep: (step: BatchEntryStepIndex) => void
  onHotspotHint?: () => void
  className?: string
  posterSrc?: string
}

const HOTSPOT_DURATION_MS = 920

function BatchEntryHint({ id }: { id: number }) {
  return (
    <span key={id} className="fg-be-hotspot-flash" data-testid="fg-be-hotspot-flash" aria-hidden="true">
      <span className="fg-be-hotspot-dim" />
    </span>
  )
}

function getSettledPhase(step: BatchEntryStepIndex): BatchEntryPhase {
  switch (step) {
    case 0:
      return 'product-idle'
    case 1:
      return 'scan-backfill'
    case 2:
      return 'workgroup-done'
    case 3:
      return 'success-done'
  }
}

export const FlexGalaxyBatchEntryShowcase: React.FC<FlexGalaxyBatchEntryShowcaseProps> = ({
  activeStep,
  replayToken,
  onSelectStep,
  onHotspotHint,
  className,
  posterSrc: _posterSrc,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const desktopVideo = useRef<HTMLVideoElement | null>(null)
  const timersRef = useRef<number[]>([])
  const hotspotTimerRef = useRef<number | null>(null)
  const preloadedRef = useRef(false)
  const playedStepRef = useRef<string | null>(null)

  const [stageScale, setStageScale] = useState<number>(0.6)
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const [phase, setPhase] = useState<BatchEntryPhase>('product-idle')
  const [hotspotFlashId, setHotspotFlashId] = useState<number>(0)

  const canHintProduct = activeStep === 0 && (phase === 'product-idle' || phase === 'product-pulse')
  const canHintBackfill = activeStep === 1 && phase === 'scan-backfill'

  const clearHotspotTimer = useCallback(() => {
    if (hotspotTimerRef.current !== null) {
      window.clearTimeout(hotspotTimerRef.current)
      hotspotTimerRef.current = null
    }
  }, [])

  const triggerHotspotHint = useCallback(() => {
    setHotspotFlashId(id => id + 1)
    onHotspotHint?.()
    clearHotspotTimer()
    hotspotTimerRef.current = window.setTimeout(() => {
      setHotspotFlashId(0)
      hotspotTimerRef.current = null
    }, HOTSPOT_DURATION_MS)
  }, [clearHotspotTimer, onHotspotHint])

  useEffect(() => clearHotspotTimer, [clearHotspotTimer])
  useEffect(() => {
    clearHotspotTimer()
    setHotspotFlashId(0)
  }, [activeStep, replayToken, clearHotspotTimer])

  const handleStageClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-fg-be-interactive="true"]')) return
      if (canHintProduct || canHintBackfill) triggerHotspotHint()
    },
    [canHintProduct, canHintBackfill, triggerHotspotHint],
  )

  const clearAllTimers = useCallback(() => {
    for (const timerId of timersRef.current) {
      window.clearTimeout(timerId)
    }
    timersRef.current = []
  }, [])

  const schedule = useCallback((delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs)
    timersRef.current.push(id)
    return id
  }, [])

  // Preload lightweight WebP/PNG screens once the module mounts near viewport
  useEffect(() => {
    if (preloadedRef.current) return
    preloadedRef.current = true
    for (const file of BATCH_ENTRY_PRELOAD_ASSETS) {
      const img = new Image()
      img.decoding = 'async'
      img.src = batchEntryAsset(file)
    }
  }, [])

  // Decoupled proportional stage scaling from 1920×1080 Figma slide
  useEffect(() => {
    const node = stageRef.current
    if (!node) return

    const updateScale = () => {
      const width = node.clientWidth
      if (width > 0) setStageScale(width / STAGE_WIDTH)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Stop invisible animation without replaying an already viewed step on re-entry
  useEffect(() => {
    const node = stageRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.some(entry => entry.isIntersecting)
        setIsVisible(visible)
      },
      { threshold: 0.05 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Keep the original poster mounted. A below-fold or background demo
  // cannot start downloading/playing the video until a visitor can see it.
  useEffect(() => {
    const video = desktopVideo.current
    if (!video) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (!isVisible || document.hidden || motion.matches) {
        video.pause()
        return
      }
      if (!video.hasAttribute('src')) video.src = batchEntryAsset('pc-figma-original-4096-web.mp4')
      if (!video.ended) void video.play()?.catch(() => {})
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      video.pause()
    }
  }, [isVisible])

  // Step timeline state machine: default Step 0 stays static, no auto-looping
  useEffect(() => {
    clearAllTimers()

    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      setPhase(getSettledPhase(activeStep))
      return
    }

    const playbackKey = `${activeStep}:${replayToken}`
    if (!isVisible) {
      if (playedStepRef.current === playbackKey) setPhase(getSettledPhase(activeStep))
      return
    }
    if (playedStepRef.current === playbackKey) return
    playedStepRef.current = playbackKey

    if (activeStep === 0) {
      if (replayToken === 0) {
        setPhase('product-idle')
        return
      }
      setPhase('product-pulse')
      schedule(BATCH_ENTRY_TIMINGS.productPulseMs, () => {
        setPhase('product-idle')
      })
      return clearAllTimers
    }

    if (activeStep === 1) {
      const { emptyHoldMs, scanSweepRoundTripMs, scanCheckMs, scanSheetHoldMs, scanSheet2HoldMs } =
        BATCH_ENTRY_TIMINGS

      const tScan1Start = emptyHoldMs
      const tScan1Check = tScan1Start + scanSweepRoundTripMs
      const tScan1Sheet = tScan1Check + scanCheckMs
      const tScan2Start = tScan1Sheet + scanSheetHoldMs
      const tScan2Check = tScan2Start + scanSweepRoundTripMs
      const tScan2Sheet = tScan2Check + scanCheckMs
      const tBackfill = tScan2Sheet + scanSheet2HoldMs

      setPhase('scan-empty')
      schedule(210, () => setPhase('scan-empty-tap'))
      schedule(tScan1Start, () => setPhase('scan1-sweep'))
      schedule(tScan1Check, () => setPhase('scan1-check'))
      schedule(tScan1Sheet, () => setPhase('scan1-sheet'))
      schedule(tScan2Start - 260, () => setPhase('scan1-sheet-tap'))
      schedule(tScan2Start, () => setPhase('scan2-sweep'))
      schedule(tScan2Check, () => setPhase('scan2-check'))
      schedule(tScan2Sheet, () => setPhase('scan2-sheet'))
      schedule(tBackfill - 260, () => setPhase('scan2-sheet-tap'))
      schedule(tBackfill, () => setPhase('scan-backfill'))
      return clearAllTimers
    }

    if (activeStep === 2) {
      const { workgroupFormHoldMs, submittingHoldMs, submitCheckMs } = BATCH_ENTRY_TIMINGS
      const tLoading = workgroupFormHoldMs
      const tCheck = tLoading + submittingHoldMs
      const tDone = tCheck + submitCheckMs

      setPhase('workgroup-form')
      schedule(560, () => setPhase('workgroup-submit-tap'))
      schedule(tLoading, () => setPhase('workgroup-loading'))
      schedule(tCheck, () => setPhase('workgroup-check'))
      schedule(tDone, () => setPhase('workgroup-done'))
      return clearAllTimers
    }

    if (activeStep === 3) {
      setPhase('success-check')
      schedule(BATCH_ENTRY_TIMINGS.finalCheckMs, () => {
        setPhase('success-done')
      })
      return clearAllTimers
    }

    return clearAllTimers
  }, [activeStep, replayToken, isVisible, clearAllTimers, schedule])

  const backdropSrc = batchEntryAsset('slide-bg-figma-p20-aligned.webp')

  const isScannerCamera =
    phase === 'scan1-sweep' ||
    phase === 'scan1-check' ||
    phase === 'scan1-sheet' ||
    phase === 'scan1-sheet-tap' ||
    phase === 'scan2-sweep' ||
    phase === 'scan2-check' ||
    phase === 'scan2-sheet' ||
    phase === 'scan2-sheet-tap'

  const isGreenBrackets =
    phase === 'scan1-check' ||
    phase === 'scan1-sheet' ||
    phase === 'scan1-sheet-tap' ||
    phase === 'scan2-check' ||
    phase === 'scan2-sheet' ||
    phase === 'scan2-sheet-tap'

  const showSweep1 = phase === 'scan1-sweep'
  const showSweep2 = phase === 'scan2-sweep'
  const showScanCheck =
    phase === 'scan1-check' ||
    phase === 'scan1-sheet' ||
    phase === 'scan1-sheet-tap' ||
    phase === 'scan2-check' ||
    phase === 'scan2-sheet' ||
    phase === 'scan2-sheet-tap'

  const scanAttemptKey = phase.startsWith('scan2') ? 'scan2' : 'scan1'
  const showSheet1 = phase === 'scan1-sheet' || phase === 'scan1-sheet-tap'
  const showSheet2 = phase === 'scan2-sheet' || phase === 'scan2-sheet-tap'

  const showSuccessScreen =
    phase === 'workgroup-check' ||
    phase === 'workgroup-done' ||
    phase === 'success-check' ||
    phase === 'success-done'

  const isSuccessChecking = phase === 'workgroup-check' || phase === 'success-check'
  const isSuccessDone = phase === 'workgroup-done' || phase === 'success-done'

  const phoneAriaLabel = useMemo(() => {
    switch (activeStep) {
      case 0:
        return '第1步：选择 FlexSwift 小旋风产品'
      case 1:
        return '第2步：扫码录入，连续扫描两台设备并回填序列号'
      case 2:
        return '第3步：选择拣货工作组并提交'
      case 3:
        return '第4步：确认两台设备添加成功'
    }
  }, [activeStep])

  return (
    <div
      ref={stageRef}
      className={`fg-be-stage ${className ?? ''}`}
      data-testid="fg-batch-entry-stage"
      data-step={activeStep}
      data-phase={phase}
      data-replay={replayToken}
      onClick={handleStageClick}
    >
      <div
        className="fg-be-artboard"
        style={{ transform: `scale(${stageScale})` }}
      >
        <img
          className="fg-be-backdrop"
          src={backdropSrc}
          alt=""
          width={STAGE_WIDTH}
          height={1080}
          draggable={false}
        />

        <video
          ref={desktopVideo}
          className="fg-be-pc-original"
          poster={batchEntryAsset('pc-figma-original-4096-poster.webp')}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
        />

        <span className="sr-only">连续登记 5 台设备耗时：12 分钟降至 6 分钟，减少 50%</span>

        <img
          className="fg-be-phone-original-frame"
          src={batchEntryAsset('iphone-bezel.png')}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{
            left: PHONE_BEZEL.x,
            top: PHONE_BEZEL.y,
            width: PHONE_BEZEL.w,
            height: PHONE_BEZEL.h,
          }}
        />

        {/* Interactive foreground phone viewport (Figma 10957:495282) */}
        <div
          className="fg-be-phone-screen"
          role="region"
          aria-label={phoneAriaLabel}
          data-testid="fg-batch-entry-phone"
          style={{
            left: PHONE_SCREEN.x,
            top: PHONE_SCREEN.y - 1,
            width: PHONE_SCREEN.w + 1,
            height: PHONE_SCREEN.h + 1,
            borderRadius: PHONE_SCREEN.radius,
          }}
        >
          <div className="fg-be-mobile" style={MOBILE_SCALE_STYLE}>
            {/* Step 0: Select product */}
            <div
              className="fg-be-layer"
              data-visible={phase === 'product-idle' || phase === 'product-pulse'}
            >
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-01-product.webp')}
                alt="01 选择产品界面"
                draggable={false}
              />
              {phase === 'product-pulse' && (
                <div className="fg-be-card-pulse" aria-hidden="true" />
              )}
              <button
                type="button"
                className="fg-be-hotspot fg-be-hotspot--next-product"
                aria-label="点击下一步进入扫码录入"
                data-testid="fg-be-hotspot-next-product"
                disabled={phase !== 'product-idle' && phase !== 'product-pulse'}
                data-fg-be-interactive="true"
                onClick={() => onSelectStep(1)}
              >
                {canHintProduct && hotspotFlashId > 0 && <BatchEntryHint id={hotspotFlashId} />}
              </button>
            </div>

            {/* Step 1A: Empty serial number list */}
            <div
              className="fg-be-layer"
              data-visible={phase === 'scan-empty' || phase === 'scan-empty-tap'}
            >
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-02-empty-confirm-pingfang.webp')}
                alt="02 录入序列号空状态"
                draggable={false}
              />
              {phase === 'scan-empty-tap' && (
                <div className="fg-be-tap-ring fg-be-tap-ring--scan-add" aria-hidden="true" />
              )}
            </div>

            {/* Step 1B: Live scanner camera + laser sweep + checkmark + bottom confirmation sheets */}
            <div className="fg-be-layer fg-be-layer--dark" data-visible={isScannerCamera}>
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-03-scan-camera.webp')}
                alt="扫码取景界面"
                draggable={false}
              />
              <img
                className="fg-be-screen-img fg-be-screen-overlay"
                src={batchEntryAsset('screen-06-scan-green-camera.webp')}
                alt=""
                aria-hidden="true"
                data-visible={isGreenBrackets}
                draggable={false}
              />

              {/* Viewfinder clip window (58.46, 247.96, 274×274) */}
              <div className="fg-be-viewfinder" aria-hidden="true">
                {(showSweep1 || showSweep2) && (
                  <div
                    key={showSweep1 ? `sweep-1-${replayToken}` : `sweep-2-${replayToken}`}
                    className="fg-be-laser-sweep"
                    data-testid="fg-be-laser-sweep"
                  >
                    <div className="fg-be-laser-trail" />
                    <div className="fg-be-laser-line" />
                  </div>
                )}
              </div>

              {/* Scan success green badge & checkmark wipe at (171.46, 360.96, 48×48) */}
              {showScanCheck && (
                <div
                  key={`${scanAttemptKey}-${replayToken}`}
                  className="fg-be-scan-check"
                  data-testid="fg-be-scan-check"
                >
                  <span className="fg-be-check-white-underlay" />
                  <img
                    className="fg-be-check-svg"
                    src={batchEntryAsset('icon-check-circle.svg')}
                    alt=""
                    width={48}
                    height={48}
                    draggable={false}
                  />
                  <span className="fg-be-check-draw-veil fg-be-check-draw-veil--scan" />
                </div>
              )}

              {/* Bottom sheet 1: FS20250943 */}
              <div
                className="fg-be-sheet"
                data-visible={showSheet1}
                data-testid="fg-be-sheet-1"
              >
                <img
                  src={batchEntryAsset('sheet-scan-1-confirm-pingfang.webp')}
                  alt="扫描成功 1 台 FS20250943"
                  width={393}
                  height={247}
                  draggable={false}
                />
                {phase === 'scan1-sheet-tap' && (
                  <div className="fg-be-tap-ring fg-be-tap-ring--continue-scan" aria-hidden="true" />
                )}
              </div>

              {/* Bottom sheet 2: FS20250944 */}
              <div
                className="fg-be-sheet"
                data-visible={showSheet2}
                data-testid="fg-be-sheet-2"
              >
                <img
                  src={batchEntryAsset('sheet-scan-2-confirm-pingfang.webp')}
                  alt="扫描成功 2 台 FS20250944"
                  width={393}
                  height={247}
                  draggable={false}
                />
                {phase === 'scan2-sheet-tap' && (
                  <div className="fg-be-tap-ring fg-be-tap-ring--submit-scan" aria-hidden="true" />
                )}
              </div>
            </div>

            {/* Step 1C: Auto-backfill 2 serial numbers */}
            <div className="fg-be-layer" data-visible={phase === 'scan-backfill'}>
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-15-backfill-next-only.webp')}
                alt="15 录入序列号回填 2 台"
                draggable={false}
              />
              {phase === 'scan-backfill' && (
                <>
                  <div
                    key={`row1-${replayToken}`}
                    className="fg-be-serial-highlight fg-be-serial-highlight--1"
                    aria-hidden="true"
                  />
                  <div
                    key={`row2-${replayToken}`}
                    className="fg-be-serial-highlight fg-be-serial-highlight--2"
                    aria-hidden="true"
                  />
                </>
              )}
              <button
                type="button"
                className="fg-be-hotspot fg-be-hotspot--next-backfill"
                aria-label="点击下一步进入添加工作组"
                data-testid="fg-be-hotspot-next-backfill"
                disabled={phase !== 'scan-backfill'}
                data-fg-be-interactive="true"
                onClick={() => onSelectStep(2)}
              >
                {canHintBackfill && hotspotFlashId > 0 && <BatchEntryHint id={hotspotFlashId} />}
              </button>
            </div>

            {/* Step 2A: Workgroup form */}
            <div
              className="fg-be-layer"
              data-visible={phase === 'workgroup-form' || phase === 'workgroup-submit-tap'}
            >
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-16-workgroup-pingfang.webp')}
                alt="16 添加工作组 2 台"
                draggable={false}
              />
              {(phase === 'workgroup-form' || phase === 'workgroup-submit-tap') && (
                <div
                  key={`wg-${replayToken}`}
                  className="fg-be-workgroup-focus"
                  aria-hidden="true"
                />
              )}
              {phase === 'workgroup-submit-tap' && (
                <div className="fg-be-tap-ring fg-be-tap-ring--submit-wg" aria-hidden="true" />
              )}
            </div>

            {/* Step 2B: Submitting loading spinner */}
            <div className="fg-be-layer" data-visible={phase === 'workgroup-loading'}>
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-17-loading.webp')}
                alt="正在添加设备加载中"
                draggable={false}
              />
              <div className="fg-be-loading-slot" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="48" height="48" fill="none">
                  <circle cx="24" cy="24" r="18" stroke="#C9CDD4" strokeWidth="4" />
                  <path
                    className="fg-be-loading-spinner"
                    d="M 24 6 A 18 18 0 0 1 24 42"
                    stroke="#165DFF"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Step 2C & Step 3: Success checkmark animation + final confirmation */}
            <div className="fg-be-layer" data-visible={showSuccessScreen}>
              <img
                className="fg-be-screen-img"
                src={batchEntryAsset('screen-22-success.webp')}
                alt="22 设备添加成功 已成功添加2台设备至拣货工作组"
                draggable={false}
              />

              {/* Mask baked check/copy/buttons during check draw, then reveal smoothly */}
              <div className="fg-be-final-check-backdrop" aria-hidden="true" />
              <div
                className="fg-be-success-copy-veil"
                data-revealed={isSuccessDone}
                aria-hidden="true"
              />
              <div
                className="fg-be-success-actions-veil"
                data-revealed={isSuccessDone}
                aria-hidden="true"
              />

              {/* Animated green circle + left-to-right checkmark reveal at (172.5, 338, 48×48) */}
              {showSuccessScreen && (
                <div
                  key={`final-${activeStep}-${replayToken}`}
                  className={`fg-be-final-check ${isSuccessChecking || isSuccessDone ? 'is-animating' : ''}`}
                  data-testid="fg-be-final-check"
                >
                  <img
                    className="fg-be-check-svg"
                    src={batchEntryAsset('icon-check-circle.svg')}
                    alt=""
                    width={48}
                    height={48}
                    draggable={false}
                  />
                  <span className="fg-be-check-draw-veil fg-be-check-draw-veil--final" />
                </div>
              )}

              <button
                type="button"
                className="fg-be-hotspot fg-be-hotspot--continue-add"
                aria-label="点击继续添加重新从第1步开始"
                data-testid="fg-be-hotspot-continue-add"
                data-fg-be-interactive="true"
                disabled={!isSuccessDone}
                onClick={() => onSelectStep(0)}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
