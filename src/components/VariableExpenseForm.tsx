import { useState } from 'react'
import type { Reservation, VariableExpenseInsert } from '../types/types'
import { formatDate } from '../utils/formatUtils'

interface Props {
  reservations: Reservation[]
  onSubmit: (data: VariableExpenseInsert) => Promise<void>
  onCancel: () => void
}

export default function VariableExpenseForm({ reservations, onSubmit, onCancel }: Props) {
  const [reservationId, setReservationId] = useState(reservations[0]?.id ?? '')
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const errs: Record<string, string> = {}
    if (!reservationId) errs.reservationId = 'Requis'
    if (!label.trim()) errs.label = 'Requis'
    if (amount <= 0) errs.amount = 'Doit être > 0'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSubmit({ reservation_id: reservationId, label, amount })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Réservation</label>
        <select
          value={reservationId}
          onChange={(e) => setReservationId(e.target.value)}
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.reservationId ? 'border-red-400' : 'border-gray-300'}`}
        >
          {reservations.map((r) => (
            <option key={r.id} value={r.id}>
              {r.guest_name ?? 'Voyageur'} — {formatDate(r.checkin_date)} → {formatDate(r.checkout_date)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Libellé</label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ex : produits ménage, linge…"
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.label ? 'border-red-400' : 'border-gray-300'}`}
        />
        {errors.label && <p className="text-xs text-red-500 mt-0.5">{errors.label}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Montant (€)</label>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.amount ? 'border-red-400' : 'border-gray-300'}`}
        />
        {errors.amount && <p className="text-xs text-red-500 mt-0.5">{errors.amount}</p>}
      </div>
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
