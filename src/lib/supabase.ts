import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

console.log('URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('KEY EXISTE:', !!import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
if (!supabaseUrl || !supabaseKey) {
  throw new Error('Faltan las variables de entorno de Supabase. Revisa .env.local');
}

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);