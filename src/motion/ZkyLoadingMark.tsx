import { useId, useLayoutEffect, useRef, type CSSProperties } from 'react'

const shapes = ["M922.829 45.1C930.805 40.06 941.276 38.2 949.78 33C954.124 22.67 956.635 11.15 959.288 0C963.071 7.16 964.753 22.9 968.528 33C976.856 38.41 987.829 39.9 995.646 45.08C986.456 47.88 976.822 50.95 968.335 56C964.393 66.62 962.259 77.87 959.681 89L950.165 56C941.745 50.79 932.036 47.95 922.829 45.1Z", "M902.223 136C907.931 157.8 900.683 190.36 890.606 208C877.752 230.5 857.545 251.5 857.545 251.5C857.545 251.5 929.578 201.031 943.804 146C948.273 128.71 945.813 109.7 935.384 96.23C926.428 84.15 914.267 76.49 901.905 70.8C884.605 63.45 866.559 59.42 848.338 56.71C824.711 53.77 800.924 53.78 777.196 54.65C637.806 65.53 499.839 105.35 368.752 159.88C503.89 120.67 645.69 76.81 788.076 80.85C804.908 81.98 821.756 83.86 838.295 87.72C850.95 91.11 863.513 95.7 875.122 102.73C886.781 110.07 897.779 120.65 902.223 136Z", "M507.689 382.08C484.522 353.56 461.982 323.34 438.22 295.9L409.788 378L406.415 382.12C390.287 384.27 373.413 382.4 357.034 383.03C355.368 383.16 354.297 381.53 353.535 380C375.949 314.1 399.058 247.28 422.318 181.82L424.829 180.36L475.047 180.83L476.286 184C468.326 208.11 458.726 232.1 451.612 256.25L536.983 180.69L601.43 180.37L602.786 182C569.659 215.06 532.489 244.97 498.047 277L578.204 379C578.405 380.71 576.706 382.39 575.484 382.87C553.003 382.67 529.852 384.25 507.689 382.08Z", "M325.23 383.03L129.378 383.12L127.553 382L127.034 379L150.302 350.81L281.23 232L154.487 231.39C153.566 230.63 152.612 229.48 152.964 228C163.652 212.02 174.641 194.82 187.129 181C256.096 179.44 325.565 180.61 394.699 180.41C395.72 181.1 396.666 182.53 396.423 184C389.259 197 388.422 200.5 380.471 212.5C340.798 250.43 287.189 292.14 249.065 330.53L346.991 330.62C348.339 331.33 349.377 333.22 349.017 335C342.396 349.92 337.324 366.08 330.252 380.57L325.23 383.03Z", "M172.9 259.38C133.21 288.75 87.93 319.83 57.958 366C49.3539 380.77 40.8167 400.12 48.3495 418C53.1119 429.46 62.3019 436.88 71.6258 442.32C84.8834 449.65 99.1873 453.3 113.475 456.7C259.552 478.58 407.135 441.01 549.538 407.64C549.664 407.49 554.51 407.21 552.049 408.26C408.6 459.98 257.099 496.99 105.942 491.25C88.4657 489.63 71.0566 487.14 54.0493 482.24C40.4819 477.58 26.7137 472.06 15.5485 461.3C3.73874 450.26 -2.83989 432.82 1.18596 415C9.34646 379.95 35.4433 355.77 58.2342 333.83C93.3285 302.43 132.792 278.99 172.9 259.38Z", "M703.961 107C700.651 135.812 699.587 194.351 716.451 229.559L717.771 229.59L728.652 225.5C771.907 196.15 812.551 160.98 855.479 131C856.116 130.49 857.061 129.13 857.505 131C824.127 175.122 789.929 218.463 757.354 263.423C793.527 275.867 845.238 275.863 872.611 273.5C842.781 278.944 791.898 289.642 750.657 301.731C763.013 334.648 785.002 363.71 799.795 393.29C768.417 374.66 738.613 352.73 707.729 333.5C704.69 332.49 701.677 332.12 698.521 332.54C693.148 333.35 688.244 335.76 683.456 338.57C633.171 377.83 585.17 424.6 536.684 465C574.83 409.155 615.405 355.679 653.268 299.597C653.889 298.511 654.467 297.478 654.998 296.5C656.606 293.538 658.282 289.78 660.013 285.365L661.176 282C661.762 277 661.779 271.99 661.101 267C651.023 236.7 633.455 209.05 621.52 180.58C641.32 191.655 660.544 204.732 680.369 215.961C689.991 176.919 698.879 133.842 703.961 107Z"] as const

const paths = [
  'M368 160C555 90 746 37 869 74C1005 101 923 204 857 252',
  'M552 407C450 439 241 503 93 477C-82 447 78 305 173 259',
]
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const step = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const smooth = (x: number) => x * x * (3 - 2 * x)
const ease = (x: number) => 1 - Math.pow(1 - x, 2.25)
const mix = (a: number, b: number, x: number) => a + (b - a) * x
export const ZKY_LOADING_EXIT_MS = 485

/** Reusable V4 SVG. Entry holds at the completed mark, and exit begins from the current pose. */
export function ZkyLoadingMark({ exiting = false, className }: { exiting?: boolean; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const svg = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const node = svg.current!
    let current = 0
    let exitSince: number | null = null
    let frame = 0
    const begin = performance.now()
    // Keep the pose on the SVG so restarting the effect for exit never jumps to a new pose.
    const last = Number(node.dataset.pose ?? 0)
    const paint = (now: number) => {
      current = exiting ? last : Math.min(1.37, last + (now - begin) / 1000)
      if (exiting && exitSince === null) exitSince = begin
      const exit = exiting ? (now - exitSince!) / 1000 : 0
      node.dataset.pose = String(current)
      const v = (key: string, value: number | string) => node.style.setProperty('--zky-' + key, String(value))
      const z = step(current, .045, .61), k = step(current, .12, .70), y = step(current, .32, .96)
      const star = step(current, 1.02, 1.37)
      const word = 1 - smooth(step(exit, .32, .485))
      const starTravel = smooth(step(exit, .23, .455))
      const starOpacity = 1 - smooth(step(exit, .26, .435))
      v('z', smooth(step(current, .045, .29)) * word)
      v('k', smooth(step(current, .12, .38)) * word)
      v('y', smooth(step(current, .32, .65)) * word)
      v('star', smooth(star) * starOpacity)
      v('zt', `translate(${-74*(1-ease(z))}px,${2*(1-z)}px)`)
      v('kt', `translate(${-55*(1-ease(k))}px,${-3*(1-k)}px)`)
      v('yt', `translate(${61*(1-ease(y))}px,${-49*(1-ease(y))}px) scale(${mix(.92,1,ease(y))})`)
      v('st', `translate(${40*starTravel}px,${-27*starTravel}px) scale(${mix(.74,1,ease(star))})`)
      const upper = smooth(step(current, .46, 1.10)), lower = smooth(step(current, .56, 1.20))
      const ring = (key: string, amount: number, wipe: number) => {
        const start = amount * wipe
        v(key, Math.max(0, amount - start) + ' 2')
        v(key + 'o', -start)
        v(key + 'a', clamp((amount - start) * 16))
      }
      ring('upper', upper, smooth(step(exit, 0, .40)))
      ring('lower', lower, smooth(step(exit, .06, .45)))
      if (exiting ? exit < .485 : current < 1.37) frame = requestAnimationFrame(paint)
    }
    paint(begin)
    return () => cancelAnimationFrame(frame)
  }, [exiting])

  const piece = (index: number, key: string, transform: string) => {
    const style: CSSProperties = {
      opacity: `var(--zky-${key}, 0)`, transform: `var(--zky-${transform}, none)`,
      transformBox: 'fill-box', transformOrigin: 'center',
    }
    return <path d={shapes[index]} style={style} />
  }
  return (
    <svg ref={svg} className={className} viewBox="0 0 996 492" fill="currentColor" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id + 'u'}><path d={shapes[1]} /></clipPath>
        <clipPath id={id + 'l'}><path d={shapes[4]} /></clipPath>
      </defs>
      {piece(3, 'z', 'zt')}{piece(2, 'k', 'kt')}
      {paths.map((d, index) => {
        const key = index === 0 ? 'upper' : 'lower'
        return <path key={key} d={d} pathLength={1} fill="none" stroke="currentColor" strokeWidth={100}
          strokeLinejoin="round" strokeLinecap="round" clipPath={`url(#${id + (index === 0 ? 'u' : 'l')})`}
          style={{ strokeDasharray: `var(--zky-${key}, 0 2)`, strokeDashoffset: `var(--zky-${key}o, 0)`, opacity: `var(--zky-${key}a, 0)` }} />
      })}
      {piece(5, 'y', 'yt')}{piece(0, 'star', 'st')}
    </svg>
  )
}
