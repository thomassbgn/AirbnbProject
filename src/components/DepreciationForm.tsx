import { useState } from 'react'
import type { DepreciationInsert } from '../types/types'

interface Props {
  propertyId: string
  onSubmit: (data: DepreciationInsert) => Promise<void>
  onCancel: () => void
}

export default function DepreciationForm({ propertyId, onSubmit, onCancel }: Props) {
  const [category, setCategory] = useState('')
  const [value, setValue] = useState(0)
  const [years, setYears] = useState(20)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const annual = years > 0 ? value / years : 0

  function validate() {
    const errs: Record<string, string> = {}
    if (!category.trim()) errs.category = 'Requis'
    if (value <= 0) errs.value = 'Doit être > 0'
    if (years <= 0) errs.years = 'Doit être > 0'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSubmit({ property_id: propertyId, category, value, years })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Ex : Bien immobilier, Mobilier, Travaux…"
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.category ? 'border-red-400' : 'border-gray-300'}`}
        />
        {errors.category && <p className="text-xs text-red-500 mt-0.5">{errors.category}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Valeur (€)</label>
          <input
            type="number"
            step="0.01"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.value ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.value && <p className="text-xs text-red-500 mt-0.5">{errors.value}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Durée (années)</label>
          <input
            type="number"
            min={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.years ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.years && <p className="text-xs text-red-500 mt-0.5">{errors.years}</p>}
        </div>
      </div>
      {annual > 0 && (
        <p className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
          → Amortissement annuel : <strong>{annual.toFixed(2)} €</strong> / mois : <strong>{(annual / 12).toFixed(2)} €</strong>
        </p>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">
          Annuler
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 disabled:opacity-60 transition-colors"
        >
          {saving ? 'Enregistrement…' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}
