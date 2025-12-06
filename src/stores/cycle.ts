import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { supabase } from '@/supabase';
import { useAuthStore } from './auth';
import { useSharingStore } from './sharing'; // Importa lo SharingStore
import type { CycleEvent, NewCycleEventPayload } from '@/types/Cycle';

export const useCycleStore = defineStore('cycle', () => {
  const authStore = useAuthStore();
  const sharingStore = useSharingStore();

  const events = ref<CycleEvent[]>([]);
  const loading = ref(false);

  // ------------------------------------
  // GETTERS
  // ------------------------------------

  const sortedEvents = computed(() => {
    // Ordina gli eventi dal più recente al meno recente
    return events.value.slice().sort((a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime());
  });

  const cycleHistory = computed(() => {
    // Questa è una logica di base per identificare la lunghezza dei cicli passati.
    // Gli eventi devono essere ordinati cronologicamente per funzionare.
    const sorted = events.value.slice().sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

    const startDates = sorted
      .filter(e => e.event_type === 'start')
      .map(e => new Date(e.event_date));

    const cycleLengths: number[] = [];

    // Calcola la durata di ogni ciclo
    for (let i = 1; i < startDates.length; i++) {
        const diffTime = Math.abs(startDates[i]!.getTime() - startDates[i-1]!.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        cycleLengths.push(diffDays);
    }

    return {
        lengths: cycleLengths,
        averageLength: cycleLengths.length > 0
            ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
            : null
    };
  });

  const predictNextCycle = computed(() => {
    const { averageLength } = cycleHistory.value;
    const lastStartEvent = sortedEvents.value.find(e => e.event_type === 'start');

    if (!averageLength || !lastStartEvent) {
      return 'Non ci sono abbastanza dati (almeno 2 cicli completi) per una previsione.';
    }

    // Calcola la data di previsione aggiungendo la lunghezza media all'ultimo inizio
    const lastStartDate = new Date(lastStartEvent.event_date);
    const predictedDate = new Date(lastStartDate);
    predictedDate.setDate(lastStartDate.getDate() + averageLength);

    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return predictedDate.toLocaleDateString(undefined, options);
  });

  // ------------------------------------
  // AZIONI (CRUD & FETCH)
  // ------------------------------------

  /**
   * Recupera gli eventi. Se l'utente è un Partner con accesso,
   * recupera gli eventi del Manager. Altrimenti, i propri.
   */
  const fetchCycleEvents = async () => {
    loading.value = true;

    // Determina l'ID utente da utilizzare per la query
    let userIdToFetch: string | null = authStore.user?.id || null;

    // Se il partner ha un ID di condivisione attivo, usiamo quello
    if (sharingStore.activeSharedId) {
         userIdToFetch = sharingStore.activeSharedId;
    }

    if (!userIdToFetch) {
        loading.value = false;
        events.value = [];
        return;
    }

    try {
        // La Policy RLS in Supabase gestisce l'autorizzazione di lettura
        const { data, error } = await supabase
            .from('cycle_events')
            .select('*')
            .eq('user_id', userIdToFetch) // Filtra per l'ID di interesse
            .order('event_date', { ascending: false });

        if (error) throw error;

        events.value = data as CycleEvent[] || [];
    } catch (error) {
        console.error('Error fetching cycle events:', error);
        events.value = [];
    } finally {
        loading.value = false;
    }
  };

  /** Aggiunge un nuovo evento ciclo */
  const addCycleEvent = async (payload: NewCycleEventPayload) => {
    const userId = authStore.user?.id;
    if (!userId) throw new Error("User not authenticated.");

    loading.value = true;
    try {
      const eventToInsert = {
        ...payload,
        user_id: userId, // Inseriamo sempre con il nostro ID
      };

      const { data, error } = await supabase
        .from('cycle_events')
        .insert(eventToInsert)
        .select();

      if (error) throw error;

      // Aggiungi l'evento appena creato allo stato locale e forzalo come CycleEvent
      if (data && data.length > 0) {
          events.value.push(data[0] as CycleEvent);
          // Ricarichiamo per assicurarci che i calcoli di previsione siano aggiornati
          await fetchCycleEvents();
      }

    } catch (error) {
      console.error('Error adding cycle event:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  return {
    events,
    loading,
    sortedEvents,
    cycleHistory,
    predictNextCycle,
    fetchCycleEvents,
    addCycleEvent
  };
});
