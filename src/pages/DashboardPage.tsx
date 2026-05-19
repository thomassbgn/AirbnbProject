import { useState } from 'react'
import {
  TrendingUp, Euro, Calendar, Home, Percent, AlertTriangle,
  Zap, BarChart3, PiggyBank, ArrowUpRight,
} from 'lucide-react'
import { useProperties } from '../hooks/useProperties'
import { useDashboardData } from '../hooks/useDashboardData'
import KPICard from '../components/KPICard'
import MonthSelector from '../components/MonthSelector'
import PropertySelector from '../components/PropertySelector'
import { formatCurrency, formatPercent } from '../utils/formatUtils'
import type { HealthScore } from '../types/types'

const healthLabel: Record<HealthScore, string> = {
  green: '● Bonne santé',
  orange: '● Attention',
  red: '● Alerte',
}
export default function DashboardPage() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth() + 1)

  const { properties, loading: propLoading } = useProperties()
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null)

  const propertyId = selectedPropertyId ?? properties[0]?.id ?? null

  const { monthlyKPIs, fiscalKPIs, roiKPIs, loading, error } = useDashboardData(
    propertyId,
    year,
    month,
  )

  if (propLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-500 border-t-transparent" />
      </div>
    )
  }

  if (error) return <p className="text-red-500 text-sm">{error}</p>

  if (!propertyId || properties.length === 0) {
    return (
      <div className="text-center py-20">
        <Home size={40} className="mx-auto text-gray-300 mb-3" />
        <p className="text-gray-500">Aucune propriété trouvée. Créez-en une dans Supabase.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Vue d'ensemble de votre activité LMNP</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <PropertySelector
            properties={properties}
            selectedId={propertyId}
            onChange={setSelectedPropertyId}
          />
          <MonthSelector year={year} month={month} onChange={(y, m) => { setYear(y); setMonth(m) }} />
        </div>
      </div>

      {monthlyKPIs && (
        <>
          {/* Score Airbnb */}
          <div className={`rounded-2xl border-2 p-4 flex items-center gap-4 ${
            monthlyKPIs.healthScore === 'green' ? 'border-emerald-400 bg-emerald-50' :
            monthlyKPIs.healthScore === 'orange' ? 'border-amber-400 bg-amber-50' :
            'border-red-400 bg-red-50'
          }`}>
            <Zap size={24} className={
              monthlyKPIs.healthScore === 'green' ? 'text-emerald-600' :
              monthlyKPIs.healthScore === 'orange' ? 'text-amber-600' : 'text-red-600'
            } />
            <div>
              <p className="font-semibold text-gray-900">
                Score de santé : {healthLabel[monthlyKPIs.healthScore]}
              </p>
              <p className="text-sm text-gray-600">
                Occupancy {formatPercent(monthlyKPIs.occupancyRate)} — REVPAR {formatCurrency(monthlyKPIs.revpar, 2)}
              </p>
            </div>
          </div>

          {/* Prix conseillé */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Revenue Management
            </p>
            <p className="text-3xl font-bold text-gray-900">
              {formatCurrency(monthlyKPIs.suggestedPrice)} <span className="text-base font-normal text-gray-500">/ nuit conseillé</span>
            </p>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <ArrowUpRight size={14} />
              {monthlyKPIs.suggestedPriceReason}
            </p>
          </div>

          {/* KPI grid principale */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              label="CA brut du mois"
              value={formatCurrency(monthlyKPIs.grossRevenue)}
              sub={`Net : ${formatCurrency(monthlyKPIs.netRevenue)}`}
              icon={Euro}
            />
            <KPICard
              label="Cash-flow net"
              value={formatCurrency(monthlyKPIs.cashFlow)}
              sub={`Charges : ${formatCurrency(monthlyKPIs.totalFixedExpenses + monthlyKPIs.totalVariableExpenses)}`}
              icon={TrendingUp}
              accent={monthlyKPIs.cashFlow >= 0 ? 'green' : 'red'}
            />
            <KPICard
              label="Taux de remplissage"
              value={formatPercent(monthlyKPIs.occupancyRate)}
              sub={`${monthlyKPIs.bookedNights} / ${monthlyKPIs.totalNights} nuits`}
              icon={Percent}
              accent={
                monthlyKPIs.occupancyRate > 70 ? 'green' :
                monthlyKPIs.occupancyRate > 40 ? 'orange' : 'red'
              }
            />
            <KPICard
              label="REVPAR"
              value={formatCurrency(monthlyKPIs.revpar, 2)}
              sub="Revenu / nuit disponible"
              icon={BarChart3}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              label="Jours sans résa"
              value={monthlyKPIs.daysWithoutBooking === 999 ? '—' : `${monthlyKPIs.daysWithoutBooking} j`}
              icon={Calendar}
              accent={monthlyKPIs.daysWithoutBooking >= 10 ? 'red' : monthlyKPIs.daysWithoutBooking >= 5 ? 'orange' : 'green'}
            />
            <KPICard
              label="Charges variables"
              value={formatCurrency(monthlyKPIs.totalVariableExpenses)}
              icon={AlertTriangle}
            />
            <KPICard
              label="Charges fixes"
              value={formatCurrency(monthlyKPIs.totalFixedExpenses)}
              icon={Home}
            />
            <KPICard
              label="Amort. mensuel"
              value={formatCurrency(monthlyKPIs.monthlyDepreciation, 2)}
              sub={`Annuel : ${formatCurrency(monthlyKPIs.annualDepreciation, 2)}`}
              icon={PiggyBank}
            />
          </div>

          {/* Prévisionnel fin de mois */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Projection fin de mois
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(monthlyKPIs.estimatedMonthEndRevenue)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              CA net estimé à fin de mois (basé sur le REVPAR actuel)
            </p>
          </div>
        </>
      )}

      {/* KPI Fiscaux */}
      {fiscalKPIs && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
          <h2 className="font-semibold text-gray-900">KPI Fiscaux {year}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500 mb-0.5">CA net annuel</p>
              <p className="font-semibold">{formatCurrency(fiscalKPIs.annualNetRevenue)}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-0.5">Charges fixes</p>
              <p className="font-semibold">{formatCurrency(fiscalKPIs.annualFixedExpenses)}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-0.5">Charges variables</p>
              <p className="font-semibold">{formatCurrency(fiscalKPIs.annualVariableExpenses)}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-0.5">Amortissements</p>
              <p className="font-semibold">{formatCurrency(fiscalKPIs.annualDepreciation)}</p>
            </div>
          </div>
          <div className={`rounded-xl p-4 ${
            fiscalKPIs.fiscalAlert === 'green' ? 'bg-emerald-50 border border-emerald-300' :
            fiscalKPIs.fiscalAlert === 'orange' ? 'bg-amber-50 border border-amber-300' :
            'bg-red-50 border border-red-300'
          }`}>
            <p className="font-semibold text-gray-900">
              Résultat imposable estimé : {formatCurrency(fiscalKPIs.taxableResult)}
            </p>
            <p className="text-sm text-gray-600 mt-0.5">
              {fiscalKPIs.fiscalAlert === 'green' && 'Bénéfice couvert par les amortissements — pas imposable.'}
              {fiscalKPIs.fiscalAlert === 'orange' && 'Attention : bénéfice proche des amortissements.'}
              {fiscalKPIs.fiscalAlert === 'red' && 'Alerte : bénéfice dépasse les amortissements — imposition possible.'}
            </p>
          </div>
        </div>
      )}

      {/* ROI */}
      {roiKPIs && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KPICard
            label="Cash-flow annuel net"
            value={formatCurrency(roiKPIs.annualCashFlow)}
            icon={TrendingUp}
            accent={roiKPIs.annualCashFlow >= 0 ? 'green' : 'red'}
          />
          <KPICard
            label="ROI brut"
            value={roiKPIs.roiGross != null ? formatPercent(roiKPIs.roiGross, 2) : '—'}
            sub="CA net / investissement"
          />
          <KPICard
            label="ROI net"
            value={roiKPIs.roiNet != null ? formatPercent(roiKPIs.roiNet, 2) : '—'}
            sub="Cash-flow net / investissement"
            accent={roiKPIs.roiNet != null && roiKPIs.roiNet > 0 ? 'green' : 'default'}
          />
        </div>
      )}
    </div>
  )
}
