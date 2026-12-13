export function Arrow({ direction = 'diagonal' }: { direction?: 'diagonal' | 'right' | 'left' | 'down' }) {
  const paths = {
    diagonal: 'M5 15 15 5M7 5h8v8',
    right: 'M3 10h14m-6-6 6 6-6 6',
    left: 'M17 10H3m6-6-6 6 6 6',
    down: 'M10 3v14m-6-6 6 6 6-6',
  }
  return <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true"><path d={paths[direction]} /></svg>
}

export function Globe() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <ellipse cx="12" cy="12" rx="4.5" ry="10" />
      <path d="M2.6 8h18.8M2.6 16h18.8" />
    </svg>
  )
}

export function Spark() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M8 1.5 10 6l4.5 2-4.5 2-2 4.5L6 10 1.5 8 6 6Z" /></svg>
}
