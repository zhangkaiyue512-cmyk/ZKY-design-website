export const question = '明天大促，帮我配置边拣边分的作业规则'
export const template = '大促应急－边拣边分'
export const warehouse = '三里屯 SOHO'
export const switchLabels = ['主动绑定载物箱','扫描容器码','库位校验','扫码校验货品','启用操作员录入','记录拣货员编码']
export const defaults = [true,true,false,false,false,false]
export const phases = ['home','exit','moving','delivered','thinking','generating','template','confirming','recommendation','conditions','publishing','published'] as const
export type Phase = typeof phases[number]
export type Overlay = 'template' | 'published'
export type Field = 'orders'
export type Conditions = {warehouse:string;start:string;end:string}
export type RecordSnapshot = Conditions & { switches: boolean[] }
export interface State {
  phase:Phase; panel:Overlay|null; switches:boolean[]; confirmed:boolean[]|null; released:RecordSnapshot|null;
  conditions:Conditions; field:Field|null; expanded:boolean; epoch:number; revision:number
}
export const templateGenerationMs = 800
export const workflowThinkingMs = 5200
export const after:Partial<Record<Phase, number>>={exit:230,moving:200,delivered:28,thinking:workflowThinkingMs,generating:templateGenerationMs,confirming:450,recommendation:720,publishing:1200}
export const makeInitial = (revision=0):State => ({
  phase:'home', panel:null, switches:[...defaults], confirmed:null,released:null,
  conditions:{warehouse,start:'2026-06-17 00:00',end:'2026-06-21 00:00'}, field:null, expanded:true, epoch:0, revision,
})
export function hours(c:Conditions) {
  return (Date.parse(c.end.replace(' ','T') + '+08:00') - Date.parse(c.start.replace(' ','T') + '+08:00')) / 3600000
}
export function period(c:Conditions) {
  const n=hours(c); if(!(n>0))return '—'
  const days=Math.floor(n/24), rem=n%24
  return (days ? days+'天' : '') + (rem ? rem+'小时' : '') + (days ? '（'+n+'小时）' : '')
}
export const canPublish = (c:Conditions) => c.warehouse === warehouse && hours(c)>0
export const adjustments = (a:boolean[]) => a.filter((v,i)=>v!==defaults[i]).length
export const phaseIndex = (s:State) => phases.indexOf(s.phase)
type Action =
  | {type:'reset'|'send'|'openTemplate'|'openPublished'|'close'|'expand'|'confirm'|'publish';now?:number}
  | {type:'advance';expected:Phase;now:number}
  | {type:'field';field:Field|null}
  | {type:'switch';index:number;value:boolean}
export function reduceWorkflow(s:State,a:Action):State {
  const next=(phase:Phase,changes:Partial<State>={})=>({...s,...changes,phase,epoch:('now' in a ? a.now : undefined) ?? 0})
  switch(a.type) {
    case 'reset':return makeInitial(s.revision+1)
    case 'send':return s.phase==='home'? next('exit') : s
    case 'advance': {
      if(s.phase!==a.expected || after[s.phase]===undefined)return s
      return next(phases[phaseIndex(s)+1])
    }
    case 'openTemplate':return phaseIndex(s)>=6?{...s,panel:'template',field:null}:s
    case 'openPublished':return s.phase==='published'?{...s,panel:'published',field:null}:s
    case 'close':return {...s,panel:null,field:null}
    case 'field':return {...s,field:s.field===a.field?null:a.field}
    case 'expand':return s.phase==='thinking'?{...s,expanded:!s.expanded}:s
    case 'switch':return s.panel==='template'&&!s.confirmed?{...s,switches:s.switches.map((v,i)=>i===a.index?a.value:v)}:s
    case 'confirm':return s.phase==='template'&&s.panel==='template'&&!s.confirmed?next('confirming',{confirmed:[...s.switches],panel:null,field:null}):s
    case 'publish':return s.phase==='conditions'&&s.confirmed&&canPublish(s.conditions)?
      next('publishing',{field:null,released:{...s.conditions,switches:[...s.confirmed]}}):s
  }
}
