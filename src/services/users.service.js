import { supabase } from '../db/supabase.js'

/**
 * Trouver un utilisateur par numéro de téléphone
 */
async function findUser(phoneNumber) {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('phone_number', phoneNumber)
    .single()

  return data
}

/**
 * Créer un utilisateur
 */
async function createUser(phoneNumber) {
  const { data } = await supabase
    .from('users')
    .insert({ phone_number: phoneNumber })
    .select()
    .single()

  return data
}

/**
 * Trouver OU créer un utilisateur par numéro WhatsApp
 * Retourne { user, isNew }
 */
async function findOrCreateUser(phoneNumber) {
  // Nettoyer le numéro (enlever @s.whatsapp.net)
  const cleanPhone = phoneNumber.replace('@s.whatsapp.net', '')
  
  let user = await findUser(cleanPhone)
  if (user) return { user, isNew: false }

  const newUser = await createUser(cleanPhone)
  return { user: newUser, isNew: true }
}

export { findUser, createUser, findOrCreateUser }
