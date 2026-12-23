export const chapters = [
 ['项目概览', ['项目概览','核心界面总览']],
 ['背景与设计策略', ['项目背景与目标','用户需求与设计策略','信息架构']],
 ['设计规范', ['设计规范']],
 ['核心体验设计', ['首页与核心入口','产品浏览与投保','完整投保流程','适老化体验','产品详情与单手操作','保单服务与投保反馈']],
 ['设计交付与成果', ['首次使用体验','辅助界面与个人管理','缺省状态设计','项目成果与总结']],
] as const

export const number = (id: number) => String(id).padStart(2,'0')
export const anchor = (id: number) => 'nci-p' + number(id)
export const groups = chapters.map(([title, items], index) => ({
 title, index, items: items.map((label, offset) => ({
  label, id: 1 + offset + chapters.slice(0,index).reduce((count, group) => count + group[1].length, 0),
 })),
}))

// Full Figma media rects (including the intentional P08 overhang).
// Clip rects are calibrated against original 3840 × 2160 artboards.
export const motions: Partial<Record<number,{rect:number[]; clip:number[]; mask:string; loop:boolean}>> = {
 7: {rect:[1528.4924,268.4864,783.0082,1703.027],clip:[1529,269,782,1697],mask:'07-center',loop:false},
 8: {rect:[563.4924,892.4864,783.0082,1703.027],clip:[564,893,782,1267],mask:'08-left',loop:true},
 10:{rect:[1857.4924,211.4864,783.0082,1703.027],clip:[1858,212,782,1697],mask:'10-left',loop:false},
 11:{rect:[987.4924,120.4864,783.0082,1703.027],clip:[988,121,782,1697],mask:'11-left',loop:true},
 13:{rect:[188.628,934.2182,492.7398,1071.6988],clip:[189,934,493,1068],mask:'13-left',loop:true},
}
