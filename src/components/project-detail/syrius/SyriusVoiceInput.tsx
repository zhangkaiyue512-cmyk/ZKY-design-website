const voice = `${import.meta.env.BASE_URL}project-details/syrius-ai/workflow/voice-input.svg`

export function SyriusVoiceInput({className,size=16,designRing=false}:{className:string;size?:number;designRing?:boolean}) {
  const ratio=size/16
  return <span className={className} aria-label="语音输入"
    style={designRing?{width:32,minWidth:32,height:32,padding:0,flex:'none',borderColor:'#e8ecf2'}:undefined}>
    <i className="syrius-voice-glyph" style={{position:'relative',display:'block',width:size,height:size,flex:'none'}}>
      <img src={voice} alt="" draggable={false}
        style={{position:'absolute',display:'block',left:2.13*ratio,top:1.33*ratio,width:12.54*ratio,height:13.985*ratio}}/>
    </i>
  </span>
}
