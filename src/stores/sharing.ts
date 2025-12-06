import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { supabase } from '@/supabase';
import { useAuthStore } from './auth';
import type { SharingRequest, SharingKey, RequestStatus } from '@/types/Sharing';

export const useSharingStore = defineStore('sharing', () => {
  const authStore = useAuthStore();

  // Stato
  const activeKey = ref<SharingKey | null>(null); // Chiave corrente del Cycle Manager
  const pendingRequests = ref<SharingRequest[]>([]); // Richieste in sospeso per il Cycle Manager
  const partnerStatus = ref<SharingRequest | null>(null); // Stato della relazione per il Partner
  const loading = ref(false);

  // ------------------------------------
  // GETTERS
  // ------------------------------------

  const hasPendingRequests = computed(() => pendingRequests.value.length > 0);

  // La condivisione è attiva se la richiesta del Partner è stata accettata
  const isSharingActive = computed(() => partnerStatus.value?.status === 'accepted');

  // Restituisce l'ID del Cycle Manager con cui il Partner sta condividendo i dati.
  const activeSharedId = computed<string | null>(() => {
    // 1. Sono un Partner?
    if (authStore.userRole !== 'partner') return null;

    // 2. Ho una richiesta accettata?
    if (partnerStatus.value?.status === 'accepted') {
        // L'ID del Manager è il target_id
        return partnerStatus.value.target_id;
    }

    return null;
  });


  // ------------------------------------
  // AZIONI
  // ------------------------------------

  /** Genera e salva una nuova chiave di condivisione univoca */
  const generateNewKey = async (): Promise<string> => {
    const userId = authStore.user?.id;
    if (!userId || authStore.userRole !== 'cycle-manager') throw new Error("Unauthorized");

    loading.value = true;
    try {
      // 1. (Opzionale) Disattiva la vecchia chiave se esiste
      if (activeKey.value) {
        // Supponendo che activeKey sia stato caricato da fetchSharingStatus
        await supabase
            .from('sharing_keys')
            .update({ is_active: false })
            .eq('key_id', activeKey.value.key_id);
      }

      // Funzione helper per generare un codice alfanumerico semplice (Es. AAA-111-BBB)
      const generateCode = () => {
          // Genera un codice con 3 blocchi di 3 caratteri alfanumerici
          const randomBlock = () => Math.random().toString(36).substring(2, 5).toUpperCase();
          return `${randomBlock()}-${randomBlock()}-${randomBlock()}`;
      };

      const newCode = generateCode();

      // 2. Inserisce la nuova chiave
      const { data, error } = await supabase
        .from('sharing_keys')
        .insert({ key_code: newCode, user_id: userId })
        .select()
        .single();

      if (error) throw error;

      activeKey.value = data as SharingKey;
      return newCode;

    } catch (error) {
      console.error('Error generating key:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  /** Il Partner invia la richiesta usando il codice. */
  const sendSharingRequest = async (key: string) => {
    const requesterId = authStore.user?.id;
    if (!requesterId || authStore.userRole !== 'partner') throw new Error("Unauthorized");

    loading.value = true;
    try {
      // 1. Trova il Cycle Manager associato alla chiave
      const { data: keyData, error: keyError } = await supabase
        .from('sharing_keys')
        .select('user_id')
        .eq('key_code', key)
        .eq('is_active', true)
        .single();

      if (keyError || !keyData) throw new Error("Chiave non valida o scaduta.");

      const targetId = keyData.user_id;

      // 2. Inserisci la richiesta in pending
      const { data: requestData, error: requestError } = await supabase
        .from('sharing_requests')
        .insert({ requester_id: requesterId, target_id: targetId, status: 'pending' })
        .select()
        .single();

      if (requestError) {
          if (requestError.code === '23505') { // Violazione Unique Constraint
              throw new Error("Hai già una richiesta in sospeso con questo utente.");
          }
          throw requestError;
      }

      // Aggiorna lo stato locale del partner
      partnerStatus.value = requestData as SharingRequest;

    } catch (error) {
      console.error('Error sending request:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  /** Aggiorna lo stato di una richiesta (Accetta/Rifiuta/Revoca) */
  const updateRequestStatus = async (requestId: string, newStatus: RequestStatus) => {
    const userId = authStore.user?.id;
    if (!userId) throw new Error("Unauthorized");

    loading.value = true;
    try {
      const { data: updatedRequest, error } = await supabase
        .from('sharing_requests')
        .update({ status: newStatus })
        .eq('request_id', requestId)
        .select()
        .single();

      if (error) throw error;

      // Aggiorna lo stato locale per Cycle Manager (rimuovi dalla lista)
      pendingRequests.value = pendingRequests.value.filter(r => r.request_id !== requestId);

      // Aggiorna lo stato locale per Partner (se il partner sta revocando)
      if (updatedRequest.requester_id === userId || updatedRequest.target_id === userId) {
          partnerStatus.value = updatedRequest as SharingRequest;
      }

    } catch (error) {
      console.error('Error updating request status:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  /** Recupera lo stato corrente per Cycle Manager e Partner. */
  const fetchSharingStatus = async () => {
    loading.value = true;
    const userId = authStore.user?.id;
    const role = authStore.userRole;
    if (!userId || !role) {
        loading.value = false;
        return;
    }

    try {
        if (role === 'cycle-manager') {
            // 1. Ottiene la chiave attiva
            const { data: keyData } = await supabase
                .from('sharing_keys')
                .select('*')
                .eq('user_id', userId)
                .eq('is_active', true)
                .single();
            activeKey.value = keyData as SharingKey | null;

            // 2. Chiama la funzione RPC per ottenere le richieste in sospeso con i nomi utente
            const { data: requestsData, error: requestsError } = await supabase
                .rpc('get_pending_sharing_requests', {
                    user_id_input: userId
                });

            if (requestsError) throw requestsError;

            // L'array è già formattato con 'requester_username' dalla funzione SQL
            pendingRequests.value = requestsData as SharingRequest[];

        } else if (role === 'partner') {
            // Ottiene lo stato della mia richiesta (come Partner)
            const { data: statusData } = await supabase
                .from('sharing_requests')
                .select('*')
                .eq('requester_id', userId)
                .order('created_at', { ascending: false }) // Prende l'ultima richiesta
                .limit(1)
                .single();

            // Aggiunge la logica per trovare una relazione 'accepted' anche se non è l'ultima richiesta
            if (statusData) {
                partnerStatus.value = statusData as SharingRequest;
            } else {
                partnerStatus.value = null; // Nessuna richiesta inviata
            }
        }
    } catch (error) {
        console.error('Error fetching sharing status:', error);
    } finally {
        loading.value = false;
    }
  };

  // Tenta di caricare lo stato all'inizio se l'utente è già loggato
  // Nota: è meglio chiamare esplicitamente fetchSharingStatus in App.vue o main.ts
  // dopo che la sessione di auth è stata inizializzata.

  return {
    activeKey,
    pendingRequests,
    partnerStatus,
    loading,
    hasPendingRequests,
    isSharingActive,
    activeSharedId, // Esposto per l'uso nel CycleStore
    generateNewKey,
    sendSharingRequest,
    updateRequestStatus,
    fetchSharingStatus,
  };
});
