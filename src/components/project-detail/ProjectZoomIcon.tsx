const corners = ['top-left', 'bottom-left', 'top-right', 'bottom-right'] as const

// Original Figma vectors: 2037:4353 (expand) and 2037:4342 (shrink).
const paths = {
  expand: [
    'M5.25 0.75H0.75V5.25M0.75 0.75L6 6',
    'M5.25 17.25H0.75V12.75M0.75 17.25L6 12',
    'M17.25 5.25V0.75H12.75M17.25 0.75L12 6',
    'M17.25 12.75V17.25H12.75M17.25 17.25L12 12',
  ],
  shrink: [
    'M1.5 6L6 6L6 1.5M6 6L0.75 0.75',
    'M1.5 12L6 12L6 16.5M6 12L0.75 17.25',
    'M12 1.5V6H16.5M12 6L17.25 0.75',
    'M12 16.5L12 12H16.5M12 12L17.25 17.25',
  ],
}

export function ProjectZoomIcon({ mode }: { mode: 'expand' | 'shrink' }) {
  return (
    <svg
      className="project-zoom-icon"
      data-mode={mode}
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="3 3 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="translate(3 3)">
        {corners.map((corner, index) => (
          <path
            key={corner}
            className="project-zoom-icon__arrow"
            data-corner={corner}
            d={paths[mode][index]}
          />
        ))}
      </g>
    </svg>
  )
}
