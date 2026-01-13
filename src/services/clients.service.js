import { supabase } from '../db/supabase.js'

/**
 * Trouver un client par nom
 */
async function findClient( userId, name) {
  const { data } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', userId)
    .eq('name', name)
    .single();

  return data;
}

/**
 * Créer un client
 */
async function createClient( userId, name) {
  const { data } = await supabase
    .from('clients')
    .insert({ user_id: userId, name })
    .select()
    .single();

  return data;
}

/**
 * Trouver OU créer un client
 */
async function findOrCreateClient( userId, name) {
  const client = await findClient( userId, name);
  if (client) return client;

  return createClient( userId, name);
}

export {
  findClient,
  createClient,
  findOrCreateClient
};
