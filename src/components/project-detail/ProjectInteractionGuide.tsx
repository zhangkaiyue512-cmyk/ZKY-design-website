import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FlexGalaxyInteractionGuide, type GuideStepItem, type GuideClickCue } from './flexgalaxy/FlexGalaxyInteractionGuide'

type GuideAction = GuideStepItem & { run: () => void }

export function ProjectInteractionGuide({ id, label, actions, stepCue, singleLineCopy, mistakeOnly, compactInline }: {
  id: string
  label: string
  actions: readonly GuideAction[]
  stepCue?: GuideClickCue
  singleLineCopy?: boolean
  mistakeOnly?: boolean
  compactInline?: boolean
}) {
  return <FlexGalaxyInteractionGuide config={{ id, label, steps: actions, singleLineCopy, mistakeOnly, compactInline }} stepCue={stepCue} onSelectStep={index => actions[index]?.run()} />
}

function revealElement(element: HTMLElement | null | undefined, block: ScrollLogicalPosition = 'center') {
  element?.scrollIntoView({ block, behavior: 'instant' })
}

const scrollDescriptions: Record<string, string> = {
  framework: '向下滚动看全图',
  homepage: '滚动展开界面',
  mobile: '滚动查看手机端',
  other: '画面居中后，继续滚动展开其他官网页面',
}

export function ProjectMotionGuide({ kind, id, label, children, preview = false, thumbnails, onReplay, className = 'detail-story__guided-artwork' }: {
  kind: 'scroll' | 'replay' | 'sidebar'
  id: string
  label: string
  children: ReactNode
  preview?: boolean
  className?: string
  thumbnails?: { replay?: string }
  onReplay?: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const [replay, setReplay] = useState(0)
  const [cue, setCue] = useState<GuideClickCue>()
  const pendingSidebar = useRef<(() => void) | null>(null)
  useEffect(() => () => pendingSidebar.current?.(), [])
  const query = (selector: string) => host.current?.querySelector<HTMLElement>(selector)
  const stage = () => query('[data-guide-stage]')
  const restartScroll = () => {
    const track = query('[data-authing-motion-track], [data-authing-motion="framework"]')
    if (!track) {
      revealElement(stage(), 'start')
      return
    }
    if (id === 'framework') {
      const box = track.getBoundingClientRect()
      window.scrollTo({ top: Math.max(0, window.scrollY + box.top + box.height / 2 - window.innerHeight * .95), behavior: 'instant' })
      track.dispatchEvent(new Event('authing:framework-restart'))
      return
    }
    // Land just before the pinned scene engages so its first frame is visible.
    window.scrollTo({ top: Math.max(0, track.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.42), behavior: 'instant' })
  }
  const withSidebar = (selector: string, expand = true) => {
    const sidebar = query('.syrius-sidebar')
    if (!sidebar) return
    if (!preview) revealElement(sidebar)
    pendingSidebar.current?.()
    const connect = () => {
      if (sidebar.dataset.ready !== 'true') return false
      if (expand && sidebar.dataset.collapsed === 'true') {
        sidebar.querySelector<HTMLButtonElement>('.syrius-sidebar__menu')?.click()
        return false
      }
      const button = sidebar.querySelector<HTMLButtonElement>(selector)
        ?? (selector.includes('conversation') && sidebar.dataset.collapsed !== 'true'
          ? sidebar.querySelector<HTMLButtonElement>(selector.includes('select-row') ? '.syrius-sidebar__select-row' : '[data-sidebar-action][aria-expanded]') : null)
      if (!button) return false
      if (button.getAttribute('aria-expanded') !== 'true' || !button.matches('[data-sidebar-action]')) button.click()
      if (!button.hasAttribute('data-sidebar-pin')) button.focus({ preventScroll: true })
      return true
    }
    if (connect()) return
    const observer = new MutationObserver(() => { if (connect()) cancel() })
    const timeout = window.setTimeout(() => cancel(), 8000)
    const cancel = () => {
      observer.disconnect()
      window.clearTimeout(timeout)
      pendingSidebar.current = null
    }
    pendingSidebar.current = cancel
    observer.observe(sidebar, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ready', 'data-collapsed'] })
  }

  const actions: GuideAction[] = kind === 'sidebar' ? [
    { key: 'app', src: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/04-pin.webp`, crop: 'cover', title: '切换置顶', description: '切换应用置顶', run: () => withSidebar('[data-row-action="pinned-app"] [data-sidebar-action], [aria-label="置顶作业规则生成"]') },
    { key: 'select', src: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/04-select.webp`, crop: 'cover', title: '选择会话', description: '切换选中会话', run: () => withSidebar('[data-row-action="conversation"] .syrius-sidebar__select-row') },
    { key: 'more', src: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/04-menu.webp`, crop: 'cover', title: '打开会话菜单', description: '收藏、重命名等', run: () => withSidebar('[data-row-action="conversation"] [data-sidebar-action]') },
    { key: 'sidebar', src: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/04-toggle.webp`, crop: 'cover', title: '展开 / 收起侧栏', description: '切换侧栏的显示状态', run: () => withSidebar('.syrius-sidebar__menu', false) },
  ] : kind === 'scroll' ? [
    { key: 'scroll', title: id === 'framework' ? '从头看缩放' : '从头滚动查看', description: scrollDescriptions[id] ?? '继续滚动推进动效', run: restartScroll },
  ] : [
    { key: 'replay', title: '重播演示', src: thumbnails?.replay, crop: 'cover', description: '原位从头播放', run: () => { if (onReplay) { onReplay(); return } if (!preview && id !== 'syrius-cover' && id !== 'syrius-home') revealElement(stage()); setReplay(value => value + 1) } },
  ]
  return <div ref={host} className={className}>
    <div key={replay} data-guide-stage onClickCapture={event => {
      const target = event.target
      if (!(target instanceof Element) || !event.nativeEvent.isTrusted) return
      const button = target.closest('button')
      let index = -1
      if (kind === 'sidebar' && button?.closest('.syrius-sidebar')) {
        index = button.matches('.syrius-sidebar__menu') ? 3 : button.matches('.syrius-sidebar__select-row') ? 1
          : button.matches('[data-sidebar-action]:not([aria-expanded])') ? 0 : 2
      }
      if (index >= 0) setCue({ index, time: performance.now() })
    }}>{children}</div>
    <ProjectInteractionGuide id={id} label={`${label}交互提示`} stepCue={cue} actions={actions} singleLineCopy={kind === 'sidebar'} compactInline={kind === 'sidebar'} />
  </div>
}
