import { getDaysInMonth, parseISO, isWithinInterval, differenceInDays } from 'date-fns'
import type {
  Reservation,
  VariableExpense,
  FixedExpense,
  Depreciation,
  PropertySettings,
  MonthlyKPIs,
  FiscalKPIs,
  ROIKPIs,
  HealthScore,
} from '../types/types'

// ── Helpers ──────────────────────────────────────────────────────────────────

function sum(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0)
}

/** Count nights from a reservation that fall within the given month */
function nightsInMonth(res: Reservation, year: number, month: number): number {
  const monthStart = new Date(year, month - 1, 1)
  const monthEnd = new Date(year, month, 0) // last day of month

  const checkin = parseISO(res.checkin_date)
  const checkout = parseISO(res.checkout_date)

  const start = checkin < monthStart ? monthStart : checkin
  const end = checkout > monthEnd ? monthEnd : checkout

  return Math.max(0, differenceInDays(end, start))
}

// ── Revenue management ───────────────────────────────────────────────────────

export function calcDaysWithoutBooking(reservations: Reservation[], today: Date): number {
  const sorted = [...reservations].sort(
    (a, b) => parseISO(b.checkout_date).getTime() - parseISO(a.checkout_date).getTime(),
  )

  // Check if today is inside an active reservation
  const active = reservations.find((r) =>
    isWithinInterval(today, { start: parseISO(r.checkin_date), end: parseISO(r.checkout_date) }),
  )
  if (active) return 0

  // Days since last checkout
  const pastCheckouts = sorted.filter((r) => parseISO(r.checkout_date) <= today)
  if (pastCheckouts.length > 0) {
    return differenceInDays(today, parseISO(pastCheckouts[0].checkout_date))
  }

  // No past reservations
  return 999
}

export function calcSuggestedPrice(
  basePrice: number,
  daysWithoutBooking: number,
  occupancyRate: number,
): { price: number; reason: string } {
  if (daysWithoutBooking >= 10) {
    return {
      price: Math.round(basePrice * 0.9),
      reason: `${daysWithoutBooking} jours sans réservation — réduction de 10 %`,
    }
  }
  if (daysWithoutBooking >= 5) {
    return {
      price: Math.round(basePrice - 5),
      reason: `${daysWithoutBooking} jours sans réservation — réduction de 5 €`,
    }
  }
  if (occupancyRate > 80) {
    return {
      price: Math.round(basePrice + 10),
      reason: `Taux de remplissage > 80 % — majoration de 10 €`,
    }
  }
  return { price: basePrice, reason: 'Tarif de base' }
}

export function calcHealthScore(
  occupancyRate: number,
  revpar: number,
  basePrice: number,
): HealthScore {
  const threshold = basePrice * 0.7
  if (occupancyRate > 70 && revpar > threshold) return 'green'
  if (occupancyRate < 40) return 'red'
  return 'orange'
}

// ── Monthly KPIs ─────────────────────────────────────────────────────────────

export function calcMonthlyKPIs(params: {
  reservations: Reservation[]
  variableExpenses: VariableExpense[]
  fixedExpenses: FixedExpense[]
  depreciations: Depreciation[]
  settings: PropertySettings
  year: number
  month: number
  today?: Date
}): MonthlyKPIs {
  const { reservations, variableExpenses, fixedExpenses, depreciations, settings, year, month } =
    params
  const today = params.today ?? new Date()

  const totalNights = getDaysInMonth(new Date(year, month - 1))
  const bookedNights = sum(reservations.map((r) => nightsInMonth(r, year, month)))
  const occupancyRate = totalNights > 0 ? (bookedNights / totalNights) * 100 : 0

  const grossRevenue = sum(reservations.map((r) => r.gross_amount))
  const netRevenue = sum(reservations.map((r) => r.net_revenue))
  const totalVariableExpenses = sum(variableExpenses.map((e) => e.amount))
  const totalFixedExpenses = sum(fixedExpenses.map((e) => e.amount))
  const cashFlow = netRevenue - totalVariableExpenses - totalFixedExpenses

  const revpar = totalNights > 0 ? netRevenue / totalNights : 0

  const daysWithoutBooking = calcDaysWithoutBooking(reservations, today)
  const { price: suggestedPrice, reason: suggestedPriceReason } = calcSuggestedPrice(
    settings.base_price,
    daysWithoutBooking,
    occupancyRate,
  )

  const healthScore = calcHealthScore(occupancyRate, revpar, settings.base_price)

  const annualDepreciation = sum(depreciations.map((d) => d.annual_amount))
  const monthlyDepreciation = sum(depreciations.map((d) => d.monthly_amount))

  // Projection fin de mois
  const todayDay = today.getFullYear() === year && today.getMonth() + 1 === month ? today.getDate() : totalNights
  const remainingDays = Math.max(0, totalNights - todayDay)
  const estimatedMonthEndRevenue = netRevenue + remainingDays * revpar

  return {
    occupancyRate,
    bookedNights,
    totalNights,
    grossRevenue,
    netRevenue,
    totalVariableExpenses,
    totalFixedExpenses,
    cashFlow,
    revpar,
    daysWithoutBooking,
    suggestedPrice,
    suggestedPriceReason,
    healthScore,
    annualDepreciation,
    monthlyDepreciation,
    estimatedMonthEndRevenue,
  }
}

// ── Fiscal KPIs ──────────────────────────────────────────────────────────────

export function calcFiscalKPIs(params: {
  yearReservations: Reservation[]
  yearFixedExpenses: FixedExpense[]
  yearVariableExpenses: VariableExpense[]
  depreciations: Depreciation[]
}): FiscalKPIs {
  const { yearReservations, yearFixedExpenses, yearVariableExpenses, depreciations } = params

  const annualNetRevenue = sum(yearReservations.map((r) => r.net_revenue))
  const annualFixedExpenses = sum(yearFixedExpenses.map((e) => e.amount))
  const annualVariableExpenses = sum(yearVariableExpenses.map((e) => e.amount))
  const annualDepreciation = sum(depreciations.map((d) => d.annual_amount))

  const taxableResult =
    annualNetRevenue - annualFixedExpenses - annualVariableExpenses - annualDepreciation

  let fiscalAlert: FiscalKPIs['fiscalAlert']
  if (taxableResult <= 0) {
    fiscalAlert = 'green'
  } else if (taxableResult <= annualDepreciation * 0.2) {
    fiscalAlert = 'orange'
  } else {
    fiscalAlert = 'red'
  }

  return {
    annualNetRevenue,
    annualFixedExpenses,
    annualVariableExpenses,
    annualDepreciation,
    taxableResult,
    fiscalAlert,
  }
}

// ── ROI KPIs ─────────────────────────────────────────────────────────────────

export function calcROIKPIs(params: {
  annualNetRevenue: number
  annualFixedExpenses: number
  annualVariableExpenses: number
  totalInvestment: number | null
}): ROIKPIs {
  const { annualNetRevenue, annualFixedExpenses, annualVariableExpenses, totalInvestment } = params

  const annualCashFlow = annualNetRevenue - annualFixedExpenses - annualVariableExpenses

  if (!totalInvestment || totalInvestment === 0) {
    return { roiGross: null, roiNet: null, annualCashFlow }
  }

  const roiGross = (annualNetRevenue / totalInvestment) * 100
  const roiNet = (annualCashFlow / totalInvestment) * 100

  return { roiGross, roiNet, annualCashFlow }
}
