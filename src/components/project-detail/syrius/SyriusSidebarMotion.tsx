import { ProjectMotionGuide } from '../ProjectInteractionGuide'
import { IconMore } from '@arco-design/web-react/icon'
import { compactAssets, SyriusCompactSidebarItems } from './SyriusCompactSidebarItems'
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import '@arco-design/web-react/es/Button/style/index.css'
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'
import { SyriusHomeMotion } from './SyriusHomeMotion'
import type { GalleryImage } from '../ProjectImageGallery'
import '../../../styles/project-syrius-sidebar.css'

type Board = Pick<GalleryImage, 'src' | 'alt' | 'width' | 'height'>
type Box = readonly [number, number, number, number]

const appWindow: Box = [579, 203, 1450, 772]
const root = `${import.meta.env.BASE_URL}project-details/syrius-ai/sidebar-motion/`
// All crop edges use the same coordinate space as the original artwork.
function bounds([x, y, right, bottom]: Box): CSSProperties {
  return {
    left: `${x / 14.5}%`, top: `${y / 8.15625}%`,
    width: `${(right - x) / 14.5}%`, height: `${(bottom - y) / 8.15625}%`,
  }
}

const apps = [
  { id: 'pinned-app', from: 311, label: '作业规则生成' },
  { id: 'app-ratio', from: 341, label: '人机配比分析' },
  { id: 'app-analysis', from: 371, label: '仓库运营分析' },
  { id: 'app-guide', from: 401, label: '系统操作指导' },
]
const conversations = [
  { id: 'daily', from: 467, label: '每日运营简报' },
  { id: 'conversation', from: 497, label: '分析今日仓库运营情况' },
  { id: 'robot', from: 562, label: '查看当前机器人运行状态' },
  { id: 'standard', from: 592, label: '查询企业仓储作业标准' },
  { id: 'sop', from: 622, label: '仓储 SOP：查询企业仓储作业标准' },
  { id: 'standard-2', from: 652, label: '查询企业仓储作业标准（另一条）' },
  { id: 'efficiency', from: 682, label: '为什么今天拣选效率下降了' },
]
type Row = { id: string; from: number; height: number; at: number; visible: boolean; kind: 'app' | 'chat' | 'heading' | 'space'; label?: string }

function arrangeRows(pins: string[], favorites: string[], hidden: string[]): Row[] {
  let cursor = 311
  const row = (kind: Row['kind'], id: string, from: number, height: number, visible = true, label?: string): Row => {
    const at = cursor
    if (visible) cursor += height
    return { kind, id, from, height, at, visible, label }
  }
  const chat = ({ id, from, label }: typeof conversations[number]) => row('chat', id, from, 30, !hidden.includes(id), label)
  return [
    ...apps.map(({ id, from, label }) => row('app', id, from, 30, pins.includes(id), label)),
    row('space', 'group-space', 431, 6),
    row('heading', 'favorite-title', 437, 30),
    ...conversations.filter(({ id }) => favorites.includes(id)).map(chat),
    row('heading', 'recent-title', 527, 35),
    ...conversations.filter(({ id }) => !favorites.includes(id)).map(chat),
  ]
}

function sprite(row: Row, src: string): CSSProperties {
  const width = 169
  return {
    ...bounds([588, row.at, 757, row.at + row.height]),
    backgroundImage: `url("${src}")`,
    backgroundSize: `${145000 / width}% ${81562.5 / row.height}%`,
    backgroundPosition: `${58800 / (1450 - width)}% ${row.from * 100 / (815.625 - row.height)}%`,
  }
}

function DesignIcon({ name }: { name: 'more' | 'conversation' | 'favorite-selected' | 'arco-pushpin' | 'arco-star' | 'arco-eye-invisible' | 'menu-rename' | 'menu-share' | 'menu-archive' | 'menu-delete' }) {
  if (name === 'more') return <IconMore className="syrius-sidebar__design-icon syrius-sidebar__more-glyph" />
  if (name === 'arco-pushpin') {
    return <span className="syrius-sidebar__design-icon syrius-sidebar__control-glyph"
      style={{ maskImage: `url("${root}${name}.svg")` }} aria-hidden="true" />
  }
  return <img className="syrius-sidebar__design-icon" src={root + name + '.svg'}
    data-menu-symbol={name.startsWith('menu-')} width={name.startsWith('menu-') ? 16 : 18} height={name.startsWith('menu-') ? 16 : 18} alt="" draggable={false} />
}

export function SyriusSidebarMotion({ image, preview = false }: { image: Board; preview?: boolean }) {
  const artwork = useRef<HTMLDivElement>(null)
  const graphics = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(preview)
  const [ready, setReady] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [pins, setPins] = useState(() => apps.map(item => item.id))
  const [favorites, setFavorites] = useState(['daily', 'conversation'])
  const [hidden, setHidden] = useState<string[]>([])
  const [removed, setRemoved] = useState<string[]>([])
  const [names, setNames] = useState<Record<string, string>>({})
  const [panel, setPanel] = useState<{ kind: 'rename' | 'delete' | 'share'; id: string } | null>(null)
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [selected, setSelected] = useState<string | null>(() => {
    const id = new URLSearchParams(location.search).get('demo-chat')
    return conversations.some(chat => chat.id === id) ? id : null
  })
  const [active, setActive] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const actionButtons = useRef(new Map<string, HTMLButtonElement>())
  const firstAction = useRef<HTMLButtonElement>(null)
  const menuArea = useRef<HTMLDivElement>(null)
  const recovery = useRef<HTMLButtonElement>(null)
  const feedbackHotspot = useProjectHotspotFeedback({
    feedbackBoundaryTargets: '.syrius-sidebar__select-row',
    exactTargets: '.syrius-sidebar__row[data-project-hotspot-boundary]',
  })
  const panelFocus = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const board = artwork.current
    if (!board || CSS.supports('font-size', '1cqw')) return

    // Match the cqw design size without changing the modern-browser rendering.
    const sync = () => {
      const width = board.getBoundingClientRect().width
      if (width > 0) {
        board.style.setProperty('--syrius-chat-title-size', `${width * 14 / 1920}px`)
        board.style.setProperty('--syrius-chat-unit', `${width / 100}px`)
      }
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(board)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (panel) panelFocus.current?.focus({ preventScroll: true })
  }, [panel])

  useEffect(() => {
    if (!active) return
    firstAction.current?.focus({ preventScroll: true })
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuArea.current?.contains(event.target) && !(event.target instanceof Element && event.target.closest('[data-sidebar-action]'))) {
        setActive(null)
      }
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [active])

  useEffect(() => {
    const node = artwork.current
    if (!node || near) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setNear(true)
    }, { rootMargin: '400px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [near])

  useEffect(() => {
    if (!near || !graphics.current || !artwork.current) return
    let current = true
    const images = Array.from(artwork.current.querySelectorAll<HTMLImageElement>('img:not(.syrius-home-motion img)'))
    void Promise.all(images.map(img => img.decode())).then(() => {
      if (current) setReady(true)
    }).catch(() => { /* Keep the original board if an asset can't load. */ })
    return () => { current = false }
  }, [near, image.src])

  function togglePin(id: string) {
    const pinned = pins.includes(id)
    const label = apps.find(item => item.id === id)!.label
    setActive(null)
    setCollapsed(false)
    setPins(values => pinned ? values.filter(value => value !== id) : [...values, id])
    setNotice(pinned ? `已取消置顶${label}` : `已置顶${label}`)
  }

  function toggleMenu() {
    setPanel(null)
    setActive(null)
    setCollapsed(value => !value)
  }

  function focusChat(id: string) {
    requestAnimationFrame(() => actionButtons.current.get(id)?.focus({ preventScroll: true }))
  }

  function changeFavorite(id: string) {
    const favorite = favorites.includes(id)
    setFavorites(values => favorite ? values.filter(value => value !== id) : [...values, id])
    setActive(null)
    setNotice(favorite ? '已取消收藏，会话已移至最近' : '已收藏，会话已移至收藏')
    focusChat(id)
  }

  function changeHidden(id: string) {
    const wasHidden = hidden.includes(id)
    if (!wasHidden && selected === id) setSelected(null)
    setHidden(values => wasHidden ? values.filter(value => value !== id) : [...values, id])
    setActive(null)
    setNotice(wasHidden ? '已恢复会话' : '已归档会话')
    if (wasHidden) focusChat(id)
    else requestAnimationFrame(() => recovery.current?.focus({ preventScroll: true }))
  }

  const rows = arrangeRows(pins, favorites, [...hidden, ...removed])
  const activeRow = rows.find(row => row.id === active && row.visible)
  const label = (id: string) => names[id] ?? conversations.find(row => row.id === id)?.label ?? ''

  function showPanel(kind: 'rename' | 'delete' | 'share', id: string) {
    setActive(null)
    setPanel({ kind, id })
    setCopied(false)
    if (kind === 'rename') setDraft(label(id))
    if (kind === 'share') {
      const url = new URL(location.href)
      url.searchParams.set('demo-chat', id)
      url.hash = 'syrius-sidebar'
      setDraft(url.toString())
    }
  }

  function closePanel() {
    if (panel) focusChat(panel.id)
    setPanel(null)
  }

  function saveName() {
    if (!panel || !draft.trim()) return
    setNames(values => ({ ...values, [panel.id]: draft.trim() }))
    setNotice('已重命名会话')
    closePanel()
  }

  function deleteDemoChat() {
    if (!panel) return
    setRemoved(values => [...values, panel.id])
    if (selected === panel.id) setSelected(null)
    setPanel(null)
    setNotice('已删除演示会话')
    setFeedback('已删除演示会话')
  }

  async function copyDemoLink() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
    } catch {
      panelFocus.current?.select()
      setNotice('请手动复制链接')
    }
  }

  function handleArtworkClick(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return
    if (event.target.closest('button, input, select, textarea, a, [role="button"]')) {
      if (event.target.closest('.syrius-sidebar__menu, [data-sidebar-pin]')) feedbackHotspot.clear()
      else feedbackHotspot.capture(event)
      return
    }
    if (!ready || !event.nativeEvent.isTrusted) return
    // The portrait around the simulated product is still a gallery image.
    const host = event.currentTarget
    const rect = host.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width * 1450
    const y = (event.clientY - rect.top) / rect.height * 815.625
    const [left, top, right, bottom] = appWindow
    if (x < left || x > right || y < top || y > bottom) return
    event.stopPropagation()
    const actionPanel = host.querySelector<HTMLElement>('.syrius-sidebar__action-panel')
    feedbackHotspot.hint(host, actionPanel ?? host)
  }

  const recentTitleY = rows.find(row => row.id === 'recent-title')!.at
  const recoverId = hidden[hidden.length - 1]
  const recoverName = recoverId ? label(recoverId) : undefined
  const pinned = pins.includes('pinned-app')
  const [tooltip, setTooltip] = useState<{ label: string; x: number; y: number } | null>(null)
  const menuLabel = collapsed ? '展开侧边栏' : '收起侧边栏'
  const showTooltip = (target: HTMLButtonElement, label: string) => {
    if (!artwork.current) return
    const host = artwork.current.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    if (!host.width || !host.height) return
    setTooltip({ label, x: (box.right - host.left) * 100 / host.width, y: (box.top + box.height / 2 - host.top) * 100 / host.height })
  }
  const tipEvents = (label: string) => ({
    onPointerEnter: (e: React.PointerEvent<HTMLButtonElement>) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') showTooltip(e.currentTarget, label) },
    onPointerLeave: () => setTooltip(null),
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => { if (e.currentTarget.matches(':focus-visible')) showTooltip(e.currentTarget, label) },
    onBlur: () => setTooltip(null),
  })
  const layer = (name: string, box: Box) => (
    <img className={`syrius-sidebar__layer syrius-sidebar__${name}`} src={root + name + '.webp'}
      alt="" draggable={false} style={bounds(box)} />
  )

  return (
    <div ref={artwork} className="syrius-sidebar" data-gallery-open-live="" onClickCapture={handleArtworkClick} data-hotspot-hint={feedbackHotspot.isHinting || undefined}
      data-ready={ready} data-collapsed={collapsed} data-pinned={pinned} data-favorite={favorites.includes('conversation')} data-hidden={hidden.includes('conversation')}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}>
      <img className="syrius-sidebar__original" src={image.src} alt={image.alt} width={image.width}
        height={image.height} loading={preview ? 'eager' : 'lazy'} decoding="async" draggable={false} />
      <SyriusHomeMotion image={image} preview={preview} embedded />
      {tooltip && <span className="syrius-sidebar__floating-tip" data-sidebar-tooltip aria-hidden="true"
        style={{ left: `${tooltip.x}%`, top: `${tooltip.y}%` }}>{tooltip.label}</span>}
      {near && <div ref={graphics} className="syrius-sidebar__graphics" aria-hidden="true">
        {layer('extended-surface', [579, 203, 763, 772])}
        <div className="syrius-sidebar__rail">
          <div className="syrius-sidebar__rail-source" style={{ backgroundImage: `url("${image.src}")` }} />
          {layer('clean', [588, 311, 757, 735])}
          {rows.map(row => <div key={row.id} className="syrius-sidebar__sprite"
            data-row={row.id} data-off={!row.visible} data-kind={row.kind} data-renamed={!!names[row.id]} style={sprite(row, image.src)}>
              {names[row.id] && <span className="syrius-sidebar__renamed">{names[row.id]}</span>}
            </div>)}
          {layer('rail-label-mask', [588, 291, 611, 306])}
          {layer('menu-glyph-cover', [590, 745, 608, 761])}
        </div>
        <div className="syrius-sidebar__compact" style={bounds([579, 203, 621.37, 772])}>
          <SyriusCompactSidebarItems appIds={apps.filter(app => pins.includes(app.id)).map(app => app.id)}/>
        </div>
      </div>}
      {ready && <>
        {!collapsed && [['新建对话', 218], ['搜索对话', 248]].map(([label, from]) => (
          <div key={label} data-gallery-no-zoom="" className="syrius-sidebar__row syrius-sidebar__row--passive"
            style={bounds([586, Number(from), 756, Number(from) + 26])} aria-hidden="true" />
        ))}
        <button className="syrius-sidebar__row syrius-sidebar__menu"
          style={bounds([588.15, 741.4, 612.2, 765.45])}
          type="button" aria-label={menuLabel} aria-expanded={!collapsed} {...tipEvents(menuLabel)} onClick={() => { setTooltip(null); toggleMenu() }}>
          <img className="syrius-sidebar__compact-panel" src={compactAssets + 'panel.svg'} alt="" />
        </button>
        {!collapsed && rows.filter(row => row.visible && (row.kind === 'app' || row.kind === 'chat')).map(row => (
          <div key={row.id} className="syrius-sidebar__row" data-gallery-no-zoom="" data-row-action={row.id} data-project-hotspot-boundary={row.kind === 'chat' ? '' : undefined}
            data-open={active === row.id} data-selected={row.kind === 'chat' && selected === row.id}
            style={bounds([586, row.at, 756, row.at + row.height])}>
            {row.kind === 'app' ? <button className="arco-btn arco-btn-text arco-btn-size-mini arco-btn-icon-only syrius-sidebar__row-action" data-sidebar-action="" data-sidebar-pin="" type="button" aria-label={`取消置顶${row.label}`} data-tooltip="取消置顶"
              onClick={() => togglePin(row.id)}><DesignIcon name="arco-pushpin" /></button>
              : <>
                <button className="syrius-sidebar__select-row" type="button" aria-label={label(row.id)}
                  aria-pressed={selected === row.id} onClick={() => { setSelected(row.id); setActive(null) }}>
                  <DesignIcon name="conversation" />
                  <span className="syrius-sidebar__chat-title">{label(row.id)}</span>
                </button>
                <button ref={(node: HTMLButtonElement | null) => { if (node) actionButtons.current.set(row.id, node); else actionButtons.current.delete(row.id) }}
                  className="arco-btn arco-btn-text arco-btn-size-mini arco-btn-icon-only syrius-sidebar__row-action" data-sidebar-action="" type="button"
                  aria-label={`${label(row.id)}：更多操作`} aria-expanded={active === row.id} {...tipEvents("更多操作")}
                  onClick={() => { setSelected(row.id); setActive(value => value === row.id ? null : row.id) }}><DesignIcon name="more" /></button>
              </>}
          </div>
        ))}
        {!pinned && <div className="syrius-sidebar__row syrius-sidebar__row--recommended" style={bounds([903, 616, 1037, 642])}>
          <button className="arco-btn arco-btn-text arco-btn-size-mini arco-btn-icon-only syrius-sidebar__row-action" data-sidebar-action="" data-sidebar-pin="" type="button"
            aria-label="置顶作业规则生成" data-tooltip="置顶" onClick={() => togglePin('pinned-app')}><DesignIcon name="arco-pushpin" /></button>
        </div>}
        {!collapsed && recoverId && <button ref={recovery} type="button"
          className="syrius-sidebar__restore" style={bounds([654, recentTitleY - 2, 753, recentTitleY + 30])}
          onClick={() => changeHidden(recoverId)} aria-label={`取消隐藏${recoverName}`}>取消隐藏</button>}
        {!collapsed && activeRow && <div ref={menuArea} className="syrius-sidebar__actions"
          style={{ left: `${757 / 14.5}%`, '--syrius-menu-anchor': `${(activeRow.at + 14) / 8.15625}%` } as CSSProperties}
          data-gallery-no-zoom="" role="group" aria-label="会话操作"
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              setActive(null)
              focusChat(activeRow.id)
              return
            }
            if (!event.metaKey || event.altKey || event.ctrlKey) return
            const handlers: Record<string, () => void> = {
              KeyP: () => changeFavorite(activeRow.id),
              KeyR: () => showPanel('rename', activeRow.id),
              KeyC: () => showPanel('share', activeRow.id),
              KeyA: () => changeHidden(activeRow.id),
              KeyD: () => showPanel('delete', activeRow.id),
            }
            const action = handlers[event.code]
            if (action && (event.code === 'KeyD' ? !event.shiftKey : event.shiftKey)) {
              event.preventDefault()
              event.stopPropagation()
              action()
            }
          }}>
          <button ref={firstAction} type="button" aria-keyshortcuts="Meta+Shift+P" onClick={() => changeFavorite(activeRow.id)}>
            {favorites.includes(activeRow.id) ? <DesignIcon name="favorite-selected" /> : <DesignIcon name="arco-star" />}
            <span>{favorites.includes(activeRow.id) ? '取消收藏' : '收藏会话'}</span>
            <kbd aria-hidden="true"><span>⇧</span><span>⌘</span><span>P</span></kbd>
          </button>
          <button type="button" aria-keyshortcuts="Meta+Shift+R" onClick={() => showPanel('rename', activeRow.id)}>
            <DesignIcon name="menu-rename" /><span>重命名</span><kbd aria-hidden="true"><span>⇧</span><span>⌘</span><span>R</span></kbd>
          </button>
          <button type="button" aria-keyshortcuts="Meta+Shift+C" onClick={() => showPanel('share', activeRow.id)}>
            <DesignIcon name="menu-share" /><span>分享</span><kbd aria-hidden="true"><span>⇧</span><span>⌘</span><span>C</span></kbd>
          </button>
          <button type="button" aria-keyshortcuts="Meta+Shift+A" onClick={() => changeHidden(activeRow.id)}>
            <DesignIcon name="menu-archive" /><span>归档</span><kbd aria-hidden="true"><span>⇧</span><span>⌘</span><span>A</span></kbd>
          </button>
          <div className="syrius-sidebar__menu-divider" role="separator" />
          <button type="button" className="syrius-sidebar__menu-delete" aria-keyshortcuts="Meta+D" onClick={() => showPanel('delete', activeRow.id)}>
            <DesignIcon name="menu-delete" /><span>删除</span><kbd aria-hidden="true"><span /><span>⌘</span><span>D</span></kbd>
          </button>
        </div>}
        {panel && <div className="syrius-sidebar__action-panel" role="group" aria-label={{ rename: '重命名会话', delete: '删除会话', share: '分享会话' }[panel.kind]}
          data-gallery-no-zoom="" onKeyDown={event => {
            if (event.key === 'Escape') { event.stopPropagation(); closePanel() }
          }}>
          {panel.kind === 'rename' ? <form onSubmit={event => { event.preventDefault(); saveName() }}>
            <label htmlFor={`syrius-chat-name-${preview}`}>重命名会话</label>
            <input ref={panelFocus} id={`syrius-chat-name-${preview}`} value={draft} maxLength={60} onChange={event => setDraft(event.target.value)} />
            <div><button type="button" onClick={closePanel}>取消</button><button type="submit" disabled={!draft.trim()}>保存</button></div>
          </form> : panel.kind === 'share' ? <>
            <p>分享演示链接</p>
            <input ref={panelFocus} aria-label="演示会话链接" value={draft} readOnly onClick={event => event.currentTarget.select()} />
            <div><button type="button" onClick={closePanel}>关闭</button><button type="button" onClick={() => void copyDemoLink()}>{copied ? '已复制' : '复制链接'}</button></div>
          </> : <>
            <p>删除「{label(panel.id)}」？</p><small>只移除此页的演示会话。</small>
            <div><button type="button" autoFocus onClick={closePanel}>取消</button><button type="button" className="syrius-sidebar__menu-delete" onClick={deleteDemoChat}>确认删除</button></div>
          </>}
        </div>}
        {feedback && <button type="button" className="syrius-sidebar__feedback"
          onClick={() => { setRemoved(values => values.slice(0, -1)); setFeedback(''); setNotice('已撤销删除') }}>
          {feedback} · 撤销
        </button>}
        {feedbackHotspot.overlay}
        <span className="syrius-sidebar__status" role="status">{notice}</span>
      </>}
    </div>
  )
}

export function SyriusSidebarMotionPreview({ image }: { image: Board }) {
  return <ProjectMotionGuide id="syrius-preview-sidebarmotion" label="侧边栏" kind="sidebar" preview><SyriusSidebarMotion image={image} preview /></ProjectMotionGuide>
}
