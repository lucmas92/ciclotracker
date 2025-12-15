# CicloTracker

### Breve descrizione

Applicazione web/mobile per il monitoraggio del ciclo mestruale e la gestione delle notifiche al partner in modo sicuro
e consensuale. 

L'app registra sintomi e dati del ciclo, genera previsioni, e permette la condivisione
selettiva dello stato con il partner. 

Architettura basata su Vue + TypeScript e Supabase per
autenticazione, storage e database.


Funzionalità principali: tracciamento giornaliero, previsione del periodo fertile, calendario e promemoria.

Privacy e sicurezza: autenticazione via Supabase, Row Level Security, minimizzazione dei dati, e raccomandazioni per non
salvare informazioni sensibili non necessarie.


Integrazione tecnica: frontend Vue, backend leggero su Supabase (Auth, DB, Storage), variabili d'ambiente per
configurazione locale.

### Prerequisiti

- Node.js >= 16
- npm o yarn
- Account Supabase (https://supabase.com)
- (Opzionale) Supabase CLI se vuoi gestire localmente il DB: `npm install -g supabase`

Configurazione Supabase (passi principali)

1. Crea un nuovo progetto su https://app.supabase.com.
2. Nel progetto vai su Settings → API e copia:
    - Project URL (es. https://xyz.supabase.co)
    - anon/public API key (anon key)
    - (se necessario per operazioni server) Service Role key
3. Definisci le tabelle necessarie (es. users, rides). Puoi:
    - Crearle via SQL nell'area SQL del progetto Supabase.
    - Usare Supabase CLI e migrazioni: `supabase migration new init` e `supabase db push` (se presenti migrazioni nel
      repo).
4. Configura le policy RLS su tabelle sensibili se usi autenticazione.

Configurazione locale

1. Clona il repository:
   git clone https://github.com/<tuo-utente>/ciclotracker-app.git
   cd ciclotracker-app

2. Copia e modifica il file di esempio delle variabili d'ambiente:
   cp .env.example .env.local
   Apri `.env.local` e imposta:
    - NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
    - NEXT_PUBLIC_SUPABASE_ANON_KEY=pk.XXX...
    - (opzionale) SUPABASE_SERVICE_ROLE_KEY=sk.XXX...

   Esempio di .env.local:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   # SUPABASE_SERVICE_ROLE_KEY=your-service-role-key (non committare)
   ```

3. Installa le dipendenze:
   npm install

Avvio dell'app in sviluppo

- Per avviare in modalità sviluppo:
  npm run dev
- Apri http://localhost:5164 (o la porta configurata) nel browser.

Build

- Costruzione:
  npm run build

Note sulla sicurezza

- Non committare mai chiavi private (service role) nel repository.
- Usa secret manager o variabili d'ambiente nel deployment.
- Configura RLS (Row Level Security) e policy adeguate su Supabase.

Troubleshooting

- Problemi di autenticazione: verifica URL e anon key in .env.local.
- Tabelle mancanti: crea le tabelle via SQL o applica le migrazioni.
- Errori CORS: controlla le impostazioni del progetto Supabase per l'origine del client.

Contribuire

- Apri issue per bug o feature.
- Crea PR seguendo le linee guida del progetto.