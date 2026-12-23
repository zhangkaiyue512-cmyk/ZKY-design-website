export const compactAssets = import.meta.env.BASE_URL + 'project-details/syrius-ai/sidebar-motion/collapsed/'
const compactArt: Record<string, { file?: string; fill: string; x?: number; y?: number }> = {
  'pinned-app': { fill: 'linear-gradient(#4c99fd, #2576de)' },
  'app-ratio': { file: 'ratio.png', fill: '#35dec9', x: 8.41, y: 6.22 },
  'app-analysis': { file: 'analysis.png', fill: '#2986fe', x: 5.34, y: 5.2 },
  'app-guide': { file: 'guide.png', fill: 'linear-gradient(#987cfc, #8b6df6)', x: 5.34, y: 9.3 },
}

export function SyriusBusinessAgentIcon({ id, figma = false }: { id: string; figma?: boolean }) {
  const iconAssets = figma ? import.meta.env.BASE_URL + 'project-details/syrius-ai/workflow/agent-icons/' : compactAssets
  const icon = compactArt[id]
  return <span className="syrius-sidebar__compact-glyph" data-agent-icon={id} aria-hidden="true">
    {figma && <img className="syrius-sidebar__compact-base" src={iconAssets + 'ai-base.svg'} alt="" />}
    <span className="syrius-sidebar__compact-mask" style={{ background: icon.fill, maskImage: `url("${iconAssets}ai-mask.svg")` }}>
      {icon.file && <img src={iconAssets + icon.file} alt="" style={{ left: `${icon.x}%`, top: `${icon.y}%` }} />}
    </span>
    {id === 'pinned-app' && <span className="syrius-sidebar__compact-document">
      {([
        ['document.svg', '10.25% 25.68% 19.43% 10.25%'],
        ['check.svg', '21.29% 34.58% 64.84% 19.34%'],
        ['check.svg', '39.45% 34.58% 46.68% 19.34%'],
        ['check-last.svg', '57.62% 34.58% 28.52% 19.34%'],
        ['pen-shadow.svg', '28.21% -0.62% 2.05% 38.28%'],
        ['pen.svg', '36.5% 10.3% 15.98% 47.68%'],
      ] as const).map(([name, inset]) => <span key={inset} style={{ inset }}><img src={iconAssets + name} alt="" /></span>)}
    </span>}
  </span>
}

export function SyriusCompactSidebarItems({appIds}: {appIds: readonly string[]}) {
  return <>
    {(['new','search'] as const).map((id,i)=><span className="syrius-sidebar__compact-item" key={id} style={{top:i===0?'4.5213%':'9.3085%'}}>
      <img className="syrius-sidebar__compact-glyph" src={compactAssets + id + '.svg'} alt=""/>
    </span>)}
    {appIds.map((id,index)=><span className="syrius-sidebar__compact-item" key={id} style={{top:`${(114 + index * 36) * 100 / 752}%`}} data-compact-app={id}>
      <SyriusBusinessAgentIcon id={id}/>
    </span>)}
    <span className="syrius-sidebar__compact-divider" />
  </>
}

const pinnedBusinessAgents = [
  ['pinned-app', '作业规则生成'], ['app-ratio', '人机配比分析'],
  ['app-analysis', '仓库运营分析'], ['app-guide', '系统操作指导'],
] as const

export function SyriusPinnedBusinessRows({ selected }: { selected?: string }) {
  return <>{pinnedBusinessAgents.map(([id, label]) =>
    <div className="p11-side-row" key={id} data-selected={id === selected}>
      <span className="syrius-business-icon-slot"><SyriusBusinessAgentIcon id={id} figma/></span>
      <span title={label}>{label}</span>
    </div>)}</>
}
