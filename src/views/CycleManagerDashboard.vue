<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle' // Importa il nuovo store
import type { NewCycleEventPayload, CycleEventType } from '@/types/Cycle'

const authStore = useAuthStore()
const cycleStore = useCycleStore()

// Stato locale per il form di inserimento
const selectedDate = ref(new Date().toISOString().substring(0, 10)) // Oggi in formato YYYY-MM-DD
const selectedEventType = ref<CycleEventType>('start')
const symptomDetails = ref('')

// Carica i dati del ciclo all'ingresso della dashboard
onMounted(() => {
  cycleStore.fetchCycleEvents()
})

const handleAddEvent = async () => {
  if (!selectedDate.value) return

  const payload: NewCycleEventPayload = {
    event_date: selectedDate.value,
    event_type: selectedEventType.value,
    details:
      selectedEventType.value === 'symptom' && symptomDetails.value
        ? { description: symptomDetails.value }
        : null,
  }

  try {
    await cycleStore.addCycleEvent(payload)

    // Reset del form
    symptomDetails.value = ''
    alert('Evento ciclo registrato con successo!')
  } catch (error) {
    alert("Errore durante la registrazione dell'evento.")
  }
}
</script>

<template>
  <div class="dashboard-manager">
    <h1>Ciao {{ authStore.user?.username }}! 🌸 Dashboard Tracciamento</h1>

    <div class="card event-form">
      <h2>Registra un Nuovo Evento</h2>
      <form @submit.prevent="handleAddEvent">
        <label for="event-date">Data:</label>
        <input type="date" id="event-date" v-model="selectedDate" required />

        <label for="event-type">Tipo di Evento:</label>
        <select id="event-type" v-model="selectedEventType">
          <option value="start">Inizio Ciclo (Flusso)</option>
          <option value="end">Fine Ciclo (Flusso)</option>
          <option value="symptom">Sintomo/Nota</option>
        </select>

        <div v-if="selectedEventType === 'symptom'" class="symptom-input">
          <label for="symptom-details">Dettagli Sintomo/Nota:</label>
          <input
            type="text"
            id="symptom-details"
            v-model="symptomDetails"
            placeholder="Es. Crampi forti, Umore basso"
          />
        </div>

        <button type="submit" :disabled="cycleStore.loading">
          {{ cycleStore.loading ? 'Salvataggio...' : 'Salva Evento' }}
        </button>
      </form>
    </div>

    <div class="card summary-card">
      <h2>Riepilogo e Previsioni</h2>
      <p>
        Prossimo Evento Previsto: <strong>{{ cycleStore.predictNextCycle }}</strong>
      </p>
      <p v-if="cycleStore.events.length > 0">
        Ultimo ciclo registrato: {{ cycleStore.sortedEvents[0].event_date }}
      </p>
    </div>

    <div class="card history-card">
      <h2>Storia del Tracciamento</h2>
      <p v-if="cycleStore.loading">Caricamento eventi...</p>
      <ul v-else-if="cycleStore.sortedEvents.length > 0" class="event-list">
        <li v-for="event in cycleStore.sortedEvents" :key="event.id">
          <strong>{{ event.event_date }}</strong
          >:
          <span :class="event.event_type">{{ event.event_type.toUpperCase() }}</span>
          <span v-if="event.details?.description"> ({{ event.details.description }})</span>
        </li>
      </ul>
      <p v-else>Nessun evento registrato finora.</p>
    </div>
  </div>
</template>

<style scoped>
.dashboard-manager {
  max-width: 800px;
  margin: 0 auto;
}
.card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}
.event-form input,
.event-form select,
.event-form button {
  padding: 10px;
  margin-right: 10px;
  border-radius: 4px;
  border: 1px solid #ccc;
}
.event-form button {
  background-color: #f06292;
  color: white;
  cursor: pointer;
  border: none;
}
.event-form button:hover:not(:disabled) {
  background-color: #d81b60;
}
.event-list {
  list-style: none;
  padding: 0;
}
.event-list li {
  padding: 8px 0;
  border-bottom: 1px dashed #eee;
}

/* Colori per tipi di evento */
.start {
  color: #d81b60;
  font-weight: bold;
}
.end {
  color: #43a047;
}
.symptom {
  color: #ffb300;
}
</style>
