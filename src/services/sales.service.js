import { findOrCreateClient } from './clients.service.js';
import { findOrCreateProduct } from './products.service.js';
import { supabase } from '../db/supabase.js'


const DEFAULT_CLIENT_NAME = 'Comptoir'

async function recordSale(userId, clientName, productName, qty, amount, isCredit = false) {
  // Si pas de nom de client, utiliser "Comptoir" (vente anonyme)
  const actualClientName = clientName || DEFAULT_CLIENT_NAME
  const isAnonymous = !clientName
  
  const client = await findOrCreateClient(userId, actualClientName);
  
  // Calculer le prix unitaire si possible
  const unitPrice = (amount && qty) ? Math.round(amount / qty) : null;
  const { product, isNew: isNewProduct } = await findOrCreateProduct(userId, productName, unitPrice);

  const { data: sale } = await supabase
    .from('sales')
    .insert({
      user_id: userId,
      client_id: client.id,
      total_amount: amount
    })
    .select()
    .single();

  await supabase.from('sale_items').insert({
    sale_id: sale.id,
    product_id: product.id,
    quantity: qty,
    price: amount
  });

  // Si vente cash (pas à crédit), créer automatiquement le paiement
  let payment = null;
  if (!isCredit && amount) {
    const { data: paymentData } = await supabase
      .from('payments')
      .insert({
        user_id: userId,
        client_id: client.id,
        amount: amount
      })
      .select()
      .single();
    payment = paymentData;
  }

  return {
    ...sale,
    product,
    isNewProduct,
    isCredit,
    isAnonymous,
    payment
  };
}

export { recordSale };
