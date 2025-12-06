export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'revoked';

// Interfaccia per la richiesta di condivisione
export interface SharingRequest {
  request_id: string;
  requester_id: string; // ID del Partner
  target_id: string; // ID del Cycle Manager
  status: RequestStatus;
  created_at: string;
  // Aggiungiamo un campo opzionale per i dati del richiedente per la UI
  requester_username?: string;
}

// Interfaccia per la chiave di condivisione
export interface SharingKey {
  key_id: string;
  key_code: string;
  user_id: string;
  is_active: boolean;
  created_at: string;
}
