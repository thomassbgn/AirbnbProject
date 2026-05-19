import { useEffect, useState, useCallback } from 'react'
import { getReservationsByMonth, getReservationsByYear } from '../services/reservationsService'
import { getVariableExpensesByReservationIds, getFixedExpensesByMonth, getFixedExpensesByYear } from '../services/expensesService'
import { getDepreciations } from '../services/depreciationsService'
import { getPropertySettings } from '../services/propertiesService'
import { calcMonthlyKPIs, calcFiscalKPIs, calcROIKPIs } from '../services/kpiService'
import type { MonthlyKPIs, FiscalKPIs, ROIKPIs } from '../types/types'

export function useDashboardData(propertyId: string | null, year: number, month: number) {
  const [monthlyKPIs, setMonthlyKPIs] = useState<MonthlyKPIs | null>(null)
  const [fiscalKPIs, setFiscalKPIs] = useState<FiscalKPIs | null>(null)
  const [roiKPIs, setROIKPIs] = useState<ROIKPIs | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!propertyId) return
    setLoading(true)
    setError(null)
    try {
      const [settings, reservations, fixedExpenses, depreciations, yearReservations, yearFixed] =
        await Promise.all([
          getPropertySettings(propertyId),
          getReservationsByMonth(propertyId, year, month),
          getFixedExpensesByMonth(propertyId, year, month),
          getDepreciations(propertyId),
          getReservationsByYear(propertyId, year),
          getFixedExpensesByYear(propertyId, year),
        ])

      if (!settings) {
        setError('Aucun paramètre configuré pour cette propriété.')
        return
      }

      const reservationIds = reservations.map((r) => r.id)
      const yearReservationIds = yearReservations.map((r) => r.id)

      const [variableExpenses, yearVariableExpenses] = await Promise.all([
        getVariableExpensesByReservationIds(reservationIds),
        getVariableExpensesByReservationIds(yearReservationIds),
      ])

      const monthly = calcMonthlyKPIs({
        reservations,
        variableExpenses,
        fixedExpenses,
        depreciations,
        settings,
        year,
        month,
      })

      const fiscal = calcFiscalKPIs({
        yearReservations,
        yearFixedExpenses: yearFixed,
        yearVariableExpenses,
        depreciations,
      })

      const roi = calcROIKPIs({
        annualNetRevenue: fiscal.annualNetRevenue,
        annualFixedExpenses: fiscal.annualFixedExpenses,
        annualVariableExpenses: fiscal.annualVariableExpenses,
        totalInvestment: settings.total_investment,
      })

      setMonthlyKPIs(monthly)
      setFiscalKPIs(fiscal)
      setROIKPIs(roi)
    } catch (e: unknown) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [propertyId, year, month])

  useEffect(() => { load() }, [load])

  return { monthlyKPIs, fiscalKPIs, roiKPIs, loading, error, refresh: load }
}
