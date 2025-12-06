// Tipi di eventi che registreremo
export type CycleEventType = 'start' | 'end' | 'symptom' | 'predicted_start';

// Interfaccia per un singolo evento nel database
export interface CycleEvent {
  id: string;
  user_id: string;
  event_date: string; // Formato stringa YYYY-MM-DD per la data
  event_type: CycleEventType;
  details: { [key: string]: any } | null; // Per sintomi, intensità, ecc.
  created_at: string;
}

// Interfaccia per il dato inviato al server (senza ID, user_id, ecc.)
export interface NewCycleEventPayload {
  event_date: string;
  event_type: CycleEventType;
  details?: { [key: string]: any };
}

// Interfaccia per una sessione di ciclo completo (utile per le previsioni)
export interface CycleSession {
  startDate: string;
  endDate: string | null;
  duration: number | null; // Durata del flusso
  length: number | null; // Lunghezza del ciclo (dal precedente start)
  isCompleted: boolean;
}