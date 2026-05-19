import { supabase } from './supabaseClient'
import type { VariableExpense, VariableExpenseInsert, FixedExpense, FixedExpenseInsert } from '../types/types'

// ── Variable expenses ────────────────────────────────────────────────────────

export async function getVariableExpensesByReservationIds(
  reservationIds: string[],
): Promise<VariableExpense[]> {
  if (reservationIds.length === 0) return []
  const { data, error } = await supabase
    .from('variable_expenses')
    .select('*')
    .in('reservation_id', reservationIds)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createVariableExpense(expense: VariableExpenseInsert): Promise<VariableExpense> {
  const { data, error } = await supabase
    .from('variable_expenses')
    .insert(expense)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateVariableExpense(
  id: string,
  updates: Partial<VariableExpenseInsert>,
): Promise<VariableExpense> {
  const { data, error } = await supabase
    .from('variable_expenses')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteVariableExpense(id: string): Promise<void> {
  const { error } = await supabase.from('variable_expenses').delete().eq('id', id)
  if (error) throw error
}

// ── Fixed expenses ───────────────────────────────────────────────────────────

export async function getFixedExpensesByMonth(
  propertyId: string,
  year: number,
  month: number,
): Promise<FixedExpense[]> {
  const { data, error } = await supabase
    .from('fixed_expenses')
    .select('*')
    .eq('property_id', propertyId)
    .eq('year', year)
    .eq('month', month)
    .order('label', { ascending: true })
  if (error) throw error
  return data
}

export async function getFixedExpensesByYear(
  propertyId: string,
  year: number,
): Promise<FixedExpense[]> {
  const { data, error } = await supabase
    .from('fixed_expenses')
    .select('*')
    .eq('property_id', propertyId)
    .eq('year', year)
    .order('month', { ascending: true })
  if (error) throw error
  return data
}

export async function createFixedExpense(expense: FixedExpenseInsert): Promise<FixedExpense> {
  const { data, error } = await supabase
    .from('fixed_expenses')
    .insert(expense)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateFixedExpense(
  id: string,
  updates: Partial<FixedExpenseInsert>,
): Promise<FixedExpense> {
  const { data, error } = await supabase
    .from('fixed_expenses')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteFixedExpense(id: string): Promise<void> {
  const { error } = await supabase.from('fixed_expenses').delete().eq('id', id)
  if (error) throw error
}
