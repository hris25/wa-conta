import dotenv from 'dotenv';
import { initializeSupabase } from './db/supabase.js';
import express from 'express';
import { findOrCreateClient } from './services/clients.service.js';

dotenv.config({ path: '.env.local' });
const supabase = initializeSupabase();

async function test() {
  const userId = '2924d496-4b8f-4578-8792-d6c486b93c61'; // prends-en un depuis Supabase

  const clientA = await findOrCreateClient(supabase, userId, 'Paul');
  console.log('Client A:', clientA);

  const clientB = await findOrCreateClient(supabase, userId, 'Paul');
  console.log('Client B:', clientB);
}

const app = express();
const PORT = process.env.PORT;


app.get('/', (req, res) => {
  res.send('Hello Express');
});

app.listen(PORT || 3000, () => {
  console.log(`Server started on port ${PORT}`);
});


