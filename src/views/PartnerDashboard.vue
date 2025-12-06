<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useSharingStore } from '@/stores/sharing'
import { useCycleStore } from '@/stores/cycle'

const authStore = useAuthStore()
const sharingStore = useSharingStore()
const cycleStore = useCycleStore()

const keyInput = ref('')

// Determina lo stato di visualizzazione del partner
const statusMessage = computed(() => {
  if (sharingStore.partnerStatus?.status === 'pending') {
    return 'Richiesta inviata. In attesa di approvazione da parte del partner.'
  }
  if (sharingStore.partnerStatus?.status === 'rejected') {
    return 'La tua richiesta è stata rifiutata. Puoi inviarne una nuova.'
  }
  if (sharingStore.partnerStatus?.status === 'revoked') {
    return "L'accesso è stato revocato dal tuo partner. Inserisci una nuova chiave se disponibile."
  }
  return ''
})

onMounted(async () => {
  // 1. Carica lo stato di condivisione per popolare activeSharedId
  await sharingStore.fetchSharingStatus()

  // 2. Se la condivisione è attiva, il partner carica i dati del ciclo
  if (sharingStore.activeSharedId) {
    await cycleStore.fetchCycleEvents()
  }
})

const handleSendRequest = async () => {
  try {
    await sharingStore.sendSharingRequest(keyInput.value)
    keyInput.value = ''
    alert('Richiesta di accesso inviata con successo!')
  } catch (error: any) {
    alert("Errore nell'invio della richiesta: " + error.message)
  }
}

/**
 * Funzione per formattare la data (opzionale)
 * @param dateString - data in formato ISO
 */
const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }
  return new Date(dateString).toLocaleDateString(undefined, options)
}
</script>

<template>
  <div class="dashboard-partner">
    <h1>Ciao {{ authStore.user?.username }}! 🫂 Dashboard Partner</h1>

    <div class="card shared-calendar" v-if="sharingStore.activeSharedId">
      <h2>✅ Calendario Condiviso</h2>
      <p>
        Stai visualizzando il ciclo del tuo partner (ID: **{{ sharingStore.activeSharedId }}**).
      </p>

      <div v-if="cycleStore.loading" class="loading-state">Caricamento eventi del ciclo...</div>
      <div v-else-if="cycleStore.events.length > 0">
        <h3>Prossimi Eventi Registrati (Ultimi 5)</h3>
        <ul class="event-list">
          <li
            v-for="event in cycleStore.events.slice(0, 5)"
            :key="event.id"
            :class="event.event_type"
          >
            <span class="date">{{ formatDate(event.event_date) }}</span
            >:
            <span class="type">{{ event.event_type.toUpperCase() }}</span>
            <span v-if="event.details?.description" class="details">
              ({{ event.details.description }})</span
            >
          </li>
        </ul>
      </div>
      <div v-else>
        <p>Nessun evento del ciclo disponibile o registrato dal tuo partner.</p>
      </div>
    </div>

    <div class="card request-section" v-else>
      <h2>⚠️ Richiedi l'Accesso</h2>

      <p v-if="statusMessage" :class="sharingStore.partnerStatus?.status">{{ statusMessage }}</p>

      <div v-if="!sharingStore.partnerStatus || sharingStore.partnerStatus.status !== 'pending'">
        <p>Inserisci la chiave di condivisione fornita dal tuo partner per richiedere l'accesso:</p>

        <form @submit.prevent="handleSendRequest" class="key-form">
          <input
            type="text"
            v-model="keyInput"
            placeholder="Es. ABC-123-XYZ"
            required
            maxlength="15"
            :disabled="sharingStore.loading"
          />
          <button type="submit" :disabled="sharingStore.loading || !keyInput.length">
            {{ sharingStore.loading ? 'Invio...' : 'Invia Richiesta' }}
          </button>
        </form>
      </div>
    </div>

    <button @click="authStore.logout" class="logout-btn">Logout</button>
  </div>
</template>

<style scoped>
.dashboard-partner {
  max-width: 800px;
  margin: 0 auto;
  padding-bottom: 50px;
}
.card {
  margin-bottom: 20px;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background-color: white;
}

/* Form Chiave */
.key-form {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}
.key-form input[type='text'] {
  flex-grow: 1;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.key-form button {
  padding: 10px 15px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.key-form button:disabled {
  background-color: #ccc;
}

/* Messaggi di Stato */
.pending {
  color: orange;
  font-weight: bold;
  background-color: #fff3e0;
  padding: 10px;
  border-radius: 4px;
}
.rejected,
.revoked {
  color: #d32f2f;
  font-weight: bold;
  background-color: #ffebee;
  padding: 10px;
  border-radius: 4px;
}

/* Lista Eventi Condivisi */
.event-list {
  list-style: none;
  padding: 0;
}
.event-list li {
  padding: 8px 0;
  border-bottom: 1px dashed #eee;
  display: flex;
  gap: 10px;
}
.event-list li .date {
  font-weight: bold;
  min-width: 100px;
}

/* Colori eventi */
.start .type {
  color: #d81b60;
  font-weight: bold;
}
.end .type {
  color: #43a047;
}
.symptom .type {
  color: #ffb300;
}
.symptom .details {
  font-style: italic;
  color: #555;
}

.logout-btn {
  margin-top: 30px;
  padding: 10px 20px;
  background-color: #ef5350;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
