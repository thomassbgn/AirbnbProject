import { useEffect, useState, useCallback } from 'react'
import type { Reservation, ReservationInsert } from '../types/types'
import {
  getAllReservations,
  createReservation,
  updateReservation,
  deleteReservation,
} from '../services/reservationsService'

export function useReservations(propertyId: string | null) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!propertyId) return
    setLoading(true)
    setError(null)
    try {
      const data = await getAllReservations(propertyId)
      setReservations(data)
    } catch (e: unknown) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [propertyId])

  useEffect(() => { load() }, [load])

  async function add(res: ReservationInsert) {
    const created = await createReservation(res)
    setReservations((prev) => [created, ...prev])
    return created
  }

  async function edit(id: string, updates: Partial<ReservationInsert>) {
    const updated = await updateReservation(id, updates)
    setReservations((prev) => prev.map((r) => (r.id === id ? updated : r)))
    return updated
  }

  async function remove(id: string) {
    await deleteReservation(id)
    setReservations((prev) => prev.filter((r) => r.id !== id))
  }

  return { reservations, loading, error, add, edit, remove, refresh: load }
}
