import { useState } from 'react'
import { Plus, Trash2, TrendingDown } from 'lucide-react'
import { useProperties } from '../hooks/useProperties'
import { useDepreciations } from '../hooks/useDepreciations'
import Modal from '../components/Modal'
import DepreciationForm from '../components/DepreciationForm'
import KPICard from '../components/KPICard'
import { formatCurrency } from '../utils/formatUtils'
import type { DepreciationInsert } from '../types/types'

export default function DepreciationsPage() {
  const { properties } = useProperties()
  const propertyId = properties[0]?.id ?? null

  const { depreciations, loading, add, remove, totalAnnual, totalMonthly } = useDepreciations(propertyId)
  const [showModal, setShowModal] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleAdd(data: DepreciationInsert) {
    await add(data)
    setShowModal(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette ligne d\'amortissement ?')) return
    setDeleting(id)
    try { await remove(id) } finally { setDeleting(null) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-500 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Amortissements</h1>
          <p className="text-sm text-gray-500">Plan d'amortissement LMNP</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 transition-colors"
        >
          <Plus size={16} />
          Ajouter une ligne
        </button>
      </div>

      {/* Totaux */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <KPICard
          label="Amortissement annuel total"
          value={formatCurrency(totalAnnual, 2)}
          sub="Somme de toutes les lignes"
          icon={TrendingDown}
          accent="green"
        />
        <KPICard
          label="Amortissement mensuel total"
          value={formatCurrency(totalMonthly, 2)}
          sub="÷ 12"
          icon={TrendingDown}
        />
      </div>

      {depreciations.length === 0 ? (
        <div className="text-center py-20">
          <TrendingDown size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Aucune ligne d'amortissement. Ajoutez-en une.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Mobile */}
          <div className="sm:hidden divide-y divide-gray-100">
            {depreciations.map((d) => (
              <div key={d.id} className="p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{d.category}</span>
                  <button
                    onClick={() => handleDelete(d.id)}
                    disabled={deleting === d.id}
                    className="p-1.5 text-gray-400 hover:text-red-600 disabled:opacity-40"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-sm text-gray-500">Valeur : {formatCurrency(d.value, 2)} — {d.years} ans</p>
                <p className="text-sm font-semibold text-gray-900">
                  {formatCurrency(d.annual_amount, 2)} / an · {formatCurrency(d.monthly_amount, 2)} / mois
                </p>
              </div>
            ))}
          </div>

          {/* Desktop */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Catégorie', 'Valeur (€)', 'Durée', 'Annuel (€)', 'Mensuel (€)', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {depreciations.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{d.category}</td>
                    <td className="px-4 py-3 text-gray-600">{formatCurrency(d.value, 2)}</td>
                    <td className="px-4 py-3 text-gray-600">{d.years} ans</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(d.annual_amount, 2)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatCurrency(d.monthly_amount, 2)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(d.id)}
                        disabled={deleting === d.id}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded disabled:opacity-40"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t border-gray-200">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Total</td>
                  <td className="px-4 py-3 font-bold text-gray-900">{formatCurrency(totalAnnual, 2)}</td>
                  <td className="px-4 py-3 font-bold text-gray-900">{formatCurrency(totalMonthly, 2)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {showModal && propertyId && (
        <Modal title="Nouvelle ligne d'amortissement" onClose={() => setShowModal(false)}>
          <DepreciationForm
            propertyId={propertyId}
            onSubmit={handleAdd}
            onCancel={() => setShowModal(false)}
          />
        </Modal>
      )}
    </div>
  )
}
