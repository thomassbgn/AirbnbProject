import { useEffect, useState, useCallback } from 'react'
import type { Depreciation, DepreciationInsert } from '../types/types'
import {
  getDepreciations,
  createDepreciation,
  updateDepreciation,
  deleteDepreciation,
} from '../services/depreciationsService'

export function useDepreciations(propertyId: string | null) {
  const [depreciations, setDepreciations] = useState<Depreciation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!propertyId) return
    setLoading(true)
    setError(null)
    try {
      const data = await getDepreciations(propertyId)
      setDepreciations(data)
    } catch (e: unknown) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [propertyId])

  useEffect(() => { load() }, [load])

  async function add(dep: DepreciationInsert) {
    const created = await createDepreciation(dep)
    setDepreciations((prev) => [...prev, created])
  }

  async function edit(id: string, updates: Partial<DepreciationInsert>) {
    const updated = await updateDepreciation(id, updates)
    setDepreciations((prev) => prev.map((d) => (d.id === id ? updated : d)))
  }

  async function remove(id: string) {
    await deleteDepreciation(id)
    setDepreciations((prev) => prev.filter((d) => d.id !== id))
  }

  const totalAnnual = depreciations.reduce((s, d) => s + d.annual_amount, 0)
  const totalMonthly = depreciations.reduce((s, d) => s + d.monthly_amount, 0)

  return { depreciations, loading, error, add, edit, remove, refresh: load, totalAnnual, totalMonthly }
}
