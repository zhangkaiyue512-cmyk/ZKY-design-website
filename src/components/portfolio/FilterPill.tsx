interface FilterPillProps {
  children: string
  selected: boolean
  onClick: () => void
}

export function FilterPill({ children, selected, onClick }: FilterPillProps) {
  return (
    <button className="portfolio-filter" type="button" aria-pressed={selected} data-label={children} onClick={onClick}>
      <span>{children}</span>
    </button>
  )
}
