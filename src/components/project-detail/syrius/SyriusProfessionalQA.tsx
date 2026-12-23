import { SyriusBrowserAddress } from './SyriusBrowserAddress'
import { SyriusFlowLayers } from './SyriusFlowLayers'
import { compactAssets, SyriusCompactSidebarItems } from './SyriusCompactSidebarItems'
import '../../../styles/project-syrius-sidebar.css'
import { SyriusWarehouseSelector } from './SyriusWarehouseSelector'
import { SyriusVoiceInput } from './SyriusVoiceInput'
import { SyriusDepthIcon } from './SyriusDepthIcon'
import { SyriusIntentAvatar } from './SyriusIntentAvatar'
import { SyriusCompletedThinking } from './SyriusThinkingStar'
import { SyriusStepStatusIcon } from './SyriusStepStatusIcon'
import { SyriusReplyIcon } from './SyriusReplyIcons'
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import type { GalleryImage } from '../ProjectImageGallery'
import type { GuideClickCue } from '../flexgalaxy/FlexGalaxyInteractionGuide'
import { SyriusStepGuide } from './SyriusStepGuide'
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'
import '../../../styles/project-syrius-home.css'
import './professional-qa.css'
import './board-prompt.css'
import './scrollbars.css'

export const syriusProfessionalQANode = '10169:203283'
const assets = `${import.meta.env.BASE_URL}project-details/syrius-ai/professional-qa/`
const stars = `${import.meta.env.BASE_URL}project-details/syrius-ai/general-qa/`
const composerGlow = Array.from({ length: 24 }, (_, index) => ({
  '--p10-glow-start': -index * .66,
  stroke: `color-mix(in srgb, #AE48FF ${(1 - index / 23) * 100}%, #53D1FF)`,
  opacity: Math.min(1, index / 7, (23 - index) / 4),
}) as CSSProperties)
// Measured from the send click, not from the start of the recording.
const intentRecognized = 1500
const intentDetails = 2250
const intentMatching = 2850
const agentMatched = 3500
const reveal = 4200
const recognized = 5100
const guidedHold = 750
// Keep the Figma transitions and the manual reading stop. Resume from this virtual timestamp.
const collapse = 15160
const acquire = collapse + 340
const analyze = collapse + 1020
const generate = collapse + 1850
const completed = collapse + 2860
const stepsAutoCollapse = completed + 420
const stepsDismiss = stepsAutoCollapse + 320
const resultCard = completed + 1100
const finish = completed + 3000
const flowStart = 363
const flowGap = 20
const flow = [
  { label: '自然语言输入', height: 44, at: -1 },
  { label: '任务意图识别', height: 44, at: intentRecognized },
  { label: '专业 Agent 匹配', height: 47, at: agentMatched },
  { label: '分阶段执行反馈', height: 97, at: reveal },
  { label: '结构化成果生成', height: 157, at: resultCard },
  { label: '数据来源追溯', height: 88, at: finish },
  { label: '分析结果可核验', height: 50, at: finish },
].map((stage, i, rows) => ({
  ...stage,
  y: flowStart + rows.slice(0, i).reduce((y, row) => y + row.height + flowGap, 0),
}))
const lastFlow = flow[flow.length - 1]
const fullArrowLength = lastFlow.y + lastFlow.height - (flowStart + 2)
const workflow = [
  ['识别分析需求', '三里屯 SOHO · 2026–11–20，覆盖任务、拣选、设备和库区。', '正在识别分析需求'],
  ['获取运营数据', '读取运行监控、异常记录和运营统计数据集。', '正在获取运营数据'],
  ['分析运营指标与异常', '核对任务、效率、设备状态和库区拥堵。', '正在分析运营指标与异常'],
  ['生成运营分析报告', '整理核心指标、运营建议和参考来源。', '正在生成运营分析报告'],
] as const
const sources = [
  { id: 'monitor', type: '应用', name: '机器人运行监控' },
  { id: 'congestion', type: '文档', name: '11月20日库区拥堵与异常记录' },
  { id: 'source', type: '数据集', name: '11月20日仓库运营统计数据集' },
] as const
const question = '帮我分析一下今天的仓库运营情况'
const pos = (left: number, top: number, width: number, height: number) => ({ left, top, width, height })
type Source = typeof sources[number]['id']
type Board = Pick<GalleryImage, 'src' | 'alt' | 'width' | 'height'>
type ReplayRef = RefObject<(() => void) | null>
const Replay = createContext<ReplayRef | null>(null)
const GuideSequence = createContext<{
  show: (state: { index: number; working: boolean; freeFrom?: number }) => void
  setStepCue: (cue?: GuideClickCue) => void
  command: RefObject<((index: number) => void) | null>
} | null>(null)

function useTimeline(host: RefObject<HTMLDivElement | null>) {
  const [time, setTime] = useState(-1)
  const elapsed = useRef(-1)
  const limit = useRef(recognized)
  const timer = useRef<number | undefined>(undefined)
  const previous = useRef<number | null>(null)
  const visible = useRef(false)
  const stop = useCallback(() => {
    if (timer.current !== undefined) cancelAnimationFrame(timer.current)
    timer.current = undefined
    previous.current = null
  }, [])
  const schedule = useCallback(() => {
    if (timer.current !== undefined || !visible.current || document.hidden || elapsed.current < 0 || elapsed.current >= limit.current) return
    timer.current = requestAnimationFrame(function tick(now) {
      timer.current = undefined
      if (!visible.current || document.hidden) { previous.current = null; return }
      elapsed.current = Math.min(limit.current, elapsed.current + (previous.current === null ? 0 : now - previous.current))
      previous.current = now
      setTime(elapsed.current)
      if (elapsed.current < limit.current) timer.current = requestAnimationFrame(tick)
      else previous.current = null
    })
  }, [])
  const reset = useCallback(() => { stop(); limit.current = recognized; elapsed.current = -1; setTime(-1) }, [stop])
  const start = useCallback(() => { stop(); limit.current = recognized; elapsed.current = 0; setTime(0); schedule() }, [schedule, stop])
  useEffect(() => {
    if (!host.current) return
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = Boolean(entry?.isIntersecting)
      if (visible.current) schedule()
      else stop()
    })
    // The guide can be onscreen while the demo is just above it, especially on phones.
    observer.observe(host.current.closest('.detail-story__guided-artwork') ?? host.current)
    const sync = () => document.hidden ? stop() : schedule()
    document.addEventListener('visibilitychange', sync)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); stop() }
  }, [host, schedule, stop])
  const continueAfterCollapse = useCallback(() => {
    if (elapsed.current !== recognized || limit.current !== recognized) return
    // Only the user can advance past the first completed step.
    limit.current = finish
    elapsed.current = collapse
    setTime(collapse)
    schedule()
  }, [schedule])
  return { time, start, reset, continueAfterCollapse }
}

const chromeTools = [
  [stars + 'logo.svg', 28, 24, 16, 22],
] as const

function ChromeIcon({ file, x, y, width, height }: { file: string; x: number; y: number; width: number; height: number }) {
  return <img src={file} className="p10-chrome-icon" style={{ left: x - width / 2, top: y - height / 2, width, height }} alt="" draggable={false} />
}

function ChromeAppIcon({ icon, x, y, size }: { icon: number; x: number; y: number; size: number }) {
  return <img className="p10-chrome-icon" src={assets + `chrome-app-${icon}.webp`}
    style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }} alt="" draggable={false} />
}

function ChromeIcons({ submitted, paneOpen }: { submitted: boolean; paneOpen: boolean }) {
  return <div className="p10-chrome-icons" aria-hidden="true">
    {chromeTools.map(([file, x, y, width, height]) => <ChromeIcon key={y + file} {...{ file, x, y, width, height }} />)}
    <span className="p10-chrome-brand">Syrius.AI</span>
    <div className="p10-chrome-nav">
      {([['智能对话', 535], ['应用市场', 635], ['知识库', 740], ['系统管理', 835]] as const).map(([label, x], i) =>
        <span key={label} style={{ left: x }} data-current={i === 0 || undefined}>{label}</span>)}
    </div>
    <SyriusWarehouseSelector embedded/>
    <div className="p10-compact-sidebar">
      <SyriusCompactSidebarItems appIds={['pinned-app','app-ratio','app-analysis','app-guide']}/>
      <img className="p10-compact-sidebar-panel" src={compactAssets+'panel.svg'} alt="" />
    </div>
    {submitted && <div className="p10-chrome-thread-tools">
      <div className="p10-chrome-thread-title"><strong>今日仓库运营分析</strong><span>内容由 AI 生成</span></div>
      {!paneOpen && <>
        <ChromeIcon file={assets + 'chrome-folder.svg'} x={1376} y={91} width={18} height={18} />
        <ChromeIcon file={stars + 'panel.svg'} x={1407} y={91} width={16} height={16} />
      </>}
    </div>}
  </div>
}

function ChromeHomeIcons() {
  return [357, 644, 931].flatMap((x, i) => [677, 715, 753].map((y, j) =>
    <ChromeAppIcon key={i * 3 + j} icon={i * 3 + j + 1} x={x} y={y} size={22} />))
}

function SuccessIcon({ className = '' }: { className?: string }) {
  return <svg className={`p10-success-icon ${className}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
    <circle cx="8" cy="8" r="6.4" /><path d="m5.1 8.1 1.8 1.8 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}


function Progress({ step, paused = false, compact = false }: { step: number; paused?: boolean; compact?: boolean }) {
  return <div className={compact ? 'p10-work-mini' : 'p10-work'} data-step={paused ? 1 : Math.min(step + 1, 4)}>
    {compact && <div className="p10-work-head"><img className="p10-agent" src={assets + 'workflow-agent-hd.webp'} alt="" />{step === 4 ? '任务处理完成' : paused ? '已识别分析需求' : workflow[step][2]} · {step === 4 ? 4 : paused ? 1 : step + 1}/4</div>}
    <ol>{workflow.map(([title, detail], i) => {
      const status = i < step ? 'done' : i === step && !paused ? 'active' : 'waiting'
      return <li key={title} data-status={status}>
        <i className="p10-step-status"><SyriusStepStatusIcon status={status} next={paused && i === step}/></i><div className="p10-work-copy"><div className="p10-work-title"><strong>第 {i + 1} 步：{title}</strong><small>{status === 'done' ? '已完成' : status === 'active' ? '执行中' : '待执行'}</small></div>
          {!compact && <span>{i === 0 && status === 'active' ? '核对仓库、统计日期与分析范围。' : detail}</span>}</div>
      </li>
    })}</ol>
  </div>
}

function ReportCard({ open, expanded }: { open: () => void; expanded: boolean }) {
  return <button type="button" className="p10-result-card" aria-label="打开仓库运营分析报告" aria-expanded={expanded} onClick={open} style={{'--p10-card-mask': `url(${assets}card-mask.svg)`, '--p10-card-brands': `url(${assets}card-brand.png)`} as CSSProperties}>
    <span className="p10-card-face" aria-hidden="true">
      <img className="p10-card-chart-icon" src={assets + 'card-chart.svg'} alt="" />
      <span className="p10-card-name">仓库运营分析</span>
      <span className="p10-card-tags"><span>可视化报告</span><span>指标</span><span>图表</span></span>
      <span className="p10-card-paper">
        <span>运营分析</span>
        <span className="p10-card-paper-lines"><i /><i /><i /></span>
        <span className="p10-card-illustration"><img src={assets + 'card-illustration.webp'} alt="" /></span>
      </span>
      <img className="p10-card-spark-idle" src={assets + 'card-spark-idle.svg'} alt="" />
      <img className="p10-card-spark-hover" src={assets + 'card-spark-hover.svg'} alt="" />
    </span>
    <span className="p10-card-ring" aria-hidden="true"><span /></span>
    <span className="p10-card-actions" aria-hidden="true">
      <span><img src={assets + 'card-share.svg'} alt="" /></span>
      <span><img src={assets + 'card-download.svg'} alt="" /></span>
    </span>
  </button>
}

function References({ open, active }: { open: (id: Source) => void; active: Source | null }) {
  return <section className="p10-refs"><h3>参考来源（3）</h3>
    {sources.map(({ id, type, name }) => <button key={id} type="button" aria-label={`查看来源：${name}`} aria-current={active === id || undefined} data-source-entry={id} onClick={() => open(id)}><img className="p10-ref-icon" src={assets + `reference-${id}.svg`} alt="" /><span className="p10-ref-name">{name}</span><small>{type}</small><svg className="p10-ref-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>)}
  </section>
}

const deviceCounts = { working: 52, idle: 3, charging: 4, fault: 5, offline: 1 } as const
const onlineCount = deviceCounts.working + deviceCounts.idle + deviceCounts.charging + deviceCounts.fault
const deviceTotal = onlineCount + deviceCounts.offline
const deviceStats = [
  ['作业中', deviceCounts.working, 'working'], ['空闲', deviceCounts.idle, 'idle'],
  ['充电中', deviceCounts.charging, 'charging'], ['故障', deviceCounts.fault, 'fault'],
  ['离线', deviceCounts.offline, 'offline'],
] as const
function DeviceStateList() {
  return <ul className="p10-device-state-list">
    {deviceStats.map(([label, count, icon]) => <li key={icon} data-state={icon}>
      <span className="p10-device-state-label">{label}</span>
      <div className="p10-device-state-metric">
        <span className="p10-device-state-icon"><img src={paneIcon('state-figma-' + icon)} alt="" /></span>
        <span className="p10-device-state-count"><strong>{count}</strong><small>台</small></span>
      </div>
    </li>)}
  </ul>
}

function Summary({ open, phase }: { open: (id: Source) => void; phase: number }) {
  const cite = (i: number, tail: string) => {
    const { id, name } = sources[i]
    return <span className="p10-citation-tail">{tail}<button type="button" className="p10-citation" data-source-entry={id} aria-label={`核验引用：${name}`} data-tooltip={name} onClick={() => open(id)}><img src={assets + `citation-${i + 1}.svg`} width={16} height={16} alt={String(i + 1)} draggable={false} /></button></span>
  }
  return <>
    <h3>今日仓库运营分析</h3>
    <p>本次分析依据任务执行、拣选效率、库区负载和机器人状态四类数据。</p>
    <p>作业效率下降：拣选效率由 <b>120</b> 变为 <b>90</b> 件/小时，较上一可比时段下降 <b>25%</b>。任务完成率为 <b>72%</b><span className="p10-metric-inline">（<b>720 / 1,000</b> {cite(2, '项）。')}</span></p>
    {phase >= 2 && <div className="p10-summary-part"><h3>影响因素</h3>
    <ul className="p10-impact-list">
      <li>区域拥堵：<b>B 区</b>有严重拥堵（<b>6</b> 台等待），<b>C 区</b>有轻度拥堵（<b>2</b> 台等待）。排队可能拖慢{cite(1, '流转。')}</li>
      <li>设备异常：共 <b>{deviceTotal}</b> 台机器人，<b>{onlineCount}</b> 台在线、<b>{deviceCounts.offline}</b> 台离线、<b>{deviceCounts.fault}</b> 台故障。建议按任务负载核对可用{cite(0, '运力。')}</li>
      <li>任务积压：<b>40</b> 项异常，占总任务量 <b>4%</b>。建议按异常类型及影响范围{cite(2, '排查。')}</li>
    </ul></div>}
    {phase >= 3 && <div className="p10-conclusion"><h3><img src={assets + 'conclusion-clipboard.svg'} alt="" width={18} height={18} />核心结论与运营建议</h3><p>当前拣选效率下降，建议优先排查 B 区拥堵及设备异常，结合任务等待时长核实实际影响。</p><b>优先优化 B 区任务调度，恢复可用运力。</b></div>}
  </>
}


const sections = [
  ['任务完成率', 72, '%', '-18%', 'completion'],
  ['拣选效率', 90, '件/h', '-25%', 'picking'],
  ['在线机器人', onlineCount, `/${deviceTotal} 台`, '', 'robot'],
] as const

const paneIcon = (name: string) => assets + 'pane-' + name + '.svg'

const datasetRows = [
  ['任务执行', '任务总量', '1,000 项', '全部任务', ''],
  ['任务执行', '已完成 / 执行中 / 待处理', '720 / 60 / 180 项', '完成率 72%', 'neutral'],
  ['任务执行', '异常任务', '40 项', '异常占比 4%', ''],
  ['拣选效率', '11月19日 → 11月20日', '120 → 90 件/小时', '下降 25%', 'decrease'],
  ['设备状态', '总数 / 在线 / 离线', `${deviceTotal} / ${onlineCount} / ${deviceCounts.offline} 台`, '按连接状态统计', ''],
  ['设备状态', '故障机器人', `${deviceCounts.fault} 台`, '按运行状态统计', ''],
  ['库区负载', 'B 区通行等待', '6 台', '严重拥堵', 'decrease'],
  ['库区负载', 'C 区通行等待', '2 台', '轻度拥堵', 'warning'],
] as const

type LinkedEvidence = { openRelated: (id: Source) => void }

function RelatedEvidence({ current, openRelated }: LinkedEvidence & { current: Source }) {
  return <section className="p10-related-evidence">
    <h4>关联资源</h4>
    <div className="p10-source-resources">
      {sources.filter(({ id }) => id !== current).map(({ id, name, type }) =>
        <button key={id} type="button" data-source-entry={id} onClick={() => openRelated(id)}>
          <img src={assets + `reference-${id}.svg`} width={16} height={16} alt="" /><span className="p10-related-name">{name}</span>
          <span className="p10-related-meta"><small>{type}</small><img src={stars + "chevron.svg"} className="p10-related-arrow" width={12} height={12} alt="" /></span>
        </button>)}
    </div>
  </section>
}

function DatasetEvidence({ openRelated }: LinkedEvidence) {
  return <div className="p10-dataset">
    <EvidenceHeading kind="source" meta="数据集 · 仓库运营" />
    <dl className="p10-dataset-scope" aria-label="数据范围">
      <div><dt>统计仓库</dt><dd>三里屯 SOHO</dd></div>
      <div><dt>统计日期</dt><dd><time dateTime="2026-11-20">2026-11-20</time></dd></div>
      <div><dt>数据范围</dt><dd>覆盖 4 类运营指标</dd></div>
    </dl>
    <section className="p10-dataset-metrics">
      <h4>运营指标明细</h4>
      <p>拣选效率按 11月19日、11月20日对比。</p>
      <div className="p10-dataset-table">
        <table aria-label="运营指标明细">
          <colgroup><col style={{ width: '15%' }} /><col style={{ width: '33%' }} /><col style={{ width: '26%' }} /><col style={{ width: '26%' }} /></colgroup>
          <thead><tr>{['维度', '指标', '原始值', '对比或说明'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{datasetRows.map(([dimension, label, value, detail, tone]) => <tr key={label}>
            <td>{dimension}</td><th scope="row">{label}</th><td>{value}</td><td>{tone ? <span className="p10-dataset-tag" data-tone={tone}>{detail}</span> : detail}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
    <aside className="p10-dataset-notes" aria-label="统计口径">
      <h4><svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="8" cy="8" r="6" /><path d="M8 7.3v3.5" strokeLinecap="round" /><circle cx="8" cy="5.2" r=".7" fill="currentColor" stroke="none" /></svg>统计口径</h4>
      <p><b>拣选效率：</b>（90 − 120）÷ 120 = −25%。</p>
      <p><b>任务执行：</b>完成率 720 ÷ 1,000 = 72%；异常占比 40 ÷ 1,000 = 4%。</p>
      <p><b>设备状态：</b>在线和离线按连接状态统计，故障按运行状态统计，不与在线、离线数量相加。</p>
    </aside>
    <RelatedEvidence current="source" openRelated={openRelated} />
  </div>
}

const monitorRows = Array.from({ length: 8 }, (_, i) => ({
  id: `AMR-${String(i + 1).padStart(3, '0')}`, zone: i < 6 ? 'B 区' : 'C 区',
}))

function EvidenceHeading({ kind, meta }: { kind: Source; meta: string }) {
  return <header className="p10-evidence-heading" tabIndex={-1}>
    <h3><img src={assets + `reference-${kind}.svg`} alt="" width={20} height={20} />{sources.find(s => s.id === kind)?.name}</h3>
    <p>{meta}</p>
  </header>
}

function MonitorEvidence({ openRelated }: LinkedEvidence) {
  return <div className="p10-source-pane p10-source-live">
    <EvidenceHeading kind="monitor" meta="应用 · 三里屯 SOHO · 11月20日" />
    <section className="p10-report-notes p10-report-robots">
      <h3>机器人运行状态</h3>
      <DeviceStateList />
      <p>按连接状态统计：在线 {onlineCount} 台（含故障），离线 {deviceCounts.offline} 台。</p>
    </section>
    <section className="p10-report-notes p10-source-records">
      <h3>机器人运行明细</h3>
      <div className="p10-source-filters">
        <span className="p10-source-search">搜索设备编号 / 库区</span>
        <span className="p10-source-filter-select">
          全部状态<img src={stars + 'chevron.svg'} width={12} height={12} alt="" draggable={false} />
        </span>
      </div>
      <table className="p10-source-table" aria-label="机器人运行明细">
        <thead><tr>{['设备编号', '所在库区', '在线状态', '运行状态', '状态说明'].map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
        <tbody>{monitorRows.map(row => <tr key={row.id}><th scope="row">{row.id}</th><td>{row.zone}</td><td><span data-tone="online">在线</span></td><td><span data-tone="warning">等待</span></td><td>等待通行</td></tr>)}
        </tbody>
      </table>
      <div className="p10-source-pagination">
        <span>{deviceTotal} 台 · 当前 {monitorRows.length} 条</span>
        <nav aria-label="机器人明细分页">
          <span aria-current="page">1</span>
          {[2, 3, 4].map(page => <button type="button" key={page} disabled title="设计稿未提供此页设备明细" aria-label={`第 ${page} 页，暂无明细`}>{page}</button>)}
          <button type="button" disabled title="设计稿未提供下一页设备明细" aria-label="下一页，暂无明细"><img src={stars + 'chevron.svg'} alt="" /></button>
        </nav>
      </div>
    </section>
    <RelatedEvidence current="monitor" openRelated={openRelated} />
  </div>
}

const congestionRows = [
  ['EV-1120-01', 'B 区', '通行等待', '6 台', '优先核查', '当前 B 区存在 6 台机器人等待，可能增加任务流转时长。', '待办：核查等待时长及低负载区域承接条件，评估任务分流。'],
  ['EV-1120-02', 'C 区', '通行等待', '2 台', '持续观察', '当前 C 区存在 2 台机器人等待。', '待办：观察等待变化，核查相邻区域通行情况。'],
  ['EV-1120-03', '设备', '机器人故障', '2 台', '优先核查', '机器人总数 30 台，27 台在线，故障与在线属于不同统计口径。', '待办：核查故障设备告警与任务占用，评估可用运力。'],
] as const

function CongestionEvidence({ openRelated }: LinkedEvidence) {
  return <div className="p10-source-pane p10-source-live">
    <EvidenceHeading kind="congestion" meta="文档 · 运营异常记录" />
    <article className="p10-report-notes p10-source-document">
      <dl className="p10-source-meta">
        <div><dt>所属仓库</dt><dd>三里屯 SOHO</dd></div>
        <div><dt>记录日期</dt><dd><time dateTime="2026-11-20">2026-11-20</time></dd></div>
        <div><dt>文档编号</dt><dd>OPS-EX-1120</dd></div>
        <div><dt>记录状态</dt><dd><span data-tone="warning">待核查</span></dd></div>
      </dl>
      <section><h4>一、当日异常概览</h4><p>当日仓库作业存在局部通行等待与设备故障。B 区 6 台机器人等待、C 区 2 台机器人等待；当前 2 台机器人故障。需结合告警及任务记录确认其对拣选效率的影响。</p></section>
      <section>
        <h4>二、异常记录明细</h4>
        <table className="p10-source-table" aria-label="异常记录明细">
          <thead><tr>{['事件编号', '区域', '异常类型', '影响数量', '处置优先级'].map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
          <tbody>{congestionRows.map(([id, zone, type, impact, priority]) => <tr key={id}>
            <th scope="row">{id}</th>
            <td>{zone}</td><td>{type}</td><td>{impact}</td><td><span data-tone={priority === '优先核查' ? 'risk' : 'warning'}>{priority}</span></td>
          </tr>)}</tbody>
        </table>
      </section>
      <section><h4>三、现场异常说明</h4>
        {congestionRows.map(([id, zone, type,,, detail, todo]) => <div key={id} className="p10-source-detail">
          <b>{id} · {zone} · {type}</b><p>{detail}</p><p>{todo}</p>
        </div>)}
      </section>
    </article>
    <RelatedEvidence current="congestion" openRelated={openRelated} />
  </div>
}

function AnswerFeedback() {
  return <div className="p10-answer-feedback">
    {(['regenerate', 'feedback', 'sound', 'share', 'more'] as const).map(icon => <span className="p10-reply-slot" aria-hidden="true" key={icon}><SyriusReplyIcon icon={icon} size={20}/></span>)}
    <time dateTime="2026-11-20T12:49:00+08:00" aria-label="回答完成时间：11-20 12:49">11-20 12:49</time>
  </div>
}

function RecommendationArrow() {
  return <img className="p10-recommend-arrow" src={assets + 'recommendation-arrow-figma.svg'} width={16} height={16} alt="" draggable={false} />
}

function ReportTools() {
  return <span className="p10-report-tools" aria-hidden="true"><img src={paneIcon('refresh')} alt="" /><img src={paneIcon('more')} alt="" /></span>
}
function Report({ reduce }: { reduce: boolean }) {
  const [progress, setProgress] = useState(reduce ? 1 : 0)
  useEffect(() => {
    if (reduce) return
    let id = 0
    let first: number | null = null
    function draw(now: number) {
      first ??= now
      const p = Math.min(1, (now - first) / 760)
      setProgress(1 - (1 - p) ** 2)
      if (p < 1) id = requestAnimationFrame(draw)
    }
    id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  }, [reduce])
  return <div className="p10-report-body">
    <div className="p10-report-heading"><h3><span className="p10-report-icon"><img src={assets + 'card-chart.svg'} alt="" /></span>仓库运营概览</h3><p>三里屯 SOHO · 2026-11-20</p></div>
    <div className="p10-metrics">{sections.map(([title, value, unit, delta, icon], i) => <div key={title} className="p10-metric" data-metric={i}>
      <span>{title}</span>
      <div className="p10-metric-number"><span className="p10-metric-value"><strong>{Math.round(value * progress)}</strong><small>{unit}</small></span>{delta && <b><img src={paneIcon('delta')} alt="" />{delta}</b>}</div>
      <span className="p10-metric-media" data-robot={icon === 'robot'}>{icon === 'robot' && <img src={paneIcon('metric-robot-shadow')} alt="" />}<img src={paneIcon('metric-' + icon)} alt="" /></span>
    </div>)}</div>
    <section className="p10-report-notes p10-report-chart">
      <h3>拣选效率趋势<ReportTools /></h3>
      <div className="p10-chart-averages">{[['昨日平均拣选效率','120'],['今日平均拣选效率','90']].map(([label,value]) => <div key={label}><span>{label}</span><p><strong>{value}</strong><span>件/h</span></p></div>)}</div>
      <div className="p10-chart-key"><span>拣选效率（件/h）</span><span>昨日拣选效率</span><span>今日拣选效率</span></div>
      <div className="p10-chart-plot" aria-label="拣选效率趋势图">
        <div className="p10-chart-y">{[200,160,120,80,40,0].map(v => <span key={v}>{v}<img src={paneIcon('ytick')} alt="" /></span>)}</div>
        <div className="p10-chart-field">
          <div className="p10-chart-grid" aria-hidden="true">{[0,1,2,3,4,5].map(i => <img key={i} src={paneIcon(i === 5 ? 'gridbase' : 'grid')} alt="" />)}</div>
          <img className="p10-chart-series" src={paneIcon('trend')} alt="昨日与今日拣选效率折线" />
          <div className="p10-chart-x">{Array.from({length:12},(_,i) => <span key={i}><img src={paneIcon('xtick')} alt="" />{String(i+8).padStart(2,'0')}:00</span>)}</div>
        </div>
      </div>
    </section>
    <section className="p10-report-notes p10-report-distribution"><h3>任务执行分布<ReportTools /></h3><div className="p10-distribution">
      <div className="p10-distribution-table"><p>任务总量</p><div><strong>1,000</strong><span>项</span></div><ul>
        {[['已完成','72%','720'],['执行中','6%','60'],['待处理','18%','180'],['异常','4%','40']].map(([label,portion,count], i) => <li key={label}><span><i data-color={i} />{label}</span><b>{portion}</b><b>{count}</b></li>)}
      </ul></div>
      <div className="p10-report-donut" role="img" aria-label="总任务数 1,000：已完成 720、执行中 60、待处理 180、异常 40"><img src={paneIcon('donut')} alt="" /><span>总任务数<b>1,000</b></span></div>
    </div></section>
    <section className="p10-report-notes p10-device-states">
      <h3>机器人运行状态</h3>
      <DeviceStateList />
    </section>
    <section className="p10-report-notes p10-report-zones"><h3>库区拥堵状态</h3><div className="p10-zones">
      {[['B 区','严重拥堵','6 台机器人等待','zone-b'],['C 区','轻度拥堵','2 台机器人等待','zone-c']].map(([zone,status,count,icon]) => <div key={zone} data-zone={icon}><span>{zone}</span><b>{status}</b><p>{count}</p><i><img src={paneIcon(icon)} alt="" /></i></div>)}
    </div></section>
  </div>
}

export function SyriusProfessionalQA({ image, preview = false }: { image: Board; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const replay = useContext(Replay)
  const guide = useContext(GuideSequence)
  const guideAutoContinue = useRef(false)
  const { time, start, reset, continueAfterCollapse } = useTimeline(host)
  const [scale, setScale] = useState(0)
  const [typedCount, setTypedCount] = useState(-1)
  const sendButton = useRef<HTMLButtonElement>(null)
  const keyboardInput = useRef(false)
  const [stepsExpanded, setStepsExpanded] = useState<boolean | null>(null)
  const [view, setView] = useState<'report' | Source | null>(null)
  const [verified, setVerified] = useState(false)
  const [reportOpened, setReportOpened] = useState(false)
  const [closing, setClosing] = useState(false)
  const opener = useRef<HTMLButtonElement | null>(null)
  const paneScroll = useRef<HTMLDivElement>(null)
  const focusEvidence = useRef(false)
  const paneTarget = useRef<string | undefined>(undefined)
  const outline = useId()
  const cue = useProjectHotspotFeedback({opacityHintTargets: '.p10-send', squareHintTargets: '.p10-send, button[data-syrius-send], [data-main=send], .p12-primary[data-main=confirm], .p12-form-action[data-main=publish]', matchTransformedRadii: true })
  const restart = useCallback(() => {
    guideAutoContinue.current = false
    setStepsExpanded(null); setView(null); setVerified(false); setReportOpened(false); setClosing(false)
    opener.current = null
    paneTarget.current = undefined
    keyboardInput.current = false
    setTypedCount(-1)
    reset()
  }, [reset])
  const done = time >= finish
  const submitted = time >= 0
  const readyToSend = typedCount >= question.length
  const typing = typedCount >= 0 && !readyToSend
  const moving = submitted && time < 850
  const analyzing = submitted && time >= 1050 && time < completed
  const startedSteps = time >= reveal
  const readHold = time === recognized
  const settling = time >= collapse && time < acquire
  const stepsFinishing = time >= stepsAutoCollapse && time < stepsDismiss
  const expanded = startedSteps && !stepsFinishing && (stepsExpanded ?? true)
  const step = time >= completed ? 4 : time >= generate ? 3 : time >= analyze ? 2 : time >= acquire ? 1 : time >= recognized ? 1 : 0
  const readyCard = time >= resultCard
  const phase = time >= resultCard + 1600 ? 3 : time >= resultCard + 1100 ? 2 : time >= resultCard + 500 ? 1 : 0
  const visibleFlow = flow.map(({ at }, i) => i === 6 ? verified : i === 5 ? done : i === 0 || time >= at)
  const activeFlow = visibleFlow.lastIndexOf(true)
  const flowArrowLength = activeFlow < 0 ? 0 : activeFlow === flow.length - 1 ? fullArrowLength : flow[activeFlow].y - flowStart + 23
  const cueText = view === 'report' ? '可点引用查看来源，点击右上角 × 关闭' : view ? '可切换其他来源或报告，点击右上角 × 关闭' : done ? '可打开「仓库运营分析」报告或任一参考来源' : !submitted ? (readyToSend ? '点击发送，开始仓库运营分析' : '点击输入框，输入仓库运营分析问题') : '仓库运营分析演示'
  const firstDone = readHold || settling
  const stageIndex = time >= completed ? 4 : time >= generate ? 3 : time >= analyze ? 2 : time >= acquire ? 1 : 0
  const stageTitles = [firstDone ? '已识别分析需求' : workflow[0][2], ...workflow.slice(1).map(row => row[2]), '任务处理完成']
  const stageLabel = `${stageTitles[stageIndex]}${stageIndex > 0 && stageIndex < 4 ? ' 执行中' : ''} · ${Math.min(stageIndex + 1, 4)}/4`
  const depthActive = time >= intentRecognized
  const intentStages = ['用户意图识别为业务需求，当前对话，自动开启', '解析用户诉求：分析今日仓库整体运营情况', '匹配仓库运营分析智能体']
  const intentIndex = time < intentDetails ? 0 : time < intentMatching ? 1 : 2
  const matching = time >= agentMatched && !startedSteps
  useEffect(() => {
    // An early collapse already acknowledges the first step; do not reopen the card at the hold.
    if (readHold && stepsExpanded === false) continueAfterCollapse()
  }, [readHold, stepsExpanded, continueAfterCollapse])
  useEffect(() => {
    if (!host.current) return
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1920))
    resize.observe(host.current)
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      for (const name of ['home-transition-clean', 'chat-background-clean', 'intent-robot-hd', 'workflow-agent-hd']) { const image = new Image(); image.src = assets + name + '.webp' }
      const sendIcon = new Image(); sendIcon.src = assets + 'composer-send.svg'
      near.disconnect()
    }, { rootMargin: '360px' })
    near.observe(host.current)
    return () => { resize.disconnect(); near.disconnect() }
  }, [])
  useEffect(() => {
    if (!replay) return
    replay.current = restart
    return () => { if (replay.current === restart) replay.current = null }
  }, [restart, replay])
  useEffect(() => {
    const pane = paneScroll.current
    if (!pane || !view) return
    const target = paneTarget.current && pane.querySelector<HTMLElement>(paneTarget.current)
    pane.scrollTop = target ? target.offsetTop - 8 : 0
    paneTarget.current = undefined
    if (focusEvidence.current) {
      focusEvidence.current = false
      pane.querySelector<HTMLElement>(".p10-evidence-heading")?.focus({ preventScroll: true })
    }
  }, [view])
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!typing) return
    const timer = window.setInterval(() => setTypedCount(n => Math.min(question.length, n + 1)), 48)
    return () => window.clearInterval(timer)
  }, [typing])
  useEffect(() => {
    if (readyToSend && keyboardInput.current) {
      keyboardInput.current = false
      sendButton.current?.focus({ preventScroll: true })
    }
  }, [readyToSend])
  function submit() {
    if (!readyToSend || submitted) return
    cue.clear()
    setStepsExpanded(null)
    start()
  }
  function openPane(id: 'report' | Source, section?: string) {
    cue.clear()
    guide?.setStepCue(undefined)
    if (id === view && section) {
      const pane = paneScroll.current
      const target = pane?.querySelector<HTMLElement>(section)
      if (pane && target) pane.scrollTop = target.offsetTop - 8
    }
    paneTarget.current = id !== view ? section : undefined
    if (!view) opener.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null
    setClosing(false)
    setView(id)
    if (id === 'report') setReportOpened(true)
    else setVerified(true)
  }
  function closePane() {
    cue.clear()
    guide?.setStepCue(undefined)
    if (reduce) finishClosing()
    else setClosing(true)
  }
  function finishClosing() {
    setView(null)
    setClosing(false)
    window.requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }
  const openSource = (id: Source) => openPane(id)
  function openRelated(id: Source) {
    focusEvidence.current = true
    openSource(id)
  }
  function toggleSteps() {
    if (time >= completed) return
    cue.clear()
    setStepsExpanded(!expanded)
    if (readHold) continueAfterCollapse()
  }
  const guideIndex = submitted ? (done ? reportOpened || verified ? 3 : 2 : 1) : readyToSend ? 1 : 0
  const guideWorking = typing || (submitted && !done)
  useEffect(() => { guide?.show({ index: guideIndex, working: guideWorking, freeFrom: done ? 2 : undefined }) }, [guide, guideIndex, guideWorking, done])
  useEffect(() => {
    if (!readHold || !guideAutoContinue.current) return
    const timer = window.setTimeout(() => {
      setStepsExpanded(false)
      continueAfterCollapse()
    }, guidedHold)
    return () => window.clearTimeout(timer)
  }, [readHold, continueAfterCollapse])
  function hintCurrent() {
    const screen = surface.current
    if (!screen) return
    const visible = (target: HTMLElement) => {
      if (done && view && (target.dataset.sourceEntry === view || view === 'report' && target.matches('.p10-result-card'))) return false
      const scroller = target.closest<HTMLElement>('.p10-thread,.p10-canvas-scroll')
      if (!scroller) return true
      const viewport = scroller.getBoundingClientRect()
      const bounds = target.getBoundingClientRect()
      const scaleY = viewport.height / scroller.offsetHeight
      const style = getComputedStyle(scroller)
      const topFade = scaleY * (parseFloat(style.getPropertyValue('--p10-thread-fade-top')) || 0)
      const bottomFade = scaleY * (parseFloat(style.getPropertyValue('--p10-thread-fade-bottom')) || 0)
      return bounds.top >= viewport.top + topFade && bounds.bottom <= viewport.bottom - bottomFade &&
        bounds.left >= viewport.left && bounds.right <= viewport.right
    }
    const show = (selector: string) => Boolean(selector) && cue.hint(screen, screen, selector, visible)
    const mainFlow = !submitted ? (readyToSend ? '.p10-send' : typedCount < 0 ? '.p10-input-start' : '')
      : readHold && expanded ? '.p10-steps-toggle' : ''
    const resultTargets = '.p10-result-card,.p10-refs button,.p10-citation'
    const paneActions = '.p10-canvas:not([data-closing="true"]) :is(.p10-canvas-close,.p10-source-resources button)'
    const prompted = done ? show(`${resultTargets},${paneActions}`) : show(mainFlow)
    if (prompted) guide?.setStepCue({ index: guideIndex, time: performance.now() })
  }
  useEffect(() => { guide?.setStepCue(undefined) }, [guide, guideIndex, guideWorking])
  useEffect(() => {
    if (!guide) return
    guide.command.current = index => {
      if (done && index >= 2) {
        guide.setStepCue(undefined)
        if (index === 2) openPane('report')
        else if (!view || view === 'report') openSource('source')
        else openSource(view)
        return
      }
      if (index !== guideIndex || guideWorking) return hintCurrent()
      guide.setStepCue(undefined)
      if (index === 0) {
        cue.clear()
        setTypedCount(reduce ? question.length : 0)
      } else if (index === 1) {
        guideAutoContinue.current = true
        submit()
      }
    }
  })
  const header = <div className="p10-step-header" data-matching={matching || undefined}>
    <span className="p10-stage-mark" aria-hidden="true">
      {stageIndex === 4 ? <SuccessIcon className="p10-stage-icon" /> : stepsExpanded === null ? <img className="p10-agent" src={assets + 'workflow-agent-hd.webp'} alt="" /> : <span className="p10-stage-icon" data-status="active" />}
    </span>
    <span className="p10-stage-window" aria-hidden="true">
      <span className="p10-stage-track" style={{ '--p10-stage-index': matching ? 0 : stageIndex + 1 } as CSSProperties}>
        <span className="p10-stage-row" data-current={matching}><b>仓库运营分析智能体 · 切换成功</b><SuccessIcon /></span>
        {stageTitles.map((title, i) => <span className="p10-stage-row" data-current={!matching && i === stageIndex} key={i}>
          <b>{title}</b>{i > 0 && i < 4 && <small>执行中</small>}<span className="p10-stage-count">· {Math.min(i + 1, 4)}/4</span>
        </span>)}
      </span>
    </span>
    <button type="button" aria-expanded={expanded} aria-controls={outline} className="p10-steps-toggle" disabled={matching || time >= completed} aria-hidden={matching || undefined} aria-label={`${expanded ? '收起分析步骤' : '展开分析步骤'}：${stageLabel}`} onClick={toggleSteps}>
      <svg className="p10-step-chevron" aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  </div>

  const flowContent = (overview: boolean) => <>
      <div className="p10-flow-line" aria-hidden="true" data-flow-stage={overview ? flow.length : activeFlow + 1} style={{ height: overview ? fullArrowLength : flowArrowLength, '--p10-arrow-art': `url(${assets}flow-arrow.svg)` } as CSSProperties} />
      {flow.map(({ label, y, height }, i) => (overview || visibleFlow[i]) && (
        <div key={label} className="p10-flow-node" data-flow-node={i + 1} data-current={!overview && i === activeFlow || undefined} style={pos(1276, y, 596, height)} aria-label={label}>
          <span className="p10-flow-label">{label}</span>
          {i !== 3 && i !== 6 && <img className="p10-flow-evidence" src={assets + `flow-${i + 1}-hd.webp`} alt="" draggable={false} />}
          {i === 3 && <Progress step={overview ? 4 : step} paused={!overview && firstDone} compact />}
        </div>
      ))}
  </>
  return <div ref={host} className="syrius-professional-qa" data-gallery-open-live=""
    data-p10={view ?? (done ? 'result' : !submitted ? (readyToSend ? 'ready-to-send' : typing ? 'typing' : 'idle') : moving ? 'sending' : time >= completed ? 'generating' : readHold ? 'step-hold' : startedSteps ? 'executing' : 'thinking')}
    style={{ aspectRatio: `${image.width} / ${image.height}` }}
    onClick={event => {
      const target = event.target as Element
      if (!done || target.closest('.p10-screen,button,a,input,select,textarea,[role="button"]')) return
      event.stopPropagation()
      hintCurrent()
    }}>
    <img className="p10-board" src={image.src} alt={image.alt} width={image.width} height={image.height} loading={preview ? 'eager' : 'lazy'} draggable={false} />
    <SyriusBrowserAddress board="professional"/>
    <div className="p10-plane" style={{ transform: `scale(${scale || 1})`, visibility: scale ? 'visible' : 'hidden' }}>
      <div className="p10-prompt syrius-board-prompt" style={{ backgroundImage: `url(${assets}title.webp)` }}><span>{cueText}</span></div>
      <div className="p10-strategy-mask" style={{ backgroundImage: `url(${assets}flow.webp)` }} />
      <SyriusFlowLayers active={submitted} overview={flowContent(true)}>{flowContent(false)}</SyriusFlowLayers>
      <div ref={surface} className="p10-screen" data-gallery-no-zoom data-sending={!submitted || undefined}
        onClick={event => {
          const target = event.target as Element
          if (target.closest('button,a,input,select,textarea,[role="button"]') ||
              (!done && target.closest('.p10-canvas,.p10-recommend,.p10-completed'))) return
          hintCurrent()
        }}>
        <div className="p10-product" data-split={Boolean(view) && !closing} data-moving={moving} data-submitted={submitted}>
          <img className="p10-product-frame" src={assets + 'chat-background-clean.webp'} loading={preview ? 'eager' : 'lazy'} alt="" draggable={false} />
          {(!submitted || moving) && <div className="p10-product-frame p10-home-frame" data-leaving={submitted} aria-hidden="true">
            <img className="p10-product-frame" src={assets + 'home-transition-clean.webp'} loading={preview ? 'eager' : 'lazy'} alt="" draggable={false} />
            <img className="p10-home-robot-background" src={assets + 'home-robot-background.webp'} alt="" draggable={false} />
            <img className="p10-home-robot" src={stars + 'home-robot.webp'} alt="" draggable={false} />
            <ChromeHomeIcons />
          </div>}
          <ChromeIcons submitted={submitted} paneOpen={Boolean(view)} />
          <form className="p10-composer" data-home={!submitted} onSubmit={event => { event.preventDefault(); if (!submitted) submit() }}>
            {!submitted && <svg className="p10-composer-flow" viewBox="0 0 842 141" aria-hidden="true">
              {composerGlow.map((style, index) => <rect key={index} x=".8" y=".8" width="840.4" height="139.4" rx="23.2" pathLength="100" style={style} />)}
            </svg>}
            <div className="p10-type" data-placeholder={submitted || typedCount < 0} aria-hidden="true">
              {submitted ? '发消息、输入@选择技能' : typedCount < 0 ? '描述你的仓储业务需求，或输入 @ 选择技能' : question.slice(0, typedCount)}
              {typing && <span className="p10-caret" />}
            </div>
            {!submitted && typedCount < 0 && <button className="p10-input-start" type="button" aria-label="点击输入框，开始输入仓库运营分析问题"
              onClick={event => { cue.clear(); keyboardInput.current = event.detail === 0; setTypedCount(reduce ? question.length : 0) }} />}
            <div className="p10-composer-tools" aria-hidden="true">
              <span><img src={stars + 'paperclip-toolbar.svg'} alt="" /></span>
              <span><img src={stars + 'mention-toolbar-workflow.svg'} alt="" /></span>
              <span data-depth={depthActive}><SyriusDepthIcon matchVoice fullSlot/>深度思考</span>
              <span><img src={stars + 'knowledge-toolbar-workflow.svg'} alt="" />企业知识库</span>
              <SyriusVoiceInput className="p10-composer-mic"/>
            </div>
            {submitted && !moving && time < completed
              ? <button key="stop" type="button" className="p10-stop" aria-label="停止生成" disabled><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2" fill="currentColor" /></svg></button>
              : <button key="send" ref={sendButton} type="submit" className="p10-send" disabled={submitted || !readyToSend} aria-label="发送"><img src={assets + 'composer-send.svg'} alt="" draggable={false} /></button>}
          </form>
          {submitted && <div className="p10-thread" onScroll={cue.clear} tabIndex={0} role="region" aria-label="仓库运营分析对话，可滚动">
            <div className="p10-message"><div>{question}</div><small aria-label="消息时间"><img src={stars + 'message-copy-figma.svg'} width={16} height={16} alt="复制" />11–20 12:49</small></div>
            <div className="p10-response">
              {time >= completed ? <SyriusCompletedThinking value={`${Math.round((recognized + guidedHold + completed - collapse) / 1000)}s`} className="p10-thinking p10-completed" starClassName="p10-thinking-icon" /> : analyzing && <div className="p10-thinking">
                <span className="p10-thinking-icon" aria-hidden="true">
                  <span className="p10-stars syrius-thinking-glyph">{['a','b','c','d','e'].map(letter => <img key={letter} src={stars + `star-${letter}.svg`} alt="" draggable={false} />)}</span>
                </span>
                <span className="p10-thinking-label">{!depthActive ? '思考中…' : '深度思考中…'}</span>
              </div>}
              {depthActive && time < agentMatched && <div className="p10-intent">
                <SyriusIntentAvatar/>
                <div className="p10-intent-window" aria-label={intentStages[intentIndex]}>
                  <div className="p10-intent-track" data-intent-stage={intentIndex} style={{ '--p10-intent-index': intentIndex } as CSSProperties} aria-hidden="true">
                    {intentStages.map((text, i) => <span key={text} className="p10-intent-copy">{text}{i === 0 && <span className="p10-intent-depth"><SyriusDepthIcon toolbar={false}/>深度思考</span>}</span>)}
                  </div>
                </div>
              </div>}
              {time >= agentMatched && time < stepsDismiss && <section className="p10-step-panel" aria-label={matching ? "专业 Agent 匹配" : "分析步骤"} data-dismissing={stepsFinishing || undefined}>
                {header}
                <div id={outline} className="p10-step-details" data-expanded={expanded} aria-hidden={!expanded} inert={!expanded}>
                  <div><Progress step={step} paused={firstDone} /></div>
                </div>
              </section>}
              {time >= stepsDismiss && <div className="p10-dialogue">
                {!readyCard ? <div className="p10-report-skeleton" aria-label="正在生成报告卡片"><i /><i /><i /></div> :
                  <ReportCard expanded={view === 'report'} open={() => openPane('report')} />}
                {phase > 0 && <div className="p10-summary-part"><Summary open={openSource} phase={phase} /></div>}
                {done && <>
                  <References open={openSource} active={view !== 'report' && !closing ? view : null} />
                  <AnswerFeedback />
                  <section className="p10-recommend" aria-label="你可能还想问">
                    <h3><img src={stars + 'sparkle.svg'} alt="" />你可能还想问</h3>
                    <ul>
                      <li>今天的拣选效率比昨天下降了多少？<RecommendationArrow /></li>
                      <li>故障和离线的机器人分别有多少？<RecommendationArrow /></li>
                      <li>哪个库区拥堵最严重？<RecommendationArrow /></li>
                    </ul>
                  </section>
                </>}
              </div>}
            </div>
          </div>}
          {view && <section className="p10-canvas" data-closing={closing} inert={closing} onAnimationEnd={event => {
            if (closing && event.target === event.currentTarget && event.animationName === 'p10-slide-out') finishClosing()
          }} aria-label={view === 'report' ? '仓库运营分析报告' : sources.find(s => s.id === view)?.name}>
            <header className="p10-canvas-header" data-tools={view === 'report' || view === 'monitor'}>{view === 'report' ? '仓库运营分析' : sources.find(s => s.id === view)?.name}
              {(view === 'report' || view === 'monitor') && <span className="p10-pane-tools">
                <span><img src={paneIcon('expand')} alt="" /></span>
                <span><img src={paneIcon('download')} alt="" /></span>
              </span>}
              <button type="button" className="p10-canvas-close" aria-label="关闭右侧画布" title="关闭右侧面板" onClick={closePane}><img src={paneIcon('close')} alt="" /></button>
            </header>
            <div ref={paneScroll} tabIndex={0} className="p10-canvas-scroll" aria-label={view === 'report' ? '运营报告内容，可滚动' : '参考来源内容，可滚动'}>
              {view === 'report' ? <Report reduce={reduce} /> : view === 'source' ? <DatasetEvidence openRelated={openRelated} /> : view === 'monitor' ? <MonitorEvidence openRelated={openRelated} /> : <CongestionEvidence openRelated={openRelated} />}
            </div>
          </section>}
        </div>
        {cue.overlay}
      </div>
      <span className="p10-sr" role="status">{cueText}</span>
    </div>
  </div>
}

export function SyriusProfessionalQAGuide({ children, thumbnail: _thumbnail }: { children: ReactNode; thumbnail?: string }) {
  const guideReplay = useRef<(() => void) | null>(null)
  const command = useRef<((index: number) => void) | null>(null)
  const [sequence, show] = useState<{ index: number; working: boolean; freeFrom?: number }>({ index: 0, working: false })
  const [stepCue, setStepCue] = useState<GuideClickCue>()
  useEffect(() => {
    if (!stepCue) return
    const timer = window.setTimeout(() => setStepCue(undefined), matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 900)
    return () => window.clearTimeout(timer)
  }, [stepCue])
  const bridge = useRef({ show, command, setStepCue }).current
  return <GuideSequence.Provider value={bridge}><Replay.Provider value={guideReplay}>
    <SyriusStepGuide replayPill mistakeOnly stepCue={stepCue} sequence={{ ...sequence, run: index => command.current?.(index) }} id="syrius-professional-qa" label="仓库运营分析交互提示" onReplay={() => { setStepCue(undefined); guideReplay.current?.() }} replayCard={{ title: '重播运营分析', description: '重新输入问题', image: assets + 'report.webp' }} steps={[
      { key: 'input', image: assets + 'home.webp', title: '输入问题', description: '填写运营问题', target: '.p10-input-start' },
      { key: 'send', image: assets + 'exec.webp', title: '发送并分析', description: '生成分析报告', target: '.p10-send:not(:disabled), .p10-steps-toggle:not(:disabled)' },
      { key: 'report', image: assets + 'report.webp', title: '查看分析报告', description: '打开报告卡片', target: '.p10-result-card' },
      { key: 'source', image: assets + 'source.webp', title: '核对参考来源', description: '查看统计数据', target: '.p10-citation, .p10-refs button' },
    ]}>{children}</SyriusStepGuide>
  </Replay.Provider></GuideSequence.Provider>
}

export function SyriusProfessionalQAPreview({ image }: { image: Board }) {
  return <SyriusProfessionalQAGuide thumbnail={image.src}><SyriusProfessionalQA image={image} preview /></SyriusProfessionalQAGuide>
}
