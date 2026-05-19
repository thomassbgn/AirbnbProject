import { supabase } from './supabaseClient'
import type { Reservation, ReservationInsert } from '../types/types'

export async function getReservationsByMonth(
  propertyId: string,
  year: number,
  month: number,
): Promise<Reservation[]> {
  const from = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const to = `${year}-${String(month).padStart(2, '0')}-${lastDay}`

  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('property_id', propertyId)
    .lte('checkin_date', to)
    .gte('checkout_date', from)
    .order('checkin_date', { ascending: true })
  if (error) throw error
  return data
}

export async function getReservationsByYear(
  propertyId: string,
  year: number,
): Promise<Reservation[]> {
  const from = `${year}-01-01`
  const to = `${year}-12-31`
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('property_id', propertyId)
    .gte('checkin_date', from)
    .lte('checkin_date', to)
    .order('checkin_date', { ascending: true })
  if (error) throw error
  return data
}

export async function getAllReservations(propertyId: string): Promise<Reservation[]> {
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('property_id', propertyId)
    .order('checkin_date', { ascending: false })
  if (error) throw error
  return data
}

export async function createReservation(reservation: ReservationInsert): Promise<Reservation> {
  const { data, error } = await supabase
    .from('reservations')
    .insert(reservation)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateReservation(
  id: string,
  updates: Partial<ReservationInsert>,
): Promise<Reservation> {
  const { data, error } = await supabase
    .from('reservations')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteReservation(id: string): Promise<void> {
  const { error } = await supabase.from('reservations').delete().eq('id', id)
  if (error) throw error
}
