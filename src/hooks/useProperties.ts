import { useEffect, useState } from 'react'
import type { Property } from '../types/types'
import { getProperties } from '../services/propertiesService'

export function useProperties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getProperties()
      .then(setProperties)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return { properties, loading, error }
}
