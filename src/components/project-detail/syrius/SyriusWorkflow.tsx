import { SyriusBrowserAddress } from './SyriusBrowserAddress'
import { SyriusFlowLayers } from './SyriusFlowLayers'
import { SyriusWarehouseSelector } from './SyriusWarehouseSelector'
import { SyriusVoiceInput } from './SyriusVoiceInput'
import { SyriusDepthIcon } from './SyriusDepthIcon'
import { SyriusCompletedThinking } from './SyriusThinkingStar'
import { SyriusStepStatusIcon } from './SyriusStepStatusIcon'
import { SyriusReplyIcon, syriusReplyIcons } from './SyriusReplyIcons'
import { SyriusBusinessAgentIcon, SyriusPinnedBusinessRows } from './SyriusCompactSidebarItems'
import { createContext, memo, useContext, useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Switch } from '@arco-design/web-react'
import '@arco-design/web-react/es/Switch/style/css'
import { IconArrowRight, IconCheck, IconDown, IconFile, IconFolder, IconLoading, IconMenuFold } from '@arco-design/web-react/icon'
import { motion, useReducedMotion, type Transition } from 'motion/react'
import type { GalleryImage } from '../ProjectImageGallery'
import type { GuideClickCue } from '../flexgalaxy/FlexGalaxyInteractionGuide'
import { SyriusSequenceBridge, SyriusStepGuide, useSyriusSequenceGuide } from './SyriusStepGuide'
import { useProjectHotspotFeedback } from '../ProjectHotspotFeedback'
import { adjustments, after, canPublish, makeInitial, period, phaseIndex, question, reduceWorkflow, switchLabels, template, templateGenerationMs, workflowThinkingMs, warehouse, type Conditions, type State } from './syriusWorkflowModel'
import keyframes from './syriusWorkflowMotion.json'
import './workflow.css'
import './board-prompt.css'
import './scrollbars.css'

export const syriusWorkflowNode = '10169:204183'
type Board = Pick<GalleryImage,'src'|'alt'|'width'|'height'>
const root = import.meta.env.BASE_URL + 'project-details/syrius-ai/'
const shared = root+'general-qa/'
const local = root+'workflow/'
const replay = createContext<RefObject<(() => void) | null> | null>(null)
const WorkflowCue = createContext<(cue?: GuideClickCue) => void>(() => {})
const templateGenerationSeconds = templateGenerationMs / 1000
const labels=['自然语言输入','业务意图识别','分阶段执行反馈','作业模板推荐','作业方案确认','应用条件补全','规则发布成功']
const steps=['获取业务条件','检索作业模板','校验模板适用性','生成配置建议']
const descriptions=['获取当前仓库上下文及现有作业规则。','检索适用的边拣边分模板，核对模板版本。','核对容器格口、并行订单及扫码校验条件。','整理扫码规则、并行作业及异常处理建议。']
const templateIntro='根据您的大促运营需求，已匹配「'+template+'」作业模板。该方案通过简化扫码校验、提升并行作业能力，满足大促期间的高负荷拣选需求。'
const templateNext='请查看并确认模板配置，我将进一步为您推荐应用仓库及规则生效周期。'
const intents=['路由识别用户业务需求…','正在分析业务需求…','正在生成作业规则配置方案…']
const progressStart = 1450
const workflowAnimationMs = workflowThinkingMs - 400
const intentRollDuration = 240
const progressRevealDuration = 330
const intentRollStops = [0, 450, 900, progressStart]
function intentTextMotion(index:number,reduced:boolean) {
  if(reduced)return {}
  const total=progressStart+intentRollDuration
  const enter=intentRollStops[index], exit=intentRollStops[index+1]
  const times=index===0?[0,exit,exit+intentRollDuration]:[0,enter,enter+intentRollDuration,exit,exit+intentRollDuration]
  return {
    initial:{y:index===0?0:20,opacity:index===0?1:0},
    animate:{y:index===0?[0,0,-20]:[20,20,0,0,-20],opacity:index===0?[1,1,0]:[0,0,1,1,0]},
    transition:{duration:total/1000,times:times.map(ms=>ms/total),ease:'easeInOut' as const},
  }
}
function WorkflowAgentIcon() {
  return <span className="syrius-business-icon-slot p12-business-agent"><SyriusBusinessAgentIcon id="pinned-app" figma/></span>
}
type Track = {vals:number[];times:number[];ease:string|string[]}
const tracks = keyframes as Record<string,Record<string,Track>>
function animation(id:string,duration:number,reduce:boolean) {
  const row=tracks[id]??{}
  const animate:Record<string,number[]>={}, initial:Record<string,number>={}
  const transition:Record<string,Transition>={}
  for(const [key,t] of Object.entries(row)) {
    const name=key==='--motion-translate-x'?'x':key
    initial[name]=t.vals[0]
    if(!reduce) {animate[name]=t.vals;transition[name]={duration,times:t.times,ease:t.ease as Transition['ease']}}
  }
  return reduce ? {} : {initial,animate,transition}
}
function Art({name,className='',from=shared}:{name:string;className?:string;from?:string}) {
  return <img className={className} style={className==='p12-composer-icon'?{width:16,height:16,maxWidth:'none',flex:'none',marginInline:-1}:undefined} src={from+name} alt="" draggable={false}/>
}
function Stars({reduce}:{reduce:boolean}) {
  return <span className="p12-stars syrius-thinking-glyph" aria-hidden>{['15877','15879','15881','15883','15885'].map((id,i)=>
    <motion.img key={id} src={shared+'star-'+String.fromCharCode(97+i)+'.svg'} alt="" {...animation('I10306:142850;10209:21871;10209:'+id,workflowAnimationMs/1000,reduce)}/>)}</span>
}
function Wave({second,reduce}:{second:boolean;reduce:boolean}) {
  if(second){
    const duration=(after.recommendation??720)/1000
    return <motion.div className="p12-waves" aria-label="正在生成" data-brief-wave
      initial={reduce?false:{opacity:0}} animate={reduce?undefined:{opacity:[0,1,1,0]}}
      transition={{duration,times:[0,.12,.77,1],ease:'easeInOut'}}>
      <div className="p12-wave" aria-hidden>{[1,2,3,4].map((dot,i)=><motion.img key={dot} src={shared+'dot-'+dot+'.svg'} alt=""
        animate={reduce?undefined:{y:[0,-1.5,0],scaleY:[1,1.18,1]}} transition={{duration:.37,delay:.08+i*.045,ease:'easeInOut'}}/>)}</div>
    </motion.div>
  }
  const dots=['10308:143147','10308:143148','10308:143149','10308:143150']
  return <div className="p12-waves" aria-label="正在生成">
    <motion.div className="p12-wave" {...(reduce?{}:animation('10308:143402',templateGenerationSeconds,false))} aria-hidden>{dots.map((id,j)=><motion.img key={id} src={shared+'dot-'+(j+1)+'.svg'} alt="" {...animation(id,templateGenerationSeconds,reduce)}/>)}</motion.div>
  </div>
}
const stepSpin=['10306:142829','10306:142835','10306:142841','10306:142846']
function spinnerAngle(index:number,elapsed:number) {
  const track=tracks[stepSpin[index]]?.rotate
  if(!track)return 0
  const time=Math.max(0,Math.min(elapsed/workflowAnimationMs,1))
  const hi=track.times.findIndex(t=>t>time)
  if(hi<1)return track.vals[track.vals.length - 1]??0
  const lo=hi-1,fraction=(time-track.times[lo])/(track.times[hi]-track.times[lo])
  return track.vals[lo]+(track.vals[hi]-track.vals[lo])*fraction
}
function Progress({count,expanded=true,toggle,mini=false,elapsed=0}:{count:number;expanded?:boolean;toggle?:()=>void;mini?:boolean;elapsed?:number}) {
  const heading=<><span className="p12-progress-state" aria-hidden="true">{mini&&<WorkflowAgentIcon/>}</span><b>{count===4?'任务处理已完成':'正在'+steps[Math.max(0,Math.min(count,3))]}</b><span>· {count===4?4:count+1}/4</span></>
  return <section className="p12-progress" data-mini={mini} data-expanded={expanded}>
    {toggle?<button className="p12-progress-head" aria-label={expanded?'收起工作流':'展开工作流'} aria-expanded={expanded} onClick={toggle}>{heading}<IconDown className="p12-disclosure"/></button>:<div className="p12-progress-head">{heading}</div>}
    <div className="p12-step-reveal" aria-hidden={!expanded}><div><ol>{steps.map((step,i)=><li data-state={i<count?'done':i===count?'active':'waiting'} key={step}>
      <span className="p12-step-icon"><SyriusStepStatusIcon status={i<count?'done':i===count?'active':'waiting'} angle={i===count?spinnerAngle(i,elapsed):undefined}/></span><span className="p12-step-copy"><span><b>第 {i+1} 步：{step}</b><em>{i<count?'已完成':i===count?'执行中':'待执行'}</em></span><small>{descriptions[i]}</small></span>
    </li>)}</ol></div></div>
  </section>
}
function Status({children,tone='orange'}:{children:ReactNode;tone?:'orange'|'green'|'blue'|'gray'}) {
  return <span className="p12-status" data-tone={tone}>{children}</span>
}
function PublishFields({values}:{values: NonNullable<State['released']>}) {
  const fields:[string,ReactNode][]=[
    ['库位校验',values.switches[2]?'开启':'关闭'],['商品校验',values.switches[3]?'开启':'关闭'],
    ['作业方式',<><em>8</em> 单/组</>],['超时阈值',<><em data-warn>45</em> 分钟</>],
    ['应用仓库',values.warehouse],['应用时间',values.start],['发布状态','已发布'],['恢复时间',values.end],['应用周期',period(values)],
  ]
  return <dl className="p12-release-grid">{fields.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}
function FormRows({values}:{values:Conditions}) {
  return <dl className="p12-form-preview" data-readonly-conditions>{[['应用仓库',values.warehouse],['应用时间',values.start],['失效策略','定时恢复'],['恢复时间',values.end]].map(([label,value])=>
    <div className="p12-field" key={label}><dt>{label}</dt><dd className="p12-select">{value}{(label==='应用时间'||label==='恢复时间')&&<Art from={local} className="p12-form-icon" name="form-calendar.svg"/>}</dd></div>)}</dl>
}
function ConditionHeader() {
  return <header className="p12-form-header"><b>应用条件确认</b><span>待确认</span></header>
}
function ReleaseCard({values,onOpen}:{values:NonNullable<State['released']>;onOpen?:()=>void}) {
  return <section className="p12-release-card">
    <header className="p12-release-header"><b>{template}</b><small>TPL-2026-0042  V1.0</small>
      <div className="p12-release-tags"><span>已发布</span><span>边拣边分</span><span>待生效</span></div>
      <div className="p12-release-art"><Art from={local} name="release-badge.png"/></div>
    </header>
    <div className="p12-release-body"><PublishFields values={values}/>
      {onOpen?<button className="p12-release-action" data-main="details" onClick={onOpen}>查看作业规则</button>:<span className="p12-release-action">查看作业规则</span>}
    </div>
  </section>
}
function displayTime(value:string) {
  const [day,time]=value.split(' ')
  const [y,m,d]=day.split('-')
  return y+'年'+Number(m)+'月'+Number(d)+'日'+time
}
function DocumentGlyph({panel=false}:{panel?:boolean}) {
  return <span className="p12-template-icon" aria-hidden="true"><Art from={local} name={panel?'panel-document.svg':'template-file.svg'}/></span>
}
function DocumentSheet() {
  return <span className="p12-document-sheet" aria-hidden><span>作业配置</span><span className="p12-document-summary"><i/><i/><i/></span>
    <span className="p12-document-art"><Art from={local} name="template-illustration.png"/></span></span>
}
function WorkflowCardVisual({confirmed=false}:{confirmed?:boolean}) {
  return <><DocumentGlyph/><b>{template}</b>
    <small><Status tone={confirmed?'green':'orange'}>{!confirmed&&<i/>}{confirmed?'已确认':'待确认'}</Status><Status tone="gray">边拣边分</Status>{!confirmed&&<Status tone="gray">配置草案</Status>}</small></>
}
const Strategy = memo(function Strategy({state,progress}:{state:State;progress:number}) {
  const i=phaseIndex(state)
  const total=i>=11?7:i>=9?6:state.confirmed?5:i>=5?4:i===4&&progress>=0?3:i===4?2:i>=1?1:0
  const stack=useRef<HTMLDivElement>(null)
  const arrow=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const list=stack.current
    if(!list)return
    const update=()=>{
      const image=arrow.current
      if(!image)return
      const row=list.children.item(total-1) as HTMLElement|null
      const label=row?.firstElementChild as HTMLElement|null
      const length=row&&label?row.offsetTop+label.offsetHeight*.75:0
      image.style.height=length+'px'
    }
    update()
    const observer=new ResizeObserver(update)
    observer.observe(list)
    for(const row of list.children)observer.observe(row)
    return ()=>observer.disconnect()
  },[total])
  return <div className="p12-strategy" data-gallery-no-zoom>
    <div ref={arrow} className="p12-arrow" aria-hidden="true"/>
    <div className="p12-flow-stack" ref={stack}>
    {labels.slice(0,total).map((label,index)=><div className="p12-flow-row" key={label} data-visible={true}>
      <strong className="p12-flow-label">{label}</strong>
      <div className="p12-proof" data-kind={index}>
        {index===0?question:index===1?<><WorkflowAgentIcon/><span className="p12-mini-intent-copy">{intents[0]}</span></>:index===2?<Progress count={Math.max(0,progress)} mini/>:
          index===3?<><div className="p12-mini-answer"><CompletedThinking value="12s" compact/><p>{templateIntro}<br/>{templateNext}</p></div><div className="p12-mini-template"><div className="p12-template-card"><span className="p12-template-card-text"><WorkflowCardVisual/></span><span className="p12-document"><DocumentSheet/></span></div></div></>:
          index===4?<div className="p12-mini-config" inert><div><Config state={state} retained="template" send={()=>{}} mini/></div></div>:
          index===5?<div className="p12-mini-condition"><div className="p12-condition"><ConditionHeader/><div className="p12-condition-body"><FormRows values={state.conditions}/><span className="p12-form-action">确认发布</span></div></div></div>:
            state.released&&<div className="p12-mini-release"><ReleaseCard values={state.released}/></div>}
      </div>
    </div>)}
    </div>
  </div>
})
const recent=['查看当前机器人的运行状态','查询企业仓储作业标准','仓储 SOP：查询企业仓储作业标准','查询企业仓储作业标准','为什么今天拣选效率下降了']
function Chrome({chat}:{chat:boolean}) {
  const groups=[['收藏',['每日运营简报','分析今日仓库运营情况']],['最近',chat?[question,...recent]:recent]] as const
  return <>
    <div className="p11-topbar" aria-hidden><strong><Art name="logo.svg"/>Syrius.AI</strong>
      <nav><span>智能对话</span><span>应用市场</span><span>知识库</span><span>系统管理</span></nav>
      <SyriusWarehouseSelector/>
    </div>
    <aside className="p11-side" aria-label="会话列表"><div className="p11-side-row"><Art name="new-chat.svg"/><span>新建对话</span></div><div className="p11-side-row"><Art name="search.svg"/><span>搜索对话</span></div>
      <div><h4>置顶</h4><SyriusPinnedBusinessRows selected="pinned-app"/></div>
      {groups.map(([group,items])=><div key={group}><h4>{group}</h4>{items.map((entry,j)=><div className="p11-side-row" key={j}><Art from={root+'sidebar-motion/'} name="conversation.svg"/><span title={entry}>{entry}</span></div>)}</div>)}
      <div className="p11-side-row p11-side-collapse"><Art name="panel.svg"/><span>收起菜单</span></div>
    </aside>
  </>
}
function Home() {
  const abilities=['规则配置','模板推荐','规则优化','配置校验','模板对比']
  const examples=[['大促拣选规则配置','高峰模板匹配，兼顾效率与商品准确性'],['日常拣选效率优化','从日常模板出发，减少不必要的操作'],['新人拣选规则配置','强化扫码及人员作业追溯'],['作业模板差异分析','对比高峰期和日常模板的关键配置']]
  return <div className="p12-home">
    <div className="p12-hero"><Art className="p12-hero-icon" name="hero.webp" from={local}/><h3>作业规则生成</h3><p>基于已有任务模板，智能配置拣选规则并联动 SpeedPicker 作业预览</p></div>
    <div className="p12-abilities">{abilities.map((item,i)=><span key={item} className={'p12-ab-'+i}><IconFile/>{item}</span>)}</div>
    <div className="p12-examples"><p>精选案例</p><div>{examples.map(([name,desc],i)=><article key={name}><div className={'p12-sample p12-sample-'+i}><Art from={local} name={'case-'+(i+1)+'.webp'}/></div><b>{name}</b><small>{desc}</small></article>)}</div></div>
  </div>
}
function TemplateCard({state,reduce,open}:{state:State;reduce:boolean;open:()=>void}) {
  const creating=state.phase==='generating'
  return <motion.button className="p12-template-card" data-main={!creating&&!state.confirmed?'template':undefined} disabled={creating} onClick={open}
       {...(creating?animation('10300:144709',templateGenerationSeconds,reduce):{})} aria-label={'查看作业模板：'+template}>
    {creating&&<motion.span className="p12-generation-border" {...animation('10308:143403',templateGenerationSeconds,reduce)}><motion.i {...animation('10308:143129',templateGenerationSeconds,reduce)}/></motion.span>}
    {creating&&!reduce&&<motion.span aria-hidden className="p12-generation-sweep" {...animation('10308:143404',templateGenerationSeconds,false)}><motion.i {...animation('10308:143135',templateGenerationSeconds,false)}/></motion.span>}
    <motion.span className="p12-template-card-text" {...(creating?animation('10300:144710',templateGenerationSeconds,reduce):{})}>
      <WorkflowCardVisual confirmed={Boolean(state.confirmed)}/>
    </motion.span>
    <motion.span className="p12-document" {...(creating?animation('10300:144727',templateGenerationSeconds,reduce):{})}><DocumentSheet/><span className="p12-document-sparks" aria-hidden><Art from={local} name="template-spark-idle.svg"/><Art from={local} name="template-spark-hover.svg"/></span><span className="p12-document-actions" aria-hidden><Art from={local} name="template-open.svg"/><Art from={local} name="template-download.svg"/></span></motion.span>
  </motion.button>
}
type Send = (a:Parameters<typeof reduceWorkflow>[1])=>void
function Config({state,send,retained,mini=false}:{state:State;send:Send;retained:State['panel'];mini?:boolean}) {
  const published=retained==='published'
  const snapshot=(published?state.released?.switches:state.confirmed)??state.switches
  const readOnly=!mini&&(Boolean(state.confirmed)||published)
  return <><header className="p12-panel-head"><b>{published?'已发布规则详情':'作业配置方案'}</b>{published?<div className="p12-release-tags"><span>已发布</span></div>:<Status tone={readOnly?'green':'orange'}><i/>{readOnly?'已确认':'待确认'}</Status>}<div className="p12-panel-tools"><Art from={local} name="panel-expand.svg"/><Art from={local} name="panel-download.svg"/><button onClick={()=>send({type:'close'})} aria-label="关闭面板"><Art from={root+'professional-qa/'} name="pane-close.svg"/></button></div></header>
    <div className="p12-panel-content">
      <div className="p12-panel-title"><DocumentGlyph panel/><b>{template}</b></div>
      <div className="p12-panel-meta">{published&&state.released?state.released.warehouse:warehouse} · 来源 TPL-2026-0042 V1.0</div>
      {published&&state.released&&<div className="p12-panel-release-fields"><PublishFields values={state.released}/></div>}
      <section className="p12-editor-card"><h4>{published?'已发布配置':'业务目标与配置验收'} <Status tone="gray">{adjustments(snapshot)} 项调整</Status></h4>
        <div className="p12-info"><Art from={local} name="panel-info.svg"/><span>高峰期拣选作业：<b>边拣边分 · 8 单/组</b></span></div>
        {published&&<p>以下为本次发布版本中的作业配置。</p>}
        <div className="p12-form-grid">
          {[['拣选方式','边拣边分'],['每组订单数量','8'],['订单使用的载物箱','2*4 箱 75L 料箱组合'],['任务超时阈值（分钟）','45']].map(([key,value])=>
            <div className="p12-field" key={key}><span>{key}</span><div className="p12-select p12-static">{value}</div></div>)}
          {switchLabels.map((label,i)=><div className="p12-toggle" key={label}><span>{label}</span><div><Switch checked={snapshot[i]} disabled aria-label={label} size="small"/><small>{snapshot[i]?'开启':'关闭'}</small></div></div>)}
        </div>
      </section>
      {!published&&<section className="p12-editor-card p12-secondary"><h4>配置影响与待确认事项</h4><p>{snapshot[3]?'商品扫码已开启':'商品扫码关闭，可能增加错拣风险'}</p><p>{snapshot[2]?'库位校验已开启':'库位校验关闭，需确认现场允许'}</p></section>}
    </div>
    <footer className="p12-panel-foot"><div><b>{published?'作业规则已发布':readOnly?'作业方案已确认':'待确认关键配置'}</b><small>{published?'待生效 · 将在所选时间自动生效':readOnly?'来源模板保持不变':'草案不会影响正在执行的任务'}</small></div>
      {!readOnly&&<button type="button" disabled>保存进度</button>}
      <button className="p12-primary" data-main={mini?undefined:readOnly?'close-details':'confirm'} onClick={()=>send(readOnly?{type:'close'}:{type:'confirm',now:performance.now()})}>{readOnly?'关闭':'确认配置'}</button>
    </footer>
  </>
}
function ConditionCard({state,send}:{state:State;send:Send}) {
  const loading=state.phase==='publishing'
  const valid=canPublish(state.conditions)
  return <section className="p12-condition p12-reveal">
    <ConditionHeader/>
    <div className="p12-condition-body">
      <FormRows values={state.conditions}/>
      <button type="button" className="p12-form-action" data-main={!loading&&valid?'publish':undefined} disabled={loading||!valid}
        onClick={()=>send({type:'publish',now:performance.now()})}>{loading?<><IconLoading/>发布中…</>:'确认发布'}</button>
    </div>
  </section>
}
const followupQuestions=['规则生效后会影响哪些作业任务？','大促结束后如何恢复日常作业规则？','如何监控大促期间的拣选效率？']
function CompletedThinking({value,compact=false}:{value:string;compact?:boolean}) {
  return <SyriusCompletedThinking value={value} className={compact ? 'p12-mini-thinking' : 'p12-think'} starClassName="p12-finished-star" timeClassName="p12-thinking-time" />
}

function AnswerTools({time}:{time:string}) {
  return <div className="p12-answer-tools">{syriusReplyIcons.map(icon => <SyriusReplyIcon key={icon} icon={icon} size={16}/>)} <span>{time}</span></div>
}
function Published({state,send}:{state:State;send:Send}) {
  const values=state.released
  if(!values)return null
  return <div className="p12-result p12-reveal"><ReleaseCard values={values} onOpen={()=>send({type:'openPublished'})}/>
    <p>「<b>{template}</b>」作业规则已发布成功，将于<b>{displayTime(values.start)}</b>自动生效，并于<b>{displayTime(values.end)}</b>恢复原有作业规则。</p>
    <p>应用期间，符合规则适用范围的新建拣选任务将按照本次配置执行，已下发任务继续沿用原有作业规则。</p>
    <AnswerTools time="06-17 13:27"/>
    <section className="p12-followups" aria-label="你可能还想问"><h4><Art from={local} name="followup-sparkle.svg"/>你可能还想问</h4><ul>{followupQuestions.map(question=><li key={question}>{question}<Art from={local} name="followup-arrow.svg"/></li>)}</ul></section>
  </div>
}
function Composer({state,send}:{state:State;send:Send}) {
  const active=state.phase==='home', moving=state.phase==='exit'||state.phase==='moving'
  return <div className="p12-composer p11-input" data-chat={!active} data-moving={moving} data-thinking={phaseIndex(state)>=4}>
    <div className="p12-input-value">{active?question:'发消息、输入@选择技能'}</div><div className="p12-tools p11-tools">
      <span><Art name="paperclip-toolbar.svg" className="p12-composer-icon"/></span><span><Art name="mention-toolbar-workflow.svg" className="p12-composer-icon"/></span><span data-depth><SyriusDepthIcon matchVoice/>深度思考</span><span><Art name="knowledge-toolbar-workflow.svg" className="p12-composer-icon"/>企业知识库</span>
      <SyriusVoiceInput className="p11-mic p12-voice-input" designRing/><div className="p12-send-target" data-project-hotspot-boundary><button aria-label="发送消息" data-main={active?'send':undefined} data-syrius-send={active || undefined} disabled={!active} onClick={()=>send({type:'send',now:performance.now()})}><Art name="send.svg"/></button></div>
    </div>
  </div>
}
function easeScroll(host:HTMLElement, target:number, ms:number) {
  const from=host.scrollTop,start=performance.now()
  let frame=0
  const run=(now:number)=>{const t=Math.min((now-start)/ms,1);host.scrollTop=from+(target-from)*(t*t*(3-2*t));if(t<1)frame=requestAnimationFrame(run)}
  frame=requestAnimationFrame(run)
  return ()=>cancelAnimationFrame(frame)
}
function Experience({state,send,requestHint,guideIndex}:{state:State;send:Send;requestHint:RefObject<(() => void) | null>;guideIndex:number}) {
  const setStepCue = useContext(WorkflowCue)
  const product=useRef<HTMLDivElement>(null), scroll=useRef<HTMLDivElement>(null)
  const reduced=Boolean(useReducedMotion()), cue=useProjectHotspotFeedback({opacityHintTargets: 'button[data-main=send], .p12-primary[data-main=confirm], .p12-form-action[data-main=publish]', exactTargets: '.p12-panel-foot [data-main=close-details]', squareHintTargets: '.p10-send, button[data-syrius-send], [data-main=send], .p12-primary[data-main=confirm], .p12-form-action[data-main=publish]',matchTransformedRadii:true,trackDuringHint:true})
  const guideFrame=useRef(0)
  const viewedPublished=useRef(false)
  useEffect(()=>()=>cancelAnimationFrame(guideFrame.current),[])
  const [moment,setMoment]=useState(0)
  const [retained,setRetained]=useState<State['panel']>(null)
  const index=phaseIndex(state)
  const thinking=state.phase==='thinking'
  const elapsed=thinking?Math.max(0,moment-state.epoch):workflowAnimationMs
  const count=elapsed<progressStart?-1:elapsed<2280?0:elapsed<3070?1:elapsed<3820?2:elapsed<4520?3:4
  const phase=state.phase
  useEffect(()=>{
    if(!thinking)return
    setMoment(performance.now())
    const token=window.setInterval(()=>setMoment(performance.now()),35)
    return ()=>clearInterval(token)
  },[thinking,state.epoch])
  useEffect(()=>{if(state.panel)setRetained(state.panel)},[state.panel])
  useEffect(()=>{
    if(!state.field)return
    const outside=(e:PointerEvent)=>{if(e.target instanceof Element&&!e.target.closest('[data-selector]'))send({type:'field',field:null})}
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();send({type:'field',field:null})}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key,true)
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key,true)}
  },[state.field,send])
  useEffect(()=>{
    const node=scroll.current
    const delay=phase==='conditions'?70:phase==='published'?320:phase==='template'?32:phase==='confirming'||phase==='recommendation'?24:null
    if(!node||delay===null)return
    let stop:(()=>void)|undefined
    const token=window.setTimeout(()=>{const height=node.scrollHeight-node.clientHeight;const details=phase==='published'?node.querySelector<HTMLElement>('[data-main="details"]'):null
      const view=node.getBoundingClientRect(), scale=view.height/node.offsetHeight
      const desired=details&&scale>0?Math.max(0,Math.min(height,node.scrollTop+(details.getBoundingClientRect().bottom-view.bottom)/scale+94)):height
      if(reduced)node.scrollTop=desired;else stop=easeScroll(node,desired,320)},delay)
    return ()=>{clearTimeout(token);stop?.()}
  },[phase,reduced])
  useEffect(()=>{
    if(state.panel||!retained||!state.confirmed||(phase!=='published'&&phase!=='conditions'))return
    const node=scroll.current
    if(!node)return
    const tl=window.setTimeout(()=>{
      const details=phase==='published'?node.querySelector<HTMLElement>('[data-main="details"]'):null
      const view=node.getBoundingClientRect(),scale=view.height/node.offsetHeight
      node.scrollTop=details&&scale>0?node.scrollTop+(details.getBoundingClientRect().bottom-view.bottom)/scale+94:node.scrollHeight-node.clientHeight
    },reduced?0:305)
    return ()=>clearTimeout(tl)
  },[state.panel,retained,state.confirmed,phase,reduced])
  if (state.panel==='published') viewedPublished.current=true
  const primary = state.panel==='published'?'close-published'
    :state.panel==='template'&&!state.confirmed?'confirm'
    :state.panel?'close-details'
    :phase==='home'?'send':phase==='template'?'template'
    :phase==='conditions'?'publish'
    :phase==='published'&&!viewedPublished.current?'details':null
  const guideNext = (host: HTMLElement) => {
    if (!primary || state.field) return
    cancelAnimationFrame(guideFrame.current)
    const selector = primary==='close-published' ? '.p12-panel[data-open="true"] .p12-panel-foot [data-main="close-details"]' : '[data-main="' + primary + '"]'
    const control=host.querySelector<HTMLElement>(selector)
    if(!control)return
    const visible=(target:HTMLElement)=>{
      const box=target.getBoundingClientRect(), bounds=host.getBoundingClientRect()
      const clip=target.closest('.p12-scroll, .p12-panel-content')?.getBoundingClientRect()
      return box.top>=Math.max(bounds.top,clip?.top??bounds.top)-1
        && box.bottom<=Math.min(bounds.bottom,clip?.bottom??bounds.bottom)+1
        && box.left>=Math.max(bounds.left,clip?.left??bounds.left)-1
        && box.right<=Math.min(bounds.right,clip?.right??bounds.right)+1
    }
    const scroller=control.closest<HTMLElement>('.p12-scroll')
    if(scroller&&!visible(control)){
      const box=control.getBoundingClientRect(), viewport=scroller.getBoundingClientRect()
      const scale=viewport.height/scroller.offsetHeight
      if(scale>0){
        scroller.scrollTop += (box.top<viewport.top ? box.top-viewport.top : box.bottom-viewport.bottom)/scale + (box.top<viewport.top?-12:12)
      }
    }
    const boundary=control.closest<HTMLElement>('[data-project-hotspot-boundary]')??control
    const deadline=performance.now()+550
    const cueWhenVisible=()=>{
      if(!host.contains(control)||!control.matches(selector)||performance.now()>deadline)return
      if(visible(boundary)){
        if (cue.hint(host,host,selector,visible) && phase!=='published') setStepCue({ index: Math.min(3,guideIndex), time: performance.now() })
      } else guideFrame.current=requestAnimationFrame(cueWhenVisible)
    }
    cueWhenVisible()
  }
  useEffect(() => {
    const hint = () => { if(product.current) guideNext(product.current) }
    requestHint.current = hint
    return () => { if(requestHint.current === hint) requestHint.current = null }
  })
  const openTemplate=()=>send({type:'openTemplate'})
  const { conditions, switches } = state
  const overview = useMemo<State>(() => ({ ...makeInitial(), phase:'published', conditions, switches,
    confirmed:switches, released:{ ...conditions, switches } }), [conditions, switches])
  return <>
    <div className="p12-strategy" aria-hidden="true"><div className="p12-wash" style={{'--p12-wash':'url('+local+'wash.webp)'} as CSSProperties}/></div>
    <SyriusFlowLayers active={phase!=='home'} overview={<Strategy state={overview} progress={4}/>}>
      <Strategy state={state} progress={thinking?count:index>4?4:-1}/>
    </SyriusFlowLayers>
    <div className="p12-screen" data-gallery-no-zoom>
      <div ref={product} className="p12-app p11-product" data-phase={phase} data-action-guide={primary==='send'||primary==='confirm'||primary==='publish'||undefined} data-split={Boolean(state.panel)} onClick={e=>{
        if (!(e.target instanceof Element)) return
        if (e.target.closest('button:not(:disabled), input, select, textarea, a, [role="switch"]:not([aria-disabled="true"]), [role="group"]')) {
          cancelAnimationFrame(guideFrame.current)
          cue.clear()
          setStepCue(undefined)
        }
        else if (!e.target.closest('.p11-topbar, .p11-side, [data-readonly-conditions], .syrius-thinking-complete')) guideNext(e.currentTarget)
      }}>
        <div className="p11-product-backdrop" style={{backgroundImage:'url('+local+(index<=3?'home-bg.webp':'chat-bg.webp')+')'}}/><Chrome chat={index>=3}/>
        <div className="p12-main">
          {index<=2&&<Home/>}
          {index>=3&&<div className="p12-thread-heading"><div><b>作业规则生成</b><small>内容由 AI 生成</small></div><IconFolder/><IconMenuFold/></div>}
          {index>=1&&index<3&&<div className="p12-flying-message p12-message-bubble">{question}</div>}
          <div className="p12-scroll" ref={scroll} aria-label="作业规则生成对话">
            {index>=3&&<div className="p12-conversation">
              <div className="p12-user"><span className="p12-message-bubble">{question}</span><small><Art name="message-copy-figma.svg"/>06-17 13:22</small></div>
              {index>=4&&<div className="p12-ai">
                {thinking?<div className="p12-think"><Stars reduce={reduced}/><span className="p12-thinking-label">深度思考中…</span></div>:<CompletedThinking value={((workflowThinkingMs + templateGenerationMs) / 1000).toFixed(1) + " s"}/>}
                {thinking&&<div className="p12-execution-stage" data-complete={count===4||undefined}>
                  <span className="p12-progress-state p12-stage-agent" aria-hidden="true"><WorkflowAgentIcon/></span>
                  {(count<0||(!reduced&&elapsed<progressStart+intentRollDuration+34))&&<div className="p12-intent" aria-hidden={count>=0||undefined}>
                    <div className="p12-route-text">{intents.map((value,i)=><motion.span key={value} {...intentTextMotion(i,reduced)} style={reduced&&i>0?{display:'none'}:undefined}>{value}</motion.span>)}</div>
                  </div>}
                  {count>=0&&<div className="p12-progress-enter" data-handoff={elapsed<progressStart+intentRollDuration+progressRevealDuration+35}><Progress count={count} elapsed={reduced?0:elapsed} expanded={state.expanded} toggle={()=>send({type:'expand'})}/></div>}
                </div>}
                {index>=5&&<><motion.div className="p12-template-answer" {...(phase==='generating'?animation('10300:144706',templateGenerationSeconds,reduced):{})}><p>{templateIntro}</p><p>{templateNext}</p></motion.div>
                  <TemplateCard state={state} reduce={reduced} open={openTemplate}/>{phase==='generating'?<Wave second={false} reduce={reduced}/>:<AnswerTools time="06-17 13:23"/>}</>}
              </div>}
              {index>=7&&<div className="p12-user p12-user-confirm"><span className="p12-message-bubble">确认使用「{template}」模板</span><small><Art name="message-copy-figma.svg"/>06-17 13:24</small></div>}
              {phase==='recommendation'&&<Wave second reduce={reduced}/>}
              {index>=9&&<div className="p12-condition-answer">{phase!=='published'&&<CompletedThinking value="1s"/>}<p>已确认作业模板。根据当前仓库信息及617大促运营需求，已为您推荐<b>连续4天的应用周期</b>，并自动填充应用仓库、应用时间及恢复时间。<br/>请核对以下应用条件，确认后即可发布作业规则。</p></div>}
              {(phase==='conditions'||phase==='publishing')&&<ConditionCard state={state} send={send}/>}
              {phase==='published'&&<Published state={state} send={send}/>}
            </div>}
          </div>
          <Composer state={state} send={send}/>
        </div>
        {retained&&<aside className="p12-panel" aria-label={retained==='published'?'已发布规则详情':'作业配置方案'} data-open={Boolean(state.panel)} inert={!state.panel}><Config state={state} send={send} retained={state.panel??retained}/></aside>}
        {cue.overlay}
      </div>
    </div>
  </>
}
export function SyriusWorkflowGuide({ children, thumbnail: _thumbnail }: { children: ReactNode; thumbnail?: string }) {
  const guideReplay = useRef<(() => void) | null>(null)
  const { bridge, sequence } = useSyriusSequenceGuide()
  const [stepCue,setStepCue] = useState<GuideClickCue>()
  useEffect(() => {
    if(!stepCue)return
    const timer = window.setTimeout(() => setStepCue(undefined), matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 900)
    return () => window.clearTimeout(timer)
  },[stepCue])
  return <SyriusSequenceBridge.Provider value={bridge}><replay.Provider value={guideReplay}><WorkflowCue.Provider value={setStepCue}>
    <SyriusStepGuide replayPill mistakeOnly stepCue={stepCue} sequence={sequence} id="syrius-workflow" label="作业规则生成交互提示" onReplay={() => { setStepCue(undefined); guideReplay.current?.() }} replayCard={{ title: '重播规则生成', description: '返回预填问题', image: root + '12.webp' }} steps={[
      { key: 'send', image: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/12-send.webp`, title: '发送配置请求', description: '提交预填问题', target: '[data-main=send]' },
      { key: 'template', image: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/12-template.webp`, title: '打开作业模板', description: '查看生成方案', target: '[data-main=template]' },
      { key: 'confirm', image: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/12-confirm.webp`, title: '确认配置', description: '核对关键配置', target: '[data-main=confirm]' },
      { key: 'publish', image: `${import.meta.env.BASE_URL}project-details/syrius-ai/guides/12-publish.webp`, title: '确认发布', description: '核对仓库和日期', target: '[data-main=publish]' },
    ]}>{children}</SyriusStepGuide>
  </WorkflowCue.Provider></replay.Provider></SyriusSequenceBridge.Provider>
}

export function SyriusWorkflow({image,preview=false}:{image:Board;preview?:boolean}) {
  const host=useRef<HTMLDivElement>(null),reset=useContext(replay)
  const requestHint = useRef<(() => void) | null>(null)
  const [scale,setScale]=useState(0)
  const [state,send]=useReducer(reduceWorkflow,undefined,()=>makeInitial())
  const guide = useContext(SyriusSequenceBridge)
  const index = state.phase === 'published' ? 4 : state.confirmed ? 3 : state.panel === 'template' ? 2 : state.phase === 'home' ? 0 : 1
  const working = index === 1 && state.phase !== 'template' || index === 3 && state.phase !== 'conditions'
  const publishAllowed = canPublish(state.conditions)
  useEffect(() => { guide?.show({ index, working, blocked: index === 3 && !working && !publishAllowed ? '请先补齐应用条件' : undefined }) }, [guide, index, working, publishAllowed])
  useEffect(() => {
    if (!guide) return
    guide.command.current = step => {
      if (step !== index || working || step === 3 && !publishAllowed) { requestHint.current?.(); return }
      const target = ['send', 'template', 'confirm', 'publish'][step]
      if (target) host.current?.querySelector<HTMLButtonElement>(`[data-main="${target}"]:not(:disabled)`)?.click()
    }
  }, [guide, index, working, publishAllowed])

  useEffect(()=>{
    if(!host.current)return
    const resize=new ResizeObserver(([e])=>setScale(e.contentRect.width/1920))
    resize.observe(host.current)
    return ()=>resize.disconnect()
  },[])
  useEffect(()=>{
    if(!reset)return
    const fn=()=>send({type:'reset'})
    reset.current=fn
    return ()=>{if(reset.current===fn)reset.current=null}
  },[reset])
  useEffect(()=>{
    const delay=after[state.phase]
    if(delay===undefined)return
    const token=window.setTimeout(()=>send({type:'advance',expected:state.phase,now:performance.now()}),Math.max(0,delay-(performance.now()-state.epoch)))
    return ()=>window.clearTimeout(token)
  },[state.phase,state.epoch,state.revision])
  return <div className="syrius-workflow" ref={host} data-workflow-phase={state.phase} data-gallery-open-live="" style={{aspectRatio:`${image.width} / ${image.height}`}}>
    <img className="p12-board" src={image.src} alt={image.alt} width={image.width} height={image.height} draggable={false} loading={preview?'eager':'lazy'}/>
    <SyriusBrowserAddress board="workflow"/>
    <div className="p12-plane" style={{transform:`scale(${scale||1})`,visibility:scale?'visible':'hidden'} as CSSProperties}>
      <div className="syrius-board-prompt" style={{'--p12-prompt-backdrop': `url("${image.src}")`} as CSSProperties}><span>点击发送，查看作业规则如何生成并发布</span></div>
      <Experience key={state.revision} state={state} send={send} requestHint={requestHint} guideIndex={index}/>
    </div>
  </div>
}
export function SyriusWorkflowPreview({image}:{image:Board}) {return <SyriusWorkflowGuide thumbnail={image.src}><SyriusWorkflow image={image} preview /></SyriusWorkflowGuide>}
