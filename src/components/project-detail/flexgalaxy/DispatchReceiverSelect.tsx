import Select from '@arco-design/web-react/es/Select'
import '@arco-design/web-react/es/Select/style/index.css'
import '@arco-design/web-react/es/Trigger/style/index.css'
import '@arco-design/web-react/es/InputTag/style/index.css'
import { deviceName } from './dispatchData'

export function DispatchReceiverSelect({labelId, value}:{labelId:string; value:string}) {
  return <div className="fg-dispatch-select">
    <Select value={value} disabled aria-labelledby={labelId}
      renderFormat={()=><span className="fg-dispatch-receiver-card">
        <span><b>{deviceName(value)}</b><small>同型号 · 空闲</small></span>
        <span className="fg-dispatch-receiver-recommended">系统推荐</span>
      </span>}>
      <Select.Option value={value}>{deviceName(value)}</Select.Option>
    </Select>
  </div>
}
