import { supabase } from './supabaseClient'
import type { Depreciation, DepreciationInsert } from '../types/types'

export async function getDepreciations(propertyId: string): Promise<Depreciation[]> {
  const { data, error } = await supabase
    .from('depreciations')
    .select('*')
    .eq('property_id', propertyId)
    .order('category', { ascending: true })
  if (error) throw error
  return data
}

export async function createDepreciation(dep: DepreciationInsert): Promise<Depreciation> {
  const { data, error } = await supabase
    .from('depreciations')
    .insert(dep)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateDepreciation(
  id: string,
  updates: Partial<DepreciationInsert>,
): Promise<Depreciation> {
  const { data, error } = await supabase
    .from('depreciations')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteDepreciation(id: string): Promise<void> {
  const { error } = await supabase.from('depreciations').delete().eq('id', id)
  if (error) throw error
}
