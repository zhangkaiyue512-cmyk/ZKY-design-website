type StepStatus = 'done' | 'active' | 'waiting'

/** One vector grid for both main and guide cards; shrinking it also scales its strokes. */
export function SyriusStepStatusIcon({ status, next = false, angle }: { status: StepStatus; next?: boolean; angle?: number }) {
  return <svg viewBox="0 0 13 13" fill="none" aria-hidden="true" data-step-icon={status} style={angle == null ? undefined : { transform: `rotate(${angle}deg)` }}>
    {status === 'done' ? <>
      <circle cx="6.5" cy="6.5" r="5.9" stroke="#00ab76" strokeWidth="1" />
      <path d="m4 6.5 1.67 1.67L9 4.83" stroke="#00ab76" strokeWidth="1.17" strokeLinecap="round" strokeLinejoin="round" />
    </> : <>
      <circle cx="6.5" cy="6.5" r="4.85" stroke={status === 'active' ? '#b8ccff' : '#d8e3ef'} strokeWidth="2" />
      <path d={status === 'active' ? 'M3.07 3.07a4.85 4.85 0 0 1 6.86 0' : 'M3.07 3.07a4.85 4.85 0 0 0 0 6.86'} stroke={status === 'active' || next ? '#165dff' : '#a8c4f4'} strokeWidth="2" />
      {next && <path d="M3.07 9.93a4.85 4.85 0 0 0 6.86 0" stroke="#77a9ff" strokeWidth="2" />}
    </>}
  </svg>
}
