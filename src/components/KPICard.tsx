import type { LucideIcon } from 'lucide-react'

interface KPICardProps {
  label: string
  value: string
  sub?: string
  icon?: LucideIcon
  accent?: 'default' | 'green' | 'orange' | 'red'
}

const accentStyles = {
  default: 'border-gray-200',
  green: 'border-emerald-400 bg-emerald-50',
  orange: 'border-amber-400 bg-amber-50',
  red: 'border-red-400 bg-red-50',
}

export default function KPICard({ label, value, sub, icon: Icon, accent = 'default' }: KPICardProps) {
  return (
    <div className={`bg-white rounded-2xl border-2 p-5 shadow-sm flex flex-col gap-2 ${accentStyles[accent]}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</span>
        {Icon && <Icon size={18} className="text-gray-400" />}
      </div>
      <p className="text-2xl font-bold text-gray-900 leading-tight">{value}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  )
}
