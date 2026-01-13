import { supabase } from '../db/supabase.js'

function getPeriodRange(period) {
  const now = new Date()

  if (period === 'day') {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    return { start, end: now, label: "Aujourd'hui" }
  }

  if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    start.setHours(0, 0, 0, 0)
    return { start, end: now, label: 'Ce mois' }
  }

  return { start: null, end: null, label: 'Total' }
}

export async function getTurnoverSummary(userId, period = 'all') {
  const { start, end, label } = getPeriodRange(period)

  let salesQuery = supabase
    .from('sales')
    .select('total_amount, created_at')
    .eq('user_id', userId)

  let paymentsQuery = supabase
    .from('payments')
    .select('amount, created_at')
    .eq('user_id', userId)

  if (start) {
    const startIso = start.toISOString()
    const endIso = end.toISOString()
    salesQuery = salesQuery.gte('created_at', startIso).lte('created_at', endIso)
    paymentsQuery = paymentsQuery.gte('created_at', startIso).lte('created_at', endIso)
  }

  const { data: sales, error: salesError } = await salesQuery
  if (salesError) throw salesError

  const { data: payments, error: paymentsError } = await paymentsQuery
  if (paymentsError) throw paymentsError

  const totalSales = (sales || []).reduce((sum, s) => sum + (s.total_amount || 0), 0)
  const totalPayments = (payments || []).reduce((sum, p) => sum + (p.amount || 0), 0)

  return {
    period,
    periodLabel: label,
    totalSales,
    totalPayments,
    cashIn: totalPayments,
    balance: totalSales - totalPayments
  }
}
