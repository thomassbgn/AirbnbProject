import { useState } from 'react'
import { Plus, Pencil, Trash2, CalendarDays } from 'lucide-react'
import { useProperties } from '../hooks/useProperties'
import { useReservations } from '../hooks/useReservations'
import Modal from '../components/Modal'
import ReservationForm from '../components/ReservationForm'
import { formatCurrency, formatDate } from '../utils/formatUtils'
import type { Reservation, ReservationInsert } from '../types/types'

const STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  cancelled: 'Annulée',
  completed: 'Terminée',
}
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-gray-100 text-gray-600',
  completed: 'bg-emerald-100 text-emerald-800',
}

export default function ReservationsPage() {
  const { properties } = useProperties()
  const propertyId = properties[0]?.id ?? null

  const { reservations, loading, error, add, edit, remove } = useReservations(propertyId)

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Reservation | null>(null)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  const filtered = reservations.filter((r) => {
    const q = search.toLowerCase()
    return (
      !q ||
      r.guest_name?.toLowerCase().includes(q) ||
      r.checkin_date.includes(q) ||
      r.source.toLowerCase().includes(q)
    )
  })

  async function handleSubmit(data: ReservationInsert) {
    if (editing) {
      await edit(editing.id, data)
    } else {
      await add(data)
    }
    setShowModal(false)
    setEditing(null)
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette réservation ?')) return
    setDeleting(id)
    try {
      await remove(id)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-500 border-t-transparent" />
    </div>
  )

  if (error) return <p className="text-red-500 text-sm">{error}</p>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Réservations</h1>
          <p className="text-sm text-gray-500">{reservations.length} réservation(s) au total</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 transition-colors"
        >
          <Plus size={16} />
          Nouvelle réservation
        </button>
      </div>

      <input
        type="text"
        placeholder="Rechercher par voyageur, date, source…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full sm:max-w-xs border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <CalendarDays size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Aucune réservation trouvée.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-gray-100">
            {filtered.map((r) => (
              <div key={r.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{r.guest_name ?? '—'}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[r.status]}`}>
                    {STATUS_LABELS[r.status]}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {formatDate(r.checkin_date)} → {formatDate(r.checkout_date)} · {r.nights} nuits
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(r.net_revenue, 2)}</p>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditing(r); setShowModal(true) }} className="p-1.5 text-gray-400 hover:text-blue-600">
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      disabled={deleting === r.id}
                      className="p-1.5 text-gray-400 hover:text-red-600 disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Voyageur', 'Check-in', 'Check-out', 'Nuits', 'Prix/nuit', 'Brut', 'Net', 'Source', 'Statut', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{r.guest_name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(r.checkin_date)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(r.checkout_date)}</td>
                    <td className="px-4 py-3 text-gray-600">{r.nights}</td>
                    <td className="px-4 py-3 text-gray-600">{formatCurrency(r.price_per_night, 2)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatCurrency(r.gross_amount, 2)}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(r.net_revenue, 2)}</td>
                    <td className="px-4 py-3 text-gray-600">{r.source}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[r.status]}`}>
                        {STATUS_LABELS[r.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => { setEditing(r); setShowModal(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded">
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          disabled={deleting === r.id}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded disabled:opacity-40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && propertyId && (
        <Modal
          title={editing ? 'Modifier la réservation' : 'Nouvelle réservation'}
          onClose={() => { setShowModal(false); setEditing(null) }}
        >
          <ReservationForm
            propertyId={propertyId}
            initial={editing ?? undefined}
            onSubmit={handleSubmit}
            onCancel={() => { setShowModal(false); setEditing(null) }}
          />
        </Modal>
      )}
    </div>
  )
}
