import { useLegacyArtworkUnit } from '../useLegacyArtworkUnit'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import type { ProjectImage } from '../../../data/project-details/types'
import './flow-config-motion.css'

const assets = import.meta.env.BASE_URL + 'project-details/flexgalaxy-ai/flow-config/'
const layers = [
  ['desktop', 0, 250, 1115, 830, 0],
  ['config', 0, 439, 1074, 641, 480],
  ['menu', 0, 508, 366, 557, 960],
  ['row1', 258, 598, 553, 154, 1440],
  ['row2', 255, 654, 553, 154, 1920],
  ['phone', 724.309, 486.754, 437.54, 558.179, 960],
] as const
const bounds = (x: number, y: number, w: number, h: number) => ({
  left: x / 19.2 + '%', top: y / 10.8 + '%', width: w / 19.2 + '%', height: h / 10.8 + '%',
})
const steps = ['绑定载物箱', '前往拣货点', '拣货界面', '执行结果', '卸箱界面', '操作员录入'] as const
const settings = [
  ['目标引导','前往拣货点时显示目标方向指引。',true],
  ['移动中显示商品详情','设备移动途中显示下一个商品信息',false],
  ['行进中拣货按钮','在途阶段展示拣货入口。',false],
  ['提前拣货前往拣货点','配置到达拣货点前的提前拣货行为。',false],
] as const

// Match the local simulator’s 拣货界面 groups and default controls.
const pickingGroups = [
  ["拣选方式", [
    ["高效模式","配置现场连续拣选的高效作业模式。",{"kind":"switch","on":false}],
    ["快速拣货","配置现场快速完成拣货的交互方式。",{"kind":"switch","on":false}],
    ["多格口同时拣货","同一商品需要分配到多个格口时，支持同时拣选。",{"kind":"switch","on":true}],
  ]],
  ["订单与商品展示", [
    ["始终显示订单编号","拣货时持续显示对应订单编号。",{"kind":"switch","on":true}],
    ["拣货时区分订单行","按订单行展示和确认拣货任务。",{"kind":"switch","on":false}],
    ["显示商品数量","显示应拣数量与已拣数量。",{"kind":"switch","on":true}],
  ]],
  ["货品校验", [
    ["扫码校验货品","扫码后校验当前商品，防止误拣。",{"kind":"switch","on":true}],
    ["拣货作业禁止手输商品码","商品码录入只接受扫码方式。",{"kind":"switch","on":false}],
    ["拣货作业允许使用万能商品码","按现场作业规则允许使用万能商品码。",{"kind":"switch","on":true}],
  ]],
  ["作业确认", [
    ["拣货二次确认","确认商品和数量后再提交当前拣选结果。",{"kind":"switch","on":true}],
    ["作业确认按钮","决定当前拣货作业如何触发确认。",{"kind":"radio","options":["自动触发","倒计时触发","手动触发"],"selected":"手动触发"}],
    ["确认倒计时","倒计时触发时生效，范围 1–10 秒。",{"kind":"number","value":3,"unit":"秒","disabled":true}],
  ]],
] as const

export function FlexGalaxyFlowConfigMotion({ block, run = 0 }: { block: ProjectImage; run?: number }) {
  const stage = useRef<HTMLDivElement>(null)
  const travelLineId = useId()
  const [productDetails, setProductDetails] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)
  useLegacyArtworkUnit(stage, '--fg26-unit', run)
  useEffect(() => {
    setProductDetails(false)
    const node = stage.current
    if (!node || !('IntersectionObserver' in window)) { setPlaying(true); return }
    let alive = true
    let started = false
    let inView = false
    let loaded = false
    const ready = Promise.allSettled(Array.from(node.querySelectorAll('img')).map(img => img.decode()))
    function start() {
      if (alive && inView && loaded && !started) {
        started = true
        setPlaying(true)
      }
    }
    void ready.then(() => { loaded = true; start() })
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      setVisible(inView)
      start()
    }, { threshold: .32 })
    io.observe(node)
    return () => { alive = false; io.disconnect() }
  }, [run])
  const original = block.src.startsWith(import.meta.env.BASE_URL) ? block.src : import.meta.env.BASE_URL + block.src.replace(/^\//, '')
  return (
    <div key={run} ref={stage} className="fg26-motion" data-playing={playing || run > 0} data-visible={visible} data-product-details={productDetails} role="group" aria-label={block.alt}>
      <img aria-hidden="true" className="fg26-base" src={assets + 'base-native-divider-2x.webp'} alt="" />
      <span aria-hidden="true" className="fg26-demo-cue" onAnimationEnd={() => setProductDetails(true)} />
      <div className="fg26-layer-stack">
      {layers.map(([name,x,y,w,h,delay]) => (
        <div key={name} aria-hidden={name !== 'menu' ? true : undefined} className="fg26-layer" data-layer={name} style={{
          ...bounds(x,y,w,h), '--fg26-enter-delay': delay + 'ms',
        } as CSSProperties}>
          {name === 'menu' ? (
            <div className="fg26-menu-art">
              <img src={assets + 'menu.webp'} alt="" />
              <div className="fg26-nav-change">
                <i className="fg26-nav-active" />
                {steps.map((label, index) => {
                  const changed = index === 0 ? 2 : index === 1 && productDetails ? 1 : 0
                  const variant = index === 0 ? ' fg26-nav-row--binding' : index === 1 ? ' fg26-nav-row--travel' : ''
                  return <span key={label} className={`fg26-nav-row${variant}`}><b>{index + 1}</b><span>{label}</span><small className="fg26-nav-badge" data-status={changed ? 'changed' : 'unchanged'}>{changed ? `${changed} 项变更` : '未变更'}</small></span>
                })}
              </div>
            </div>
          ) : <img src={assets + name + '.webp'} alt="" />}
        </div>
      ))}
      <div className="fg26-form-window">
        <div className="fg26-form-roll">
          <div className="fg26-native-before" aria-hidden="true">
            <img src={assets + 'config.webp'} alt="" />
          </div>
          <section className="fg26-settings fg26-settings--travel">
            <header>前往拣货点 <small>{settings.length} 项</small><small className="fg26-header-changes">{productDetails ? 1 : 0} 项未保存</small></header>
            {settings.map(([name,detail,on], index) => (
              <div key={name} className="fg26-field">
                <span><b className="fg26-setting-label">{name}{index === 1 && productDetails && <em className="fg26-modified">已修改</em>}</b><small>{detail}</small></span>
                <i data-on={index === 1 ? productDetails : on} />
              </div>
            ))}
          </section>
          <section className="fg26-settings fg26-settings--picking">
            <header>拣货界面 <small>{pickingGroups.reduce((count, [, fields]) => count + fields.length, 0)} 项</small><small className="fg26-header-changes">0 项未保存</small></header>
            {pickingGroups.map(([group, fields]) => (
              <div key={group} className="fg26-picking-group">
                <h4>{group}</h4>
                {fields.map(([name, detail, control]) => (
                  <div key={name} className="fg26-field">
                    <span>{name}<small>{detail}</small></span>
                    {control.kind === 'switch' ? <i data-on={control.on} /> :
                      control.kind === 'radio' ? (
                        <div className="fg26-picking-radios">
                          {control.options.map(option => <b key={option} data-selected={option === control.selected}>{option}</b>)}
                        </div>
                      ) : <div className="fg26-picking-number" data-disabled={control.disabled}>{control.value} {control.unit}</div>}
                  </div>
                ))}
              </div>
            ))}
          </section>
        </div>
      </div>
      <div className="fg26-travel-float" aria-hidden="true" style={bounds(304,588.5,468.125,49.815)}>
        <div className="fg26-travel-float-face">
          <div className="fg26-travel-float-copy">
            <b className="fg26-setting-label">{settings[1][0]}{productDetails && <em className="fg26-modified">已修改</em>}</b>
            <small>{settings[1][1]}</small>
          </div>
          <i className="fg26-travel-float-switch" data-on={productDetails} />
        </div>
      </div>
      </div>
      <svg aria-hidden="true" className="fg26-callouts" viewBox="0 0 1920 1080">
        <defs>
          <marker id="fg26-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#165dff" /></marker>
          <radialGradient id="fg26-anchor-dot" cx="35%" cy="24%" r="76%">
            <stop stopColor="#e3edff" /><stop offset=".48" stopColor="#8bb8ff" /><stop offset="1" stopColor="#165dff" />
          </radialGradient>
        </defs>
        {([
          [77, 611, 'C112 541 233 470 282 509'],
          [427, 644, 'C403 585 317 561 261 602'],
          [761, 642.5, 'C815 553 863 504 929 549'],
          [761, 702, 'C827 626 896 751 925 935'],
        ] as const).map(([x, y, curve]) =>
          <g key={curve}>
            <path d={`M${x} ${y}${curve}`} fill="none" stroke="#165dff" strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#fg26-tip)" />
            <circle cx={x} cy={y} r="6" fill="url(#fg26-anchor-dot)" stroke="#165dff" strokeWidth=".65" />
          </g>
        )}
      </svg>
      <svg aria-hidden="true" className="fg26-travel-callouts" viewBox="0 0 1920 1080">
        <defs>
          <filter id="fg26-travel-dot-shadow" x="-65%" y="-50%" width="230%" height="250%">
            <feDropShadow dx="0" dy="4" stdDeviation="2" floodOpacity=".25" />
          </filter>
          <radialGradient id="fg26-travel-dot" cx="0%" cy="47%" r="100%">
            <stop stopColor="#bedaff" />
            <stop offset="1" stopColor="#165dff" />
          </radialGradient>
          <clipPath id={travelLineId + '-anchor'}>
            <rect className="fg26-line-reveal fg26-line-reveal--anchor" x="65" y="455" width="233" height="218" />
          </clipPath>
          <clipPath id={travelLineId + '-product'}>
            <rect className="fg26-line-reveal fg26-line-reveal--product" x="733" y="492" width="136" height="291" />
          </clipPath>
        </defs>
        <g clipPath={`url("#${travelLineId}-anchor")`}>
          <path d="M81 652C81 552 277.998 463.001 282.5 509.5" fill="none" stroke="#165dff" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#fg26-tip)" />
          <circle cx="81" cy="652" r="6" fill="url(#fg26-travel-dot)" filter="url(#fg26-travel-dot-shadow)" />
        </g>
        <g clipPath={`url("#${travelLineId}-product")`}>
          <path d="M752 581C741.5 468 844.5 669 849.49 764.28" fill="none" stroke="#165dff" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#fg26-tip)" />
          <circle cx="752" cy="581" r="6" fill="url(#fg26-travel-dot)" filter="url(#fg26-travel-dot-shadow)" />
        </g>
      </svg>
      <img aria-hidden="true" className="fg26-original" src={original} alt="" />
      <div className="fg26-scan" style={bounds(917.563,937.981,30.655,22.991)} aria-hidden="true">
        <img src={assets + 'scan-code.svg'} alt="" />
        <img className="fg26-red-sweep" src={assets + 'scan-radar.svg'} alt="" />
      </div>
      <div className="fg26-phone-content" aria-hidden="true">
        <div className="fg26-phone-in">
          <img className="fg26-picking-with-products" src={assets + 'picking-default-preview.png'} alt="" />
          <img className="fg26-picking-chrome fg26-picking-chrome--header" src={assets + 'picking-default-no-products.png'} alt="" />
          <img className="fg26-picking-chrome fg26-picking-chrome--footer" src={assets + 'picking-default-no-products.png'} alt="" />
          <div className="fg26-destination">
            <div className="fg26-default-orbit">
              <img className="fg26-default-ring" src={assets + 'picking-default-ring-original.png'} alt="" />
              <img className="fg26-default-arrow" src={assets + 'picking-default-arrow.svg'} alt="" />
            </div>
            <img className="fg26-destination-text" src={assets + 'picking-destination-text.png'} alt="" />
          </div>
        </div>
      </div>
    </div>
  )
}
