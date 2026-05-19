import { useState } from 'react'
import { Plus, Trash2, Receipt } from 'lucide-react'
import { useProperties } from '../hooks/useProperties'
import { useReservations } from '../hooks/useReservations'
import { useExpenses } from '../hooks/useExpenses'
import Modal from '../components/Modal'
import MonthSelector from '../components/MonthSelector'
import VariableExpenseForm from '../components/VariableExpenseForm'
import FixedExpenseForm from '../components/FixedExpenseForm'
import { formatCurrency, formatDate } from '../utils/formatUtils'
import type { VariableExpenseInsert, FixedExpenseInsert } from '../types/types'

type Tab = 'variable' | 'fixed'

export default function ExpensesPage() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [tab, setTab] = useState<Tab>('variable')
  const [showModal, setShowModal] = useState(false)

  const { properties } = useProperties()
  const propertyId = properties[0]?.id ?? null

  const { reservations } = useReservations(propertyId)
  const { variableExpenses, fixedExpenses, loading, addVariable, removeVariable, addFixed, removeFixed } =
    useExpenses(propertyId, year, month)

  const totalVariable = variableExpenses.reduce((s, e) => s + e.amount, 0)
  const totalFixed = fixedExpenses.reduce((s, e) => s + e.amount, 0)

  async function handleAddVariable(data: VariableExpenseInsert) {
    await addVariable(data)
    setShowModal(false)
  }

  async function handleAddFixed(data: FixedExpenseInsert) {
    await addFixed(data)
    setShowModal(false)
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
          <h1 className="text-2xl font-bold text-gray-900">Charges</h1>
          <p className="text-sm text-gray-500">Total : {formatCurrency(totalVariable + totalFixed)}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <MonthSelector year={year} month={month} onChange={(y, m) => { setYear(y); setMonth(m) }} />
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 transition-colors"
          >
            <Plus size={16} />
            Ajouter
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {(['variable', 'fixed'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t
                ? 'border-brand-500 text-brand-500'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'variable' ? `Variables (${formatCurrency(totalVariable)})` : `Fixes (${formatCurrency(totalFixed)})`}
          </button>
        ))}
      </div>

      {tab === 'variable' && (
        <ExpenseTable
          rows={variableExpenses.map((e) => ({
            id: e.id,
            col1: reservations.find((r) => r.id === e.reservation_id)
              ? `${reservations.find((r) => r.id === e.reservation_id)?.guest_name ?? 'Voyageur'} (${formatDate(reservations.find((r) => r.id === e.reservation_id)!.checkin_date)})`
              : e.reservation_id.slice(0, 8) + '…',
            col2: e.label,
            amount: e.amount,
          }))}
          headers={['Réservation', 'Libellé', 'Montant']}
          onDelete={removeVariable}
          emptyLabel="Aucune charge variable ce mois-ci."
        />
      )}

      {tab === 'fixed' && (
        <ExpenseTable
          rows={fixedExpenses.map((e) => ({
            id: e.id,
            col1: `${e.year} / ${String(e.month).padStart(2, '0')}`,
            col2: e.label,
            amount: e.amount,
          }))}
          headers={['Période', 'Libellé', 'Montant']}
          onDelete={removeFixed}
          emptyLabel="Aucune charge fixe ce mois-ci."
        />
      )}

      {showModal && propertyId && (
        <Modal
          title={tab === 'variable' ? 'Charge variable' : 'Charge fixe'}
          onClose={() => setShowModal(false)}
        >
          {tab === 'variable' ? (
            <VariableExpenseForm
              reservations={reservations}
              onSubmit={handleAddVariable}
              onCancel={() => setShowModal(false)}
            />
          ) : (
            <FixedExpenseForm
              propertyId={propertyId}
              defaultYear={year}
              defaultMonth={month}
              onSubmit={handleAddFixed}
              onCancel={() => setShowModal(false)}
            />
          )}
        </Modal>
      )}
    </div>
  )
}

interface TableRow { id: string; col1: string; col2: string; amount: number }
interface ExpenseTableProps {
  rows: TableRow[]
  headers: [string, string, string]
  onDelete: (id: string) => Promise<void>
  emptyLabel: string
}

function ExpenseTable({ rows, headers, onDelete, emptyLabel }: ExpenseTableProps) {
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette charge ?')) return
    setDeleting(id)
    try { await onDelete(id) } finally { setDeleting(null) }
  }

  if (rows.length === 0) return (
    <div className="text-center py-16">
      <Receipt size={36} className="mx-auto text-gray-300 mb-2" />
      <p className="text-gray-500 text-sm">{emptyLabel}</p>
    </div>
  )

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {headers.map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-600">{row.col1}</td>
                <td className="px-4 py-3 text-gray-900 font-medium">{row.col2}</td>
                <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(row.amount, 2)}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(row.id)}
                    disabled={deleting === row.id}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded disabled:opacity-40"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
