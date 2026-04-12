interface YearTabsProps {
  selectedYear: number
  years: number[]
  onSelectYear: (year: number) => void
  onAddYear: () => void
}

export default function YearTabs({ selectedYear, years, onSelectYear, onAddYear }: YearTabsProps) {
  return (
    <div className="tabs flex gap-3 mb-5">
      <button
        className={`px-4 py-2 min-w-10 text-center${selectedYear === -1 ? ' active-tab' : ''}`}
        onClick={() => onSelectYear(-1)}
      >
        All years
      </button>
      {years.map(year => (
        <button
          key={year}
          className={`px-4 py-2 min-w-3${selectedYear === year ? ' active-tab' : ''}`}
          onClick={() => onSelectYear(year)}
        >
          <span className="lg:text-base lg:rotate-0 text-xs rotate-90 inline-block transform origin-center transition-all duration-200">
            {year}
          </span>
        </button>
      ))}
      <button className="px-4 py-2 min-w-3 break-all" onClick={onAddYear}>
        <strong>+</strong>
      </button>
    </div>
  )
}
