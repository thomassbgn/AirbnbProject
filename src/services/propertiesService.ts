import { supabase } from './supabaseClient'
import type { Property, PropertySettings } from '../types/types'

export async function getProperties(): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function getPropertySettings(propertyId: string): Promise<PropertySettings | null> {
  const { data, error } = await supabase
    .from('property_settings')
    .select('*')
    .eq('property_id', propertyId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function upsertPropertySettings(
  settings: Omit<PropertySettings, 'id' | 'created_at' | 'updated_at'>,
): Promise<PropertySettings> {
  const { data, error } = await supabase
    .from('property_settings')
    .upsert(settings, { onConflict: 'property_id' })
    .select()
    .single()
  if (error) throw error
  return data
}
