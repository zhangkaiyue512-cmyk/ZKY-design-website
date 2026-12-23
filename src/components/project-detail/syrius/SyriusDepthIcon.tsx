export function SyriusDepthIcon({size=16,toolbar=true,matchVoice=false,compactVoice=false,fullSlot=false}:{size?:number;toolbar?:boolean;matchVoice?:boolean;compactVoice?:boolean;fullSlot?:boolean} = {}) {
  const mask = `url(${import.meta.env.BASE_URL}project-details/syrius-ai/general-qa/think${toolbar?(compactVoice?'-toolbar-compact':matchVoice?'-toolbar-workflow':'-toolbar'):''}.svg) center / contain no-repeat`
  return <i aria-hidden="true" className="syrius-depth-icon"
    style={{display:'block',width:size,height:size,flex:'none',marginInline:!fullSlot&&(compactVoice||matchVoice)?-1:undefined,backgroundColor:'currentColor',mask,WebkitMask:mask}}/>
}
