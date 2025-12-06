import { createClient } from '@supabase/supabase-js';

// 1. Recupera le variabili d'ambiente
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 2. Controllo di sicurezza (utile in fase di sviluppo)
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables! Check your .env.local file.");
}

// 3. Crea il client Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 4. (Opzionale) Aggiungi un controllo di log per confermare che è stato caricato
console.log('Supabase client initialized successfully.');
