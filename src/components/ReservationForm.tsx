import { useState } from 'react'
import type { Reservation, ReservationInsert, ReservationSource, ReservationStatus } from '../types/types'

interface Props {
  propertyId: string
  initial?: Reservation
  onSubmit: (data: ReservationInsert) => Promise<void>
  onCancel: () => void
}

const defaultForm: Omit<ReservationInsert, 'property_id'> = {
  checkin_date: '',
  checkout_date: '',
  price_per_night: 0,
  gross_amount: 0,
  airbnb_fees: 0,
  cleaning_fees: 0,
  guest_name: '',
  source: 'Airbnb',
  status: 'confirmed',
}

export default function ReservationForm({ propertyId, initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<Omit<ReservationInsert, 'property_id'>>(() =>
    initial
      ? {
          checkin_date: initial.checkin_date,
          checkout_date: initial.checkout_date,
          price_per_night: initial.price_per_night,
          gross_amount: initial.gross_amount,
          airbnb_fees: initial.airbnb_fees,
          cleaning_fees: initial.cleaning_fees,
          guest_name: initial.guest_name ?? '',
          source: initial.source,
          status: initial.status,
        }
      : defaultForm,
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  function set(key: keyof typeof form, value: string | number) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next })
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!form.checkin_date) errs.checkin_date = 'Requis'
    if (!form.checkout_date) errs.checkout_date = 'Requis'
    if (form.checkin_date && form.checkout_date && form.checkout_date <= form.checkin_date)
      errs.checkout_date = 'Doit être après le check-in'
    if (form.price_per_night <= 0) errs.price_per_night = 'Doit être > 0'
    if (form.gross_amount <= 0) errs.gross_amount = 'Doit être > 0'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSubmit({ ...form, property_id: propertyId })
    } finally {
      setSaving(false)
    }
  }

  const field = (label: string, key: keyof typeof form, type = 'text', step?: string) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        step={step}
        value={String(form[key])}
        onChange={(e) => set(key, type === 'number' ? Number(e.target.value) : e.target.value)}
        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors[key] ? 'border-red-400' : 'border-gray-300'}`}
      />
      {errors[key] && <p className="text-xs text-red-500 mt-0.5">{errors[key]}</p>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        {field('Check-in', 'checkin_date', 'date')}
        {field('Check-out', 'checkout_date', 'date')}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {field('Prix / nuit (€)', 'price_per_night', 'number', '0.01')}
        {field('Montant brut (€)', 'gross_amount', 'number', '0.01')}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {field('Frais Airbnb (€)', 'airbnb_fees', 'number', '0.01')}
        {field('Frais ménage (€)', 'cleaning_fees', 'number', '0.01')}
      </div>
      {field('Nom du voyageur', 'guest_name')}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
          <select
            value={form.source}
            onChange={(e) => set('source', e.target.value as ReservationSource)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {(['Airbnb', 'Booking', 'Direct'] as ReservationSource[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value as ReservationStatus)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {(['pending', 'confirmed', 'cancelled', 'completed'] as ReservationStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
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
          {saving ? 'Enregistrement…' : initial ? 'Modifier' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}
