import { supabase } from '../db/supabase.js'

import { findOrCreateClient } from './clients.service.js'

/**
 * Enregistrer un paiement
 */
export async function recordPayment(userId, clientName, amount) {
  // 1️⃣ récupérer ou créer le client
  const client = await findOrCreateClient(userId, clientName)

  // 2️⃣ enregistrer le paiement
  const { data, error } = await supabase
    .from('payments')
    .insert({
      user_id: userId,
      client_id: client.id,
      amount
    })
    .select()
    .single()

  if (error) throw error

  return data
}

/**
 * Calculer le solde d'un client
 */
export async function getClientBalance(userId, clientName) {
    // 1️⃣ récupérer le client
    const client = await findOrCreateClient(userId, clientName)
  
    // 2️⃣ total des ventes
    const { data: sales, error: salesError } = await supabase
      .from('sales')
      .select('total_amount')
      .eq('user_id', userId)
      .eq('client_id', client.id)
  
    if (salesError) throw salesError
  
    const totalSales = sales.reduce(
      (sum, sale) => sum + sale.total_amount,
      0
    )
  
    // 3️⃣ total des paiements
    const { data: payments, error: paymentsError } = await supabase
      .from('payments')
      .select('amount')
      .eq('user_id', userId)
      .eq('client_id', client.id)
  
    if (paymentsError) throw paymentsError
  
    const totalPayments = payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    )
  
    // 4️⃣ solde final
    return {
      client: client.name,
      totalSales,
      totalPayments,
      balance: totalSales - totalPayments
    }
  }
  