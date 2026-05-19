import type { Property } from '../types/types'

interface PropertySelectorProps {
  properties: Property[]
  selectedId: string | null
  onChange: (id: string) => void
}

export default function PropertySelector({ properties, selectedId, onChange }: PropertySelectorProps) {
  if (properties.length <= 1) return null
  return (
    <select
      value={selectedId ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
    >
      {properties.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name} {p.city ? `— ${p.city}` : ''}
        </option>
      ))}
    </select>
  )
}
