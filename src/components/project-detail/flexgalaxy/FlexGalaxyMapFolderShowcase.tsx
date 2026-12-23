import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  FOLDER_MAPS,
  INITIAL_MAP_FOLDERS,
  MAP_FOLDER_MENU_ITEMS,
  mapFolderAsset,
  type InteractiveFolderId,
  type MapFolderItem,
} from './mapFoldersData'
import './map-folders.css'

const SKELETON_DURATION_MS = 420
const ENTERING_SETTLE_MS = 980
const FLIP_DURATION_MS = 280
const HOTSPOT_DURATION_MS = 920
const ARTBOARD_WIDTH = 1920
const PREDECODE_THUMBS = ['thumb-a.webp', 'thumb-b.webp', 'thumb-c.webp', 'thumb-d.webp'] as const

type ContentPhase = 'idle' | 'skeleton' | 'entering'

export interface FlexGalaxyMapFolderShowcaseProps {
  className?: string
  posterSrc?: string
}

export const FlexGalaxyMapFolderShowcase: React.FC<FlexGalaxyMapFolderShowcaseProps> = ({
  className,
  posterSrc = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/8072-394739.jpg`,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const prevTopsRef = useRef<Record<string, number> | null>(null)

  const phaseTimersRef = useRef<number[]>([])
  const flipRafRef = useRef<number | null>(null)
  const flipEndTimerRef = useRef<number | null>(null)
  const hotspotTimerRef = useRef<number | null>(null)

  const [stageScale, setStageScale] = useState<number>(0.6)
  const [isNearViewport, setIsNearViewport] = useState<boolean>(false)
  const [isInViewport, setIsInViewport] = useState<boolean>(true)

  const [folders, setFolders] = useState<MapFolderItem[]>(() => [...INITIAL_MAP_FOLDERS])
  const [selectedId, setSelectedId] = useState<InteractiveFolderId>('f1')
  const [renderedId, setRenderedId] = useState<InteractiveFolderId>('f1')
  const [phase, setPhase] = useState<ContentPhase>('idle')
  const [revealKey, setRevealKey] = useState<number>(0)
  const [menuOpen, setMenuOpen] = useState<boolean>(false)
  const [hotspotFlashId, setHotspotFlashId] = useState<number>(0)

  const clearPhaseTimers = useCallback(() => {
    for (const id of phaseTimersRef.current) {
      window.clearTimeout(id)
    }
    phaseTimersRef.current = []
  }, [])

  const clearFlipTimers = useCallback(() => {
    if (flipRafRef.current !== null) {
      window.cancelAnimationFrame(flipRafRef.current)
      flipRafRef.current = null
    }
    if (flipEndTimerRef.current !== null) {
      window.clearTimeout(flipEndTimerRef.current)
      flipEndTimerRef.current = null
    }
  }, [])

  const clearHotspotTimer = useCallback(() => {
    if (hotspotTimerRef.current !== null) {
      window.clearTimeout(hotspotTimerRef.current)
      hotspotTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearPhaseTimers()
      clearFlipTimers()
      clearHotspotTimer()
    }
  }, [clearPhaseTimers, clearFlipTimers, clearHotspotTimer])

  // Track proportional scale factor decoupled from CSS/FLIP animations
  useEffect(() => {
    const node = stageRef.current
    if (!node) return

    const updateScale = () => {
      const width = node.clientWidth
      if (width > 0) setStageScale(width / ARTBOARD_WIDTH)
    }
    updateScale()

    const observer = new ResizeObserver(updateScale)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Pre-prepare assets near viewport without auto-playing any interaction;
  // pause/clean up offscreen timers and animations when scrolled out of view.
  useEffect(() => {
    const node = stageRef.current
    if (!node) return

    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true)
          nearObserver.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    nearObserver.observe(node)

    const visObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting)
        setIsInViewport(visible)
        if (!visible) {
          clearPhaseTimers()
          clearHotspotTimer()
          setHotspotFlashId(0)
          setRenderedId(selectedId)
          setPhase('idle')
          setMenuOpen(false)
        }
      },
      { threshold: 0 },
    )
    visObserver.observe(node)

    return () => {
      nearObserver.disconnect()
      visObserver.disconnect()
    }
  }, [clearPhaseTimers, clearHotspotTimer, selectedId])

  // Quietly pre-decode the 4 lightweight WebP thumbnails once near viewport
  useEffect(() => {
    if (!isNearViewport) return
    const decoded: HTMLImageElement[] = []
    for (const file of PREDECODE_THUMBS) {
      const img = new Image()
      img.src = mapFolderAsset(file)
      void img.decode().catch(() => {})
      decoded.push(img)
    }
    return () => {
      for (const img of decoded) img.removeAttribute('src')
    }
  }, [isNearViewport])

  // Close open menu on outside pointerdown or Escape
  useEffect(() => {
    if (!menuOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (!target?.closest('[data-fg-mf-menu-scope="true"]')) {
        setMenuOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const stage = stageRef.current
      if (!(event.target instanceof Node) || !stage?.contains(event.target)) return
      event.preventDefault()
      setMenuOpen(false)
      stage.querySelector<HTMLButtonElement>('[data-testid="fg-mf-f2-more"]')?.focus({ preventScroll: true })
    }

    document.addEventListener('pointerdown', handlePointerDown)
    // The emulated dialog on older Safari handles Escape during bubbling.
    // Claim Escape for this open menu first, but only from inside its stage.
    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [menuOpen])

  // FLIP animation on folder list reorder (280ms smooth neighbor swap)
  useLayoutEffect(() => {
    const prevTops = prevTopsRef.current
    if (!prevTops) return
    prevTopsRef.current = null

    clearFlipTimers()
    const scale = stageScale > 0 ? stageScale : 1
    const movedNodes: HTMLDivElement[] = []

    for (const folder of folders) {
      const el = cardRefs.current[folder.id]
      if (!el) continue
      const prevTop = prevTops[folder.id]
      if (prevTop === undefined) continue
      // First is the visible position, potentially mid-transition. Measure Last
      // without the old transform, or a rapid reverse can start from a jumped row.
      el.style.transition = 'none'
      el.style.transform = ''
      const nextTop = el.getBoundingClientRect().top
      const dy = (prevTop - nextTop) / scale
      if (Math.abs(dy) < 0.25) {
        el.style.transition = ''
        continue
      }

      el.style.transform = `translate3d(0, ${dy}px, 0)`
      movedNodes.push(el)
    }

    if (movedNodes.length === 0) return

    // Force layout flush so the inverted starting transform applies cleanly
    void movedNodes[0].offsetHeight

    flipRafRef.current = window.requestAnimationFrame(() => {
      flipRafRef.current = null
      for (const el of movedNodes) {
        el.style.transition = `transform ${FLIP_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
        el.style.transform = 'translate3d(0, 0, 0)'
      }
    })

    flipEndTimerRef.current = window.setTimeout(() => {
      for (const el of movedNodes) {
        el.style.transition = ''
        el.style.transform = ''
      }
      flipEndTimerRef.current = null
    }, FLIP_DURATION_MS + 32)
  }, [folders, stageScale, clearFlipTimers])

  const triggerHotspotHint = useCallback(() => {
    if (phase === 'skeleton') return
    setHotspotFlashId((id) => id + 1)
    clearHotspotTimer()
    hotspotTimerRef.current = window.setTimeout(() => {
      setHotspotFlashId(0)
      hotspotTimerRef.current = null
    }, HOTSPOT_DURATION_MS)
  }, [clearHotspotTimer, phase])

  const handleSelectFolder = useCallback(
    (targetId: InteractiveFolderId) => {
      setMenuOpen(false)
      setHotspotFlashId(0)
      clearHotspotTimer()
      if (targetId === selectedId && (phase === 'skeleton' || renderedId === targetId)) {
        return
      }

      clearPhaseTimers()
      setSelectedId(targetId)
      setPhase('skeleton')

      const tReveal = window.setTimeout(() => {
        setRenderedId(targetId)
        setRevealKey((k) => k + 1)
        setPhase('entering')
      }, SKELETON_DURATION_MS)

      const tDone = window.setTimeout(() => {
        setPhase('idle')
      }, SKELETON_DURATION_MS + ENTERING_SETTLE_MS)

      phaseTimersRef.current = [tReveal, tDone]
    },
    [clearHotspotTimer, clearPhaseTimers, phase, renderedId, selectedId],
  )

  const handleToggleF2Menu = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      // Safari does not focus buttons on pointer activation by default.
      // Give the open menu a focus owner so Escape closes it before the gallery.
      event.currentTarget.focus({ preventScroll: true })
      setHotspotFlashId(0)
      clearHotspotTimer()
      setMenuOpen((prev) => !prev)
    },
    [clearHotspotTimer],
  )

  const handleMoveF2 = useCallback(
    (direction: 'up' | 'down', event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      setHotspotFlashId(0)
      clearHotspotTimer()
      const idx = folders.findIndex((item) => item.id === 'f2')
      if (idx === -1) return
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= folders.length) return

      // Record First positions before state mutation
      const snapshot: Record<string, number> = {}
      for (const item of folders) {
        const el = cardRefs.current[item.id]
        if (el) snapshot[item.id] = el.getBoundingClientRect().top
      }
      prevTopsRef.current = snapshot

      setFolders((prev) => {
        const next = [...prev]
        const curIdx = next.findIndex((item) => item.id === 'f2')
        const destIdx = direction === 'up' ? curIdx - 1 : curIdx + 1
        if (curIdx === -1 || destIdx < 0 || destIdx >= next.length) return prev
        const [moved] = next.splice(curIdx, 1)
        next.splice(destIdx, 0, moved)
        return next
      })
      // Preserve current right-hand folder content without triggering reload/skeleton
      setMenuOpen(false)
    },
    [clearHotspotTimer, folders],
  )

  const f2Index = folders.findIndex((item) => item.id === 'f2')
  const f2AtTop = f2Index <= 0
  const f2AtBottom = f2Index === folders.length - 1
  const activeFolderMeta =
    folders.find((item) => item.id === renderedId) ?? INITIAL_MAP_FOLDERS[0]
  const activeMaps = FOLDER_MAPS[renderedId]

  const stageClass = [
    'fg-mf-stage',
    !isInViewport ? 'is-offscreen' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={stageRef}
      className={stageClass}
      data-testid="fg-map-folder-showcase"
      data-selected-folder={selectedId}
      data-rendered-folder={renderedId}
      data-phase={phase}
    >
      {!isNearViewport ? (
        <img
          src={posterSrc}
          alt="精准查找 · 地图夹交互预览"
          width={1920}
          height={1080}
          className="fg-mf-backdrop"
          style={{ width: '100%', height: '100%' }}
          decoding="async"
        />
      ) : (
        <div
          className="fg-mf-artboard"
          style={{ transform: `scale(${stageScale})` }}
          onClick={triggerHotspotHint}
        >
          {/* Full Figma 1920x1080 Slide Backdrop (Compressed WebP) */}
          <img
            src={mapFolderAsset('backdrop.webp')}
            alt=""
            width={1920}
            height={1080}
            className="fg-mf-backdrop"
            decoding="async"
          />

          {/* Left Interactive Map Folders Panel */}
          <aside className="fg-mf-folder-panel" aria-label="地图夹列表">
            <div className="fg-mf-folder-head">
              <h4 className="fg-mf-folder-heading">地图夹</h4>
              <span className="fg-mf-btn-new" aria-hidden="true">
                新建
              </span>
            </div>

            <div className="fg-mf-folder-list" data-testid="fg-mf-folder-list">
              {folders.map((folder) => {
                const isSelected = selectedId === folder.id
                const isF2 = folder.id === 'f2'
                const showMenu = isF2 && menuOpen
                const hotspotRevealF2More = isF2 && hotspotFlashId > 0 && selectedId === 'f2' && !menuOpen
                const hotspotOnF2Card = isF2 && hotspotFlashId > 0 && selectedId === 'f1' && !menuOpen

                return (
                  <div
                    key={folder.id}
                    ref={(el) => {
                      cardRefs.current[folder.id] = el
                    }}
                    className={[
                      'fg-mf-folder-card',
                      folder.interactive ? 'is-interactive' : '',
                      isSelected ? 'is-selected' : '',
                      showMenu ? 'has-menu-open' : '',
                      hotspotRevealF2More ? 'is-hotspot-reveal' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    data-folder-id={folder.id}
                    data-testid={`fg-mf-folder-${folder.id}`}
                    data-fg-mf-menu-scope={isF2 ? 'true' : undefined}
                    onClick={
                      !folder.interactive
                        ? (e) => {
                            e.stopPropagation()
                            triggerHotspotHint()
                          }
                        : undefined
                    }
                  >
                    {folder.interactive && (
                      <button
                        type="button"
                        className="fg-mf-folder-card-hit"
                        aria-pressed={isSelected}
                        aria-label={`${folder.name}，${folder.countText}`}
                        data-testid={`fg-mf-folder-btn-${folder.id}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleSelectFolder(folder.id as InteractiveFolderId)
                        }}
                      />
                    )}

                    {hotspotOnF2Card && (
                      <div
                        key={`hs-f2-${hotspotFlashId}`}
                        className="fg-mf-hotspot-flash is-card"
                        data-testid="fg-mf-hotspot-f2"
                        aria-hidden="true"
                      />
                    )}

                    <img
                      src={mapFolderAsset(folder.iconFile)}
                      alt=""
                      className="fg-mf-folder-icon"
                      aria-hidden="true"
                    />

                    <div className="fg-mf-folder-meta">
                      <span className="fg-mf-folder-name">{folder.name}</span>
                      <span className="fg-mf-folder-count">{folder.countText}</span>
                    </div>

                    <button
                      type="button"
                      className={`fg-mf-more-btn ${isF2 ? 'is-f2' : 'is-non-action'}`}
                      aria-label={`${folder.name}更多操作`}
                      aria-haspopup={isF2 ? 'menu' : undefined}
                      aria-expanded={isF2 ? menuOpen : undefined}
                      data-testid={`fg-mf-${folder.id}-more`}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (isF2) {
                          handleToggleF2Menu(e)
                        } else {
                          triggerHotspotHint()
                        }
                      }}
                    >
                      <img src={mapFolderAsset('icon-more.svg')} alt="" aria-hidden="true" />
                      {hotspotRevealF2More && (
                        <div
                          key={`hs-more-${hotspotFlashId}`}
                          className="fg-mf-hotspot-flash"
                          data-testid="fg-mf-hotspot-more"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    {showMenu && (
                      <div
                        className="fg-mf-menu"
                        role="menu"
                        aria-label="F2-高位存储区操作菜单"
                        data-testid="fg-mf-action-menu"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {MAP_FOLDER_MENU_ITEMS.map((item) => {
                          const isUp = item.key === 'up'
                          const isDown = item.key === 'down'
                          const isSortableAction = isUp || isDown
                          const disabled =
                            (isUp && f2AtTop) || (isDown && f2AtBottom)

                          if (!isSortableAction) {
                            return (
                              <div
                                key={item.key}
                                className={`fg-mf-menu-item ${
                                  'danger' in item && item.danger ? 'is-danger' : ''
                                }`}
                                role="presentation"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  triggerHotspotHint()
                                }}
                              >
                                <img
                                  src={mapFolderAsset(item.iconFile)}
                                  alt=""
                                  className="fg-mf-menu-icon"
                                />
                                <span>{item.label}</span>
                              </div>
                            )
                          }

                          const showSortHotspot =
                            hotspotFlashId > 0 && isUp && !disabled

                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="menuitem"
                              className="fg-mf-menu-item is-action"
                              disabled={disabled}
                              data-testid={`fg-mf-menu-${item.key}`}
                              onClick={(e) => handleMoveF2(isUp ? 'up' : 'down', e)}
                            >
                              <img
                                src={mapFolderAsset(item.iconFile)}
                                alt=""
                                className="fg-mf-menu-icon"
                              />
                              <span>{item.label}</span>
                              {showSortHotspot && (
                                <div
                                  key={`hs-sort-${hotspotFlashId}`}
                                  className="fg-mf-hotspot-flash"
                                  data-testid="fg-mf-hotspot-sort"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </aside>

          {/* Right Map Cards Content Panel */}
          <div className="fg-mf-right-pane" data-testid="fg-mf-right-pane">
            {phase !== 'skeleton' && (
              <div
                key={`${renderedId}-${revealKey}`}
                className={`fg-mf-content-layer ${phase === 'entering' ? 'is-entering' : ''}`}
              >
                <div className="fg-mf-right-head">
                  <div className="fg-mf-right-title-group">
                    <span className="fg-mf-right-title-bar" aria-hidden="true" />
                    <span className="fg-mf-right-title" data-testid="fg-mf-right-title">
                      {activeFolderMeta.name}
                    </span>
                    <span className="fg-mf-right-count" data-testid="fg-mf-right-count">
                      {activeFolderMeta.headerCountText}
                    </span>
                  </div>
                  <div className="fg-mf-right-actions" aria-hidden="true">
                    <span className="fg-mf-head-btn is-rename">重命名</span>
                    <span className="fg-mf-head-btn is-delete">删除</span>
                  </div>
                </div>

                <div className="fg-mf-right-toolbar" aria-hidden="true">
                  <div className="fg-mf-toolbar-left">
                    <div className="fg-mf-search-box">
                      <span className="fg-mf-search-placeholder">搜索地图名称/编码/序列号</span>
                      <img src={mapFolderAsset('icon-search.svg')} alt="" className="fg-mf-search-icon" />
                    </div>
                    <div className="fg-mf-filter-btn">
                      <img src={mapFolderAsset('icon-filter.svg')} alt="" className="fg-mf-filter-icon" />
                      <span>筛选条件</span>
                    </div>
                  </div>
                  <div className="fg-mf-view-toggle">
                    <span className="fg-mf-view-btn is-active">
                      <img src={mapFolderAsset('icon-grid.svg')} alt="" />
                    </span>
                    <span className="fg-mf-view-btn">
                      <img src={mapFolderAsset('icon-list.svg')} alt="" />
                    </span>
                  </div>
                </div>

                <div className="fg-mf-card-grid" data-testid="fg-mf-card-grid">
                  {activeMaps.map((card, index) => (
                    <article
                      key={card.id}
                      className="fg-mf-map-card"
                      style={{ '--card-index': index } as React.CSSProperties}
                      data-testid={`fg-mf-map-card-${index}`}
                    >
                      <div className="fg-mf-map-thumb-wrap">
                        <img
                          src={mapFolderAsset(card.thumbnailFile)}
                          alt={card.title}
                          width={218}
                          height={164}
                          className="fg-mf-map-thumb"
                          decoding="async"
                        />
                        {card.active && (
                          <img
                            src={mapFolderAsset('icon-check-badge.svg')}
                            alt=""
                            className="fg-mf-map-check-badge"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="fg-mf-map-body">
                        <div className="fg-mf-map-title-row">
                          <h5 className="fg-mf-map-title">{card.title}</h5>
                          <span className="fg-mf-map-tag">{card.status}</span>
                        </div>

                        <div className="fg-mf-map-meta">
                          <div className="fg-mf-map-meta-row">
                            <span className="fg-mf-map-meta-label">Map ID</span>
                            <span className="fg-mf-map-meta-val">{card.mapId}</span>
                          </div>
                          <div className="fg-mf-map-meta-row">
                            <span className="fg-mf-map-meta-label">最后编辑</span>
                            <span className="fg-mf-map-meta-val">{card.lastEdited}</span>
                          </div>
                        </div>

                        <div className="fg-mf-map-footer" aria-hidden="true">
                          <span
                            className={`fg-mf-card-btn-edit ${
                              card.active ? 'is-disabled-style' : ''
                            }`}
                          >
                            编辑地图
                          </span>
                          <span className="fg-mf-card-btn-copy">创建副本</span>
                          <span className="fg-mf-card-btn-more">
                            <img src={mapFolderAsset('icon-card-more.svg')} alt="" />
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Skeleton Placeholder Overlay (Matches Figma 10974:50860 & 10974:50866) */}
            {(phase === 'skeleton' || phase === 'entering') && (
              <div
                className={`fg-mf-skeleton-layer ${phase === 'entering' ? 'is-fading' : ''}`}
                data-testid="fg-mf-skeleton"
                aria-busy="true"
                aria-label="正在加载地图列表"
              >
                <div
                  className="fg-mf-skel-bar is-strong"
                  style={{ left: 15.76, top: 14.99, width: 144, height: 14 }}
                />
                <div
                  className="fg-mf-skel-bar"
                  style={{ left: 601.32, top: 12.99, width: 90, height: 19 }}
                />
                <div
                  className="fg-mf-skel-bar"
                  style={{ left: 15.76, top: 47.32, width: 168, height: 24 }}
                />
                <div
                  className="fg-mf-skel-bar"
                  style={{ left: 189.76, top: 47.32, width: 78, height: 24 }}
                />

                <div className="fg-mf-skel-grid">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="fg-mf-skel-card" data-testid={`fg-mf-skel-card-${i}`}>
                      <div
                        className="fg-mf-skel-rect"
                        style={{ left: 0, top: 0, width: 218.2, height: 163.66, borderRadius: 4 }}
                      />
                      <div
                        className="fg-mf-skel-rect is-strong"
                        style={{ left: 12, top: 180, width: 132, height: 12 }}
                      />
                      <div
                        className="fg-mf-skel-rect"
                        style={{ left: 172.2, top: 180, width: 34, height: 12 }}
                      />
                      <div
                        className="fg-mf-skel-rect"
                        style={{ left: 12, top: 207, width: 150, height: 8 }}
                      />
                      <div
                        className="fg-mf-skel-rect"
                        style={{ left: 12, top: 223, width: 120, height: 8 }}
                      />
                      <div
                        className="fg-mf-skel-rect"
                        style={{ left: 12, top: 248, width: 62, height: 19 }}
                      />
                      <div
                        className="fg-mf-skel-rect"
                        style={{ left: 81, top: 248, width: 62, height: 19 }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Floating Figma Annotation Badges 02, 03, 04 */}
          <img
            src={mapFolderAsset('pin-02.svg')}
            alt=""
            className="fg-mf-pin"
            style={{ left: 399, top: 586 }}
            aria-hidden="true"
          />
          <img
            src={mapFolderAsset('pin-03.svg')}
            alt=""
            className="fg-mf-pin"
            style={{ left: 497, top: 636 }}
            aria-hidden="true"
          />
          <img
            src={mapFolderAsset('pin-04.svg')}
            alt=""
            className="fg-mf-pin"
            style={{ left: 568, top: 677 }}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  )
}
