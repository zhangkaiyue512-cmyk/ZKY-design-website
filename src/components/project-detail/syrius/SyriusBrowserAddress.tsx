const placements = {
  cover: { x: 901, y: 205.5, w: 65, h: 13, fill: '#f2f4f5', font: 8.7 },
  professional: { x: 197, y: 328, w: 78, h: 14, fill: '#f2f3f5', font: 9.5 },
  general: { x: 903, y: 328, w: 78, h: 14, fill: '#f2f3f5', font: 9.5 },
  workflow: { x: 197, y: 328, w: 78, h: 14, fill: '#f2f3f5', font: 9.5 },
} as const

/** Replace only the sample address inside the flattened Chrome artwork. */
export function SyriusBrowserAddress({ board }: { board: keyof typeof placements }) {
  const { x, y, w, h, fill, font } = placements[board]
  return (
    <svg data-syrius-browser-address={board} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Chrome 地址栏：syrius.ai"
      style={{ position: 'absolute', zIndex: 1, pointerEvents: 'none', left: `${x / 19.2}%`, top: `${y / 10.8}%`, width: `${w / 19.2}%`, height: `${h / 10.8}%` }}>
      <rect width={w} height={h} rx=".6" fill={fill}/>
      <path d="M3 5h4m0 0h4M7 3.8v2.4M3 9h2m0 0h6M5 7.8v2.4"
        transform={board === 'cover' ? 'translate(0 -.5)' : 'translate(0 0)'} fill="none" stroke="#5f6368"
        strokeWidth=".95" strokeLinecap="round"/>
      <text x={board === 'cover' ? 15 : 16} y={h / 2} dominantBaseline="central" fontFamily="Arial, sans-serif"
        fontSize={font} fontWeight="400" fill="#5f6368">syrius.ai</text>
    </svg>
  )
}
