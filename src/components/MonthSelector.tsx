import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MONTH_NAMES } from '../utils/formatUtils'

interface MonthSelectorProps {
  year: number
  month: number
  onChange: (year: number, month: number) => void
}

export default function MonthSelector({ year, month, onChange }: MonthSelectorProps) {
  function prev() {
    if (month === 1) onChange(year - 1, 12)
    else onChange(year, month - 1)
  }
  function next() {
    if (month === 12) onChange(year + 1, 1)
    else onChange(year, month + 1)
  }

  return (
    <div className="flex items-center gap-3">
      <button onClick={prev} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
        <ChevronLeft size={18} />
      </button>
      <span className="font-semibold text-gray-800 min-w-[140px] text-center">
        {MONTH_NAMES[month - 1]} {year}
      </span>
      <button onClick={next} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
