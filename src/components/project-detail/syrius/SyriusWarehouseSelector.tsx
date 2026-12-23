import './warehouse-selector.css'

const assets = import.meta.env.BASE_URL + 'project-details/syrius-ai/general-qa/'

export function SyriusWarehouseSelector({embedded=false}: {embedded?:boolean}) {
  return <div className="syrius-warehouse-selector" data-embedded={embedded || undefined}>
    <div className="syrius-warehouse-trigger">
      <span><img src={assets + 'warehouse.svg'} alt=""/>三里屯 SOHO</span>
      <img src={assets + 'chevron.svg'} alt=""/>
    </div>
    {!embedded && <img className="syrius-warehouse-avatar" src={assets + 'avatar.webp'} alt=""/>}
  </div>
}
