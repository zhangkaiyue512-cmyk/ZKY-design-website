import { SyriusBrowserAddress } from './SyriusBrowserAddress'
import { SyriusPinnedBusinessRows } from './SyriusCompactSidebarItems'
import { SyriusFlowLayers } from './SyriusFlowLayers'
import { SyriusWarehouseSelector } from './SyriusWarehouseSelector'
import { SyriusVoiceInput } from './SyriusVoiceInput'
import { SyriusDepthIcon } from './SyriusDepthIcon'
import { SyriusIntentAvatar, syriusIntentRobotSource } from './SyriusIntentAvatar'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { SyriusReplyIcon, syriusReplyIcons } from './SyriusReplyIcons'
import type { GalleryImage } from '../ProjectImageGallery'
import type { GuideClickCue } from '../flexgalaxy/FlexGalaxyInteractionGuide'
import { SyriusSequenceBridge, SyriusStepGuide, useSyriusSequenceGuide } from './SyriusStepGuide'
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'
import './general-qa.css'
import './board-prompt.css'
import './thinking-stars.css'

import { GalleryArtworkLoading } from '../GalleryArtworkLoading'
import { useInitialArtworkLayers, useProgressiveArtwork } from '../useProgressiveArtwork'

import { syriusGeneralQAFirstFrame } from '../galleryFirstFrames'

export const syriusGeneralQANode = '10169:203775'
const assets = `${import.meta.env.BASE_URL}project-details/syrius-ai/general-qa/`
const question = '今天天气怎么样？'
const recommendations = ['分析今日机器人的整体作业效率', '查看当前的机器人运行状态']
const intent = [
  { lead: '识别用户意图：', accent: '日常天气咨询', tail: '。' },
  { lead: '获取所在城市，', accent: '调用天气查询服务', tail: '。' },
  { lead: '无需复杂业务推理，切换至', accent: '轻量响应模式', tail: '。' },
] as const
const intentStarts = [1600, 2020, 2450]
const loadingAt = 2800
const answerAt = 3220
const answerDoneAt = 5720
const recommendAt = 5800
const intentRollDuration = 240
const intentRowHeight = 22
const marks = [400, intentStarts[0], loadingAt, answerAt, recommendAt, 6000]
const label = ['自然语言输入', '意图解析识别', '轻量化加载', '通用问答生成', '关联业务推荐', '引导业务探索']
const labelY = [365, 437, 591, 663, 860, 957]
const strategyArrowTop = labelY[0]
const strategyArrowEnd = labelY[labelY.length - 1] + 20
const duration = 6300
const sentAt = 1200
const capture = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n))
type Board = Pick<GalleryImage, 'src' | 'alt' | 'width' | 'height'>
const ReplayContext = createContext<RefObject<(() => void) | null> | null>(null)
const rect = (x: number, y: number, width: number, height?: number) => ({ left: x, top: y, width, height })
const icons = ['a', 'b', 'c', 'd', 'e']
const sidebarAssets = `${import.meta.env.BASE_URL}project-details/syrius-ai/sidebar-motion/`

// One clock drives both regions, including the dot wave and every intermediate text state.
function useClock(host: RefObject<HTMLDivElement | null>) {
  const [time, setTime] = useState(-1)
  const [onScreen, setOnScreen] = useState(false)
  const elapsed = useRef(-1)
  const limit = useRef(duration)
  const frame = useRef(0)
  const last = useRef<number | null>(null)
  const visible = useRef(false)
  const tick = useRef<(now: number) => void>(() => {})
  const running = () => visible.current && !document.hidden && elapsed.current >= sentAt && elapsed.current < limit.current
  const schedule = useCallback(() => {
    if (!frame.current && running()) frame.current = requestAnimationFrame(now => tick.current(now))
  }, [])
  tick.current = now => {
    frame.current = 0
    if (!running()) { last.current = null; return }
    if (last.current !== null) {
      elapsed.current = Math.min(limit.current, elapsed.current + now - last.current)
      setTime(elapsed.current)
    }
    last.current = now
    schedule()
  }
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    last.current = null
  }, [])
  const reset = useCallback(() => {
    stop()
    elapsed.current = -1
    limit.current = duration
    setTime(-1)
  }, [stop])
  useEffect(() => {
    if (!host.current) return
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = Boolean(entry?.isIntersecting && entry.intersectionRatio >= .1)
      setOnScreen(visible.current)
      if (visible.current) schedule()
      else stop()
    }, { threshold: .1 })
    observer.observe(host.current.closest('.detail-story__guided-artwork') ?? host.current)
    const visibility = () => document.hidden ? stop() : schedule()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      stop()
    }
  }, [host, schedule, stop])
  const playThrough = useCallback((until: number) => {
    if (elapsed.current >= until) return
    limit.current = until
    if (elapsed.current < sentAt) {
      elapsed.current = sentAt
      setTime(elapsed.current)
    }
    last.current = null
    schedule()
  }, [schedule])
  const submit = useCallback(() => {
    if (elapsed.current < sentAt) playThrough(duration)
  }, [playThrough])
  return { time, reset, submit, onScreen }
}

const weather = [
  [3220, 3720, '根据 2026 年 7 月 12 日北京市气象台发布的天气预报，北京有分散性雷阵雨，气温较高，空气湿度较大。'],
  [3720, 3860, '天气概况'],
  [3870, 4120, '天气：雷阵雨转多云'],
  [4150, 4360, '最高气温：33℃'],
  [4370, 4560, '最低气温：25℃'],
  [4570, 4740, '风力：2～3级'],
  [4760, 4910, '出行建议'],
  [4920, 5310, '朝阳区等部分区域降雨较为明显，外出建议携带雨具，注意防暑降温，避开积水路段。'],
  [5320, 5720, '如果您有仓储运营安排，建议提前关注降雨天气对物流运输、库内环境及设备运行的影响。'],
] as const

function stream(text: string, time: number, from: number, to: number) {
  return text.slice(0, Math.ceil(text.length * capture((time - from) / (to - from))))
}

function appear(time: number, from: number, reduce: boolean): CSSProperties {
  const p = time < from ? 0 : reduce ? 1 : 1 - Math.pow(1 - capture((time - from) / 240), 3)
  return { opacity: p, transform: `translateY(${reduce ? 0 : (1 - p) * 8}px)`, visibility: time >= from ? 'visible' : 'hidden' }
}

function DotWave({ time, active, reduce }: { time: number; active: boolean; reduce: boolean }) {
  return <span className="p11-wave" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => {
    const ms = time - loadingAt - i * 100
    const phase = ms < 0 ? 1 : ms % 600 / 600
    const peak = phase < .6 && active && !reduce ? Math.sin(phase / .6 * Math.PI) : 0
    return <img key={i} src={assets + `dot-${i + 1}.svg`} alt="" width="3" height="3"
      style={{ transform: `translateY(${-peak * 3}px) scaleY(${1 + peak * .65})` }} />
  })}</span>
}

function IntentText({ index }: { index: number }) {
  const { lead, accent, tail } = intent[index]
  return <span>{lead}{accent}{tail}</span>
}

function Answer({ time, mini, reduce }: { time: number; mini?: boolean; reduce: boolean }) {
  return <div className={mini ? 'p11-answer p11-answer--mini' : 'p11-answer'}>
    {weather.map(([start, end, line], i) => {
      const visible = time >= start
      const text = reduce ? (visible ? line : '') : stream(line, time, start, end)
      return <div key={line} className={i === 1 || i === 6 ? 'p11-answer-title' : i >= 2 && i <= 5 ? 'p11-answer-bullet' : 'p11-answer-text'}
        style={{ visibility: visible ? 'visible' : 'hidden' }} aria-hidden={!visible}>
        <span className="p11-answer-sizing" aria-hidden="true">{line}</span><span className="p11-answer-run">{text}</span>
      </div>
    })}
    <div className="p11-answer-actions" style={appear(time, answerDoneAt, reduce)} aria-hidden="true">
      {syriusReplyIcons.map(icon => <SyriusReplyIcon key={icon} icon={icon} size={mini ? 9 : 15} />)}<span>07-12 13:22</span>
    </div>
  </div>
}

function Recommendations({ time, mini, reduce }: { time: number; mini?: boolean; reduce: boolean }) {
  return <div className={mini ? 'p11-recs p11-recs--mini' : 'p11-recs'}>
    <div className="p11-recs-title" style={appear(time, recommendAt, reduce)}><img src={assets + 'sparkle.svg'} alt="" />你可能还想问</div>
    <div className="p11-recs-items">{recommendations.map((name, index) => <span key={name} style={appear(time, recommendAt + 140 + index * 120, reduce)}>{name}<img className="p11-recs-arrow" src={`${import.meta.env.BASE_URL}project-details/syrius-ai/workflow/followup-arrow.svg`} alt="" draggable={false} /></span>)}</div>
  </div>
}

function Strategy({ time, reduce }: { time: number; reduce: boolean }) {
  const arrowLength = marks.reduce((previous, start, i) => {
    if (time < start) return previous
    const from = i ? labelY[i - 1] - strategyArrowTop + 20 : 0
    const to = (i === marks.length - 1 ? strategyArrowEnd : labelY[i] + 20) - strategyArrowTop
    return from + (to - from) * (reduce ? 1 : capture((time - start) / (i === marks.length - 1 ? duration - start : 240)))
  }, 0)
  return <div className="p11-strategy" data-gallery-no-zoom>
    <div className="p11-flow-line" aria-hidden="true" style={{ top: strategyArrowTop, height: arrowLength }} />
    {label.map((name, i) => <div key={name} className="p11-strategy-label" data-flow-node={i + 1}
      style={{ top: labelY[i], ...appear(time, marks[i], reduce) }}>{name}</div>)}
    <div className="p11-question-mini" style={{ top: 365, ...appear(time, 480, reduce) }}>
      {reduce ? question : stream(question, time, 400, 1200)}
    </div>
    {intent.map(({ accent }, i) => <div key={accent} className="p11-intent-mini" data-intent-card={i + 1}
      style={{ top: 437 + i * 44, ...appear(time, intentStarts[i] + 80, reduce) }}><span className="p11-intent-mini-avatar" aria-hidden="true"><img src={syriusIntentRobotSource} alt="" draggable={false} /></span><IntentText index={i} /></div>)}
    <div className="p11-loading-mini" style={{ top: 591, ...appear(time, loadingAt + 50, reduce) }}>
      <DotWave time={time} active={time < answerAt} reduce={reduce} />
    </div>
    <div className="p11-answer-mini" style={{ top: 663, ...appear(time, answerAt + 65, reduce) }}><Answer time={time} mini reduce={reduce} /></div>
    <div className="p11-recs-mini" style={{ top: 860, ...appear(time, recommendAt + 65, reduce) }}><Recommendations time={time} mini reduce={reduce} /></div>
  </div>
}

const appCards = [
  ['智能业务配置', '描述业务需求，生成可确认的配置方案', '作业规则生成', '载具与容器组合', '地图与库位配置'],
  ['高频 AI 工具箱', '快速分析运营数据与资源分配', '仓库运营分析', '人机配比分析', '拣选效率分析'],
  ['企业知识大模型', '查询企业规范与系统操作方法', '仓储知识 Q&A', '商品存储规范', '系统操作指导'],
]
function HomeContent({ time, reduce }: { time: number; reduce: boolean }) {
  const remaining = time < 1200 ? 1 : reduce ? 0 : 1 - capture((time - 1200) / 240)
  return <div style={{ opacity: remaining, visibility: remaining ? 'visible' : 'hidden' }} aria-hidden>
    <div className="p11-hero">
      <img className="p11-robot" alt="" src={assets + 'home-robot.webp'} />
      <h3>Syrius，<span>让仓储运营更智能</span></h3>
    </div>
    <div className="p11-home-recs"><p>为您推荐以下热门应用</p>
      <div className="p11-home-cards">{appCards.map(([title, description, ...items], i) =>
        <div key={title} className="p11-app-card"><b>{title}</b><small>{description}</small>
          <ul>{items.map((name, j) => <li key={name}><img alt="" src={assets + `app-${i * 3 + j + 1}.${i === 2 && j === 0 ? 'svg' : 'webp'}`} />{name}</li>)}</ul>
          <div className="p11-app-art"><img src={assets + `illustrations-${i ? '23' : '1'}.webp`} alt="" /></div>
        </div>)}</div>
    </div>
  </div>
}

function ProductChrome({ chat }: { chat: boolean }) {
  const rows = (items: string[], sources: string[]) => items.map((name, index) =>
    <div className="p11-side-row" key={name + index} data-selected={chat && name === question}>
      <img src={sources[index] ?? sidebarAssets + 'conversation.svg'} alt="" /><span>{name}</span>
    </div>)
  const recent = ['查看当前机器人的运行状态', '查询企业仓储作业标准', '仓储 SOP：查询企业仓储作业标准', '查询企业仓储作业标准', '为什么今天拣选效率下降了']
  return <>
    <div className="p11-topbar" aria-hidden>
      <strong><img src={assets + 'logo.svg'} alt="" />Syrius.AI</strong>
      <nav><span>智能对话</span><span>应用市场</span><span>知识库</span><span>系统管理</span></nav>
      <SyriusWarehouseSelector/>
    </div>
    <div className="p11-side" aria-hidden>
      {rows(['新建对话', '搜索对话'], [assets + 'new-chat.svg', assets + 'search.svg'])}
      <h4>置顶</h4>
      <SyriusPinnedBusinessRows/>
      <h4>收藏</h4>
      {rows(['每日运营简报', '分析今日仓库运营情况'], [])}
      <h4>最近</h4>
      {rows(chat ? [question, ...recent] : recent, [])}
      <div className="p11-side-row p11-side-collapse"><img src={assets + 'panel.svg'} alt="" /><span>收起菜单</span></div>
    </div>
  </>
}

const idleGlowTrail = Array.from({ length: 24 }, (_, index) => {
  const t = index / 23
  return {
    '--syrius-glow-start': -index * .66,
    stroke: `color-mix(in srgb, #AE48FF ${(1 - t) * 100}%, #53D1FF)`,
    opacity: Math.min(1, index / 7, (23 - index) / 4),
  } as CSSProperties
})

function InputIdleGlow() {
  return <svg className="p11-idle-glow" viewBox="0 0 844 144" aria-hidden="true">
    {['halo', 'ribbon'].map(kind => <g key={kind} className={`p11-idle-glow__${kind}`}>
      {idleGlowTrail.map((style, i) => <rect key={i} x="1" y="1" width="842" height="142" rx="24"
        pathLength="100" style={style} />)}
    </g>)}
  </svg>
}

const GeneralQACue = createContext<(cue?: GuideClickCue) => void>(() => {})

function Product({ time, reduce, onScreen, submit }: { time: number; reduce: boolean; onScreen: boolean; submit: () => void }) {
  const progress = time < 0 ? 'IDLE' : time < 1600 ? 'INPUT' : time < loadingAt ? 'INTENT_ANALYSIS' : time < answerAt ? 'LIGHT_LOADING'
    : time < recommendAt ? 'ANSWER_STREAMING' : time < duration ? 'RECOMMENDATION' : 'COMPLETED'
  const moved = time < 1200 ? 0 : reduce ? 1 : 1 - (1 - capture((time - 1200) / 400)) ** 3
  const composerTop = 335 + 350 * moved
  const awaitingSend = time < sentAt
  const setGuideCue = useContext(GeneralQACue)
  const index = time >= intentStarts[2] ? 2 : time >= intentStarts[1] ? 1 : 0
  const activeIntent = intent[index]
  const depthOff = time >= intentStarts[2]
  const cue = useProjectHotspotFeedback({ opacityHintTargets: 'button[data-syrius-send]', squareHintTargets: '.p10-send, button[data-syrius-send], [data-main=send], .p12-primary[data-main=confirm], .p12-form-action[data-main=publish]' })
  const roll = reduce || index === 0 ? 1 : capture((time - intentStarts[index]) / intentRollDuration)
  const rollEase = roll * roll * (3 - 2 * roll)
  const barMotion = index === 0 ? 0 : index - 1 + rollEase
  return <div className="p11-product" data-p11-phase={progress} data-idle-motion={onScreen && time < 0 && !reduce} data-gallery-no-zoom
    onClick={event => {
      if (awaitingSend && event.target instanceof Element && !event.target.closest('button,a,input,[role="button"]')
        && cue.hint(event.currentTarget, event.currentTarget, '[data-syrius-send]'))
        setGuideCue({ index: 0, time: performance.now() })
    }}>
    <div className="p11-product-backdrop" data-chat={!awaitingSend} style={{'--p11-home-backdrop': `url(${import.meta.env.BASE_URL}project-details/syrius-ai/workflow/home-bg.webp)`, '--p11-chat-backdrop': `url(${import.meta.env.BASE_URL}project-details/syrius-ai/professional-qa/chat-background-clean.webp)` } as CSSProperties} aria-hidden />
    <ProductChrome chat={!awaitingSend} />
    <HomeContent time={time} reduce={reduce} />
    {time >= 1200 && <div className="p11-conversation" style={{ height: composerTop }} aria-label="天气问答演示">
      <div className="p11-thread-title" style={appear(time, 1350, reduce)}>今天天气怎么样？<small>内容由 AI 生成</small></div>
      <div className="p11-user-message" style={appear(time, 1290, reduce)}><div>{question}</div><small><img src={assets + 'message-copy-figma.svg'} width={16} height={16} alt="复制" />07-12 13:22</small></div>
      {time >= 1600 && time < loadingAt && <div className="p11-thinking">
        <span className="p11-stars syrius-thinking-glyph" aria-hidden="true">{icons.map((letter, i) => {
          const wave = reduce ? 1 : .5 + .5 * Math.sin(((time - 1600) / 2000 - i * .16) * Math.PI * 2)
          return <img key={letter} src={assets + `star-${letter}.svg`} alt=""
            style={{ transform: `scale(${.84 + .24 * wave})`, opacity: i === 0 ? 1 : .58 + .42 * wave }} />
        })}</span>
        <span>{index === 2 ? '轻量响应' : '正在解析意图…'}</span>
      </div>}
      <div className="p11-intent-bar" style={appear(time, 1600, reduce)}
        data-intent-step={time < 1600 ? undefined : index + 1}
        aria-label={time < 1600 ? undefined : `${activeIntent.lead}${activeIntent.accent}${activeIntent.tail}`}>
        {time >= 1600 && <SyriusIntentAvatar once />}
        <div className="p11-intent-window" aria-hidden="true"><div style={{ transform: `translateY(${-intentRowHeight * barMotion}px)` }}>
          {intent.map(({ accent }, i) => <div key={accent}><IntentText index={i} /></div>)}
        </div></div>
      </div>
      {time >= loadingAt && time < answerAt && <div className="p11-loading" aria-label="轻量化加载"><DotWave time={time} active reduce={reduce} /></div>}
      {time >= answerAt && <div className="p11-live-response">
        <div className="p11-live-answer"><Answer time={time} reduce={reduce} /></div>
        {time >= recommendAt && <div className="p11-live-recs"><Recommendations time={time} reduce={reduce} /></div>}
      </div>}
    </div>}
    <div className="p11-input" style={{ top: composerTop }} data-thinking={time >= 1600 && !depthOff} data-off={depthOff}>
      {time < 0 && !reduce && <InputIdleGlow />}
      <div className="p11-input-value" aria-hidden>
        {awaitingSend ? question : <span>发消息、输入@选择技能</span>}
      </div>
      <div className="p11-tools">
        <span><img src={assets + 'paperclip-toolbar-compact.svg'} alt="" style={{width:16,height:16,maxWidth:'none',flex:'none',marginInline:-1}} /></span>
        <span><img src={assets + 'mention-toolbar-compact.svg'} alt="" style={{width:16,height:16,maxWidth:'none',flex:'none',marginInline:-1}} /></span>
        <span data-depth><SyriusDepthIcon compactVoice/>深度思考</span>
        <span><img src={assets + 'knowledge-toolbar-compact.svg'} alt="" style={{width:16,height:16,maxWidth:'none',flex:'none',marginInline:-1}} />企业知识库</span>
        <SyriusVoiceInput className="p11-mic" size={14}/>
        {time < 1200
          ? <button className="p11-send" data-ready="true" data-syrius-send type="button" aria-label="发送消息，开始天气问答演示" onClick={() => { cue.clear(); setGuideCue(undefined); submit() }}><img src={assets + 'send.svg'} alt="" /></button>
          : <span className="p11-send" aria-hidden="true"><img src={assets + 'send.svg'} alt="" /></span>}
      </div>
    </div>
    {cue.overlay}
  </div>
}

export function SyriusGeneralQAGuide({ children, thumbnail: _thumbnail }: { children: ReactNode; thumbnail?: string }) {
  const guideReplay = useRef<(() => void) | null>(null)
  const { bridge, sequence } = useSyriusSequenceGuide()
  const [stepCue, setStepCue] = useState<GuideClickCue>()
  useEffect(() => {
    if (!stepCue) return
    const timer = window.setTimeout(() => setStepCue(undefined), matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 900)
    return () => window.clearTimeout(timer)
  }, [stepCue])
  return <SyriusSequenceBridge.Provider value={bridge}><ReplayContext.Provider value={guideReplay}><GeneralQACue.Provider value={setStepCue}>
    <SyriusStepGuide replayPill mistakeOnly stepCue={stepCue} sequence={sequence} id="syrius-general-qa" label="通用问答交互提示" onReplay={() => { setStepCue(undefined); guideReplay.current?.() }} replayCard={{ title: '重播通用问答', description: '重问今日天气', image: assets + 'guide.webp' }} steps={[
      { key: 'send', image: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/11-send.webp`, title: '发送天气问题', description: '发起天气问答', target: '[data-syrius-send]:not(:disabled)' },
    ]}>{children}</SyriusStepGuide>
  </GeneralQACue.Provider></ReplayContext.Provider></SyriusSequenceBridge.Provider>
}

export function SyriusGeneralQA({ image, preview = false }: { image: Board; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const layersRef = useRef<HTMLDivElement>(null)
  const layers = useInitialArtworkLayers(layersRef, '.p11-board')
  const background = useProgressiveArtwork(image.src, preview ? `${assets}preview-board-1600.webp` : undefined, layers === 'ready')
  const awaitingPreview = preview && layers !== 'ready'
  const replay = useContext(ReplayContext)
  const guide = useContext(SyriusSequenceBridge)
  const clearHint = useContext(GeneralQACue)
  const { time, reset, submit, onScreen } = useClock(host)
  const index = time >= duration ? 1 : 0
  const working = time >= sentAt && time < duration
  useEffect(() => { guide?.show({ index, working }) }, [guide, index, working])
  useEffect(() => {
    if (!guide) return
    guide.command.current = step => {
      if (step !== 0 || index !== 0 || working) return
      clearHint(undefined)
      submit()
    }
  }, [guide, index, working, clearHint, submit])
  const [reduce, setReduce] = useState(false)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    if (!host.current) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1920))
    observer.observe(host.current)
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(preference.matches)
    sync()
    preference.addEventListener('change', sync)
    return () => { observer.disconnect(); preference.removeEventListener('change', sync) }
  }, [])
  useEffect(() => {
    if (!replay) return
    const restart = () => reset()
    replay.current = restart
    return () => { if (replay.current === restart) replay.current = null }
  }, [replay, reset])
  return <div ref={host} className="syrius-general-qa" data-gallery-open-live="" data-p11={time >= duration ? 'complete' : time < 0 ? 'idle' : 'playing'}
    style={{ aspectRatio: `${image.width} / ${image.height}` }}>
    {awaitingPreview && <GalleryArtworkLoading failed={background.failed} poster={syriusGeneralQAFirstFrame} />}
    <div ref={layersRef} data-artwork-ready={!awaitingPreview || undefined} style={{ visibility: awaitingPreview ? 'hidden' : undefined }}>
    <img className="p11-board" src={background.src} alt={image.alt} width={image.width} height={image.height}
      onLoad={background.onLoad} onError={background.onError} loading={preview ? 'eager' : 'lazy'} draggable={false} />
    <SyriusBrowserAddress board="general"/>
    <div className="p11-board-plane" style={{ '--p11-board-backdrop': `url(${assets}board-backdrop.webp)`, transform: `scale(${scale || 1})`, visibility: scale ? 'visible' : 'hidden' } as CSSProperties}>
      <div className="p11-original-prompt syrius-board-prompt" data-gallery-no-zoom><span>点击发送，开始天气问答演示</span></div>
      <div className="p11-strategy-patch" aria-hidden="true" />
      <SyriusFlowLayers active={time >= sentAt} overview={<Strategy time={duration} reduce />}>
        <Strategy time={time} reduce={reduce} />
      </SyriusFlowLayers>
      <div className="p11-screen" style={rect(782, 349, 1085, 641)}>
        <Product time={time} reduce={reduce} onScreen={onScreen} submit={submit} />
      </div>
    </div>
    </div>
    <span className="p11-sr" role="status">{time === duration ? '演示完成。北京有分散性雷阵雨，最高气温33℃、最低25℃。已显示两条关联仓储业务推荐。' : ''}</span>
  </div>
}

export function SyriusGeneralQAPreview({ image }: { image: Board }) {
  return <SyriusGeneralQAGuide thumbnail={image.src}><SyriusGeneralQA image={image} preview /></SyriusGeneralQAGuide>
}
