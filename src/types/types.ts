export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'
export type ReservationSource = 'Airbnb' | 'Booking' | 'Direct'
export type HealthScore = 'green' | 'orange' | 'red'

export interface Property {
  id: string
  user_id: string
  name: string
  city: string | null
  created_at: string
  updated_at: string
}

export interface PropertySettings {
  id: string
  property_id: string
  base_price: number
  total_investment: number | null
  created_at: string
  updated_at: string
}

export interface Reservation {
  id: string
  property_id: string
  checkin_date: string
  checkout_date: string
  nights: number
  price_per_night: number
  gross_amount: number
  airbnb_fees: number
  cleaning_fees: number
  net_revenue: number
  guest_name: string | null
  source: ReservationSource
  status: ReservationStatus
  created_at: string
  updated_at: string
}

export type ReservationInsert = Omit<
  Reservation,
  'id' | 'nights' | 'net_revenue' | 'created_at' | 'updated_at'
>

export interface VariableExpense {
  id: string
  reservation_id: string
  label: string
  amount: number
  created_at: string
  updated_at: string
}

export type VariableExpenseInsert = Omit<VariableExpense, 'id' | 'created_at' | 'updated_at'>

export interface FixedExpense {
  id: string
  property_id: string
  year: number
  month: number
  label: string
  amount: number
  created_at: string
  updated_at: string
}

export type FixedExpenseInsert = Omit<FixedExpense, 'id' | 'created_at' | 'updated_at'>

export interface Depreciation {
  id: string
  property_id: string
  category: string
  value: number
  years: number
  annual_amount: number
  monthly_amount: number
  created_at: string
  updated_at: string
}

export type DepreciationInsert = Omit<
  Depreciation,
  'id' | 'annual_amount' | 'monthly_amount' | 'created_at' | 'updated_at'
>

export interface DashboardCache {
  id: string
  property_id: string
  year: number
  month: number
  total_nights: number | null
  booked_nights: number | null
  occupancy_rate: number | null
  monthly_gross_revenue: number | null
  monthly_net_cashflow: number | null
  revpar: number | null
  taxable_result_estimate: number | null
  airbnb_health_score: HealthScore | null
  days_without_booking: number | null
  suggested_price: number | null
  created_at: string
  updated_at: string
}

// ── Computed KPI types ──────────────────────────────────────────────────────

export interface MonthlyKPIs {
  occupancyRate: number
  bookedNights: number
  totalNights: number
  grossRevenue: number
  netRevenue: number
  totalVariableExpenses: number
  totalFixedExpenses: number
  cashFlow: number
  revpar: number
  daysWithoutBooking: number
  suggestedPrice: number
  suggestedPriceReason: string
  healthScore: HealthScore
  annualDepreciation: number
  monthlyDepreciation: number
  estimatedMonthEndRevenue: number
}

export interface FiscalKPIs {
  annualNetRevenue: number
  annualFixedExpenses: number
  annualVariableExpenses: number
  annualDepreciation: number
  taxableResult: number
  fiscalAlert: 'green' | 'orange' | 'red'
}

export interface ROIKPIs {
  roiGross: number | null
  roiNet: number | null
  annualCashFlow: number
}
