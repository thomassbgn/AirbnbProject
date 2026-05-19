import { useEffect, useState, useCallback } from 'react'
import type { VariableExpense, VariableExpenseInsert, FixedExpense, FixedExpenseInsert } from '../types/types'
import {
  getVariableExpensesByReservationIds,
  createVariableExpense,
  updateVariableExpense,
  deleteVariableExpense,
  getFixedExpensesByMonth,
  createFixedExpense,
  updateFixedExpense,
  deleteFixedExpense,
} from '../services/expensesService'
import { getAllReservations } from '../services/reservationsService'

export function useExpenses(propertyId: string | null, year: number, month: number) {
  const [variableExpenses, setVariableExpenses] = useState<VariableExpense[]>([])
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!propertyId) return
    setLoading(true)
    setError(null)
    try {
      const reservations = await getAllReservations(propertyId)
      const ids = reservations.map((r) => r.id)
      const [variable, fixed] = await Promise.all([
        getVariableExpensesByReservationIds(ids),
        getFixedExpensesByMonth(propertyId, year, month),
      ])
      setVariableExpenses(variable)
      setFixedExpenses(fixed)
    } catch (e: unknown) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [propertyId, year, month])

  useEffect(() => { load() }, [load])

  // Variable expenses CRUD
  async function addVariable(exp: VariableExpenseInsert) {
    const created = await createVariableExpense(exp)
    setVariableExpenses((prev) => [created, ...prev])
  }
  async function editVariable(id: string, updates: Partial<VariableExpenseInsert>) {
    const updated = await updateVariableExpense(id, updates)
    setVariableExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)))
  }
  async function removeVariable(id: string) {
    await deleteVariableExpense(id)
    setVariableExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  // Fixed expenses CRUD
  async function addFixed(exp: FixedExpenseInsert) {
    const created = await createFixedExpense(exp)
    setFixedExpenses((prev) => [...prev, created])
  }
  async function editFixed(id: string, updates: Partial<FixedExpenseInsert>) {
    const updated = await updateFixedExpense(id, updates)
    setFixedExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)))
  }
  async function removeFixed(id: string) {
    await deleteFixedExpense(id)
    setFixedExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  return {
    variableExpenses,
    fixedExpenses,
    loading,
    error,
    addVariable,
    editVariable,
    removeVariable,
    addFixed,
    editFixed,
    removeFixed,
    refresh: load,
  }
}
