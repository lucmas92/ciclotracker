<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useSharingStore } from '@/stores/sharing'
import { useCycleStore } from '@/stores/cycle'

const authStore = useAuthStore()
const sharingStore = useSharingStore()
const cycleStore = useCycleStore()

const keyInput = ref('')

const currentDate = new Date().toLocaleDateString(undefined, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

// se l'evento più recente è di tipo 'START',il ciclo è attivo
const isCycleActive = computed(() => {
  if (cycleStore.events.length === 0) return false
  const latestEvent = cycleStore.events[0]!
  return latestEvent.event_type === 'start'
})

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
    <main class="mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Welcome Section -->
      <div class="mb-8">
        <h2 class="text-3xl font-bold text-gray-800 mb-2">
          Ciao {{ authStore.user?.username }}! 👥
        </h2>
        <p class="text-gray-600">Dashboard Partner</p>
      </div>

      <!-- Main Grid -->
      <div class="grid lg:grid-cols-3 gap-6" v-if="sharingStore.activeSharedId">
        <!-- Calendar Card -->
        <div
          class="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
        >
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  class="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-gray-800">Calendario Condiviso</h3>
            </div>
            <span class="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {{ currentDate }}
            </span>
          </div>

          <!-- Current Cycle Info -->
          <div
            v-if="isCycleActive"
            class="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 mb-6 border border-pink-200"
          >
            <p class="text-sm text-gray-600 mb-1">Ciclo in corso</p>
            <p class="text-lg font-semibold text-gray-800">6 dicembre - 13 dicembre 2025</p>
            <div class="mt-2 flex items-center gap-2">
              <div class="h-2 flex-1 bg-gray-200 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"
                  style="width: 100%"
                ></div>
              </div>
              <span class="text-sm font-medium text-gray-700">Giorno 7/7</span>
            </div>
          </div>

          <!-- Events Timeline -->
          <div class="space-y-3">
            <h4 class="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
              Prossimi Eventi (Ultimi 5)
            </h4>

            <div v-if="cycleStore.loading" class="loading-state">
              Caricamento eventi del ciclo...
            </div>

            <!-- Event: END -->
            <div
              v-else-if="cycleStore.events.length > 0"
              v-for="event in cycleStore.events.slice(0, 5)"
              :key="event.id"
              class="flex items-start gap-4 p-4 bg-green-50 rounded-xl border-l-4 border-green-500 hover:bg-green-100 transition-colors"
            >
              <div
                class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0"
              >
                <svg
                  class="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between mb-1">
                  <span class="font-bold text-green-700 uppercase text-sm tracking-wide">{{
                    event.event_type.toUpperCase()
                  }}</span>
                  <span class="text-sm text-gray-600">{{ formatDate(event.event_date) }}</span>
                </div>
                <p class="text-sm text-gray-600">{{ event.details?.description }}</p>
              </div>
            </div>
            <div v-else>
              <p>Nessun evento del ciclo disponibile o registrato dal tuo partner.</p>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Partner Info Card -->
          <div class="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div class="text-center">
              <div
                class="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mx-auto mb-4 flex items-center justify-center"
              >
                <span class="text-3xl">👥</span>
              </div>
              <h3 class="text-lg font-bold text-gray-800 mb-1">Connessione Attiva</h3>
              <p class="text-sm text-gray-500 mb-4">Stai visualizzando il ciclo del tuo partner</p>
              <div class="bg-gray-50 rounded-lg p-3">
                <p class="text-xs text-gray-500 mb-1">ID Partner</p>
                <p class="text-xs font-mono text-gray-700 break-all">
                  **{{ sharingStore.activeSharedId }}**
                </p>
              </div>
            </div>
          </div>

          <!-- Quick Stats -->
          <div class="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h3 class="text-lg font-bold text-gray-800 mb-4">Statistiche</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span class="text-sm text-gray-600">Durata media</span>
                <span class="text-lg font-bold text-purple-600">7 giorni</span>
              </div>
              <div class="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                <span class="text-sm text-gray-600">Prossimo ciclo</span>
                <span class="text-lg font-bold text-pink-600">~3 Gen</span>
              </div>
              <div class="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span class="text-sm text-gray-600">Eventi totali</span>
                <span class="text-lg font-bold text-blue-600">3</span>
              </div>
            </div>
          </div>

          <!-- Tips Card -->
          <div
            class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white"
          >
            <h3 class="text-lg font-bold mb-2">💡 Suggerimento</h3>
            <p class="text-sm opacity-90">
              Durante questa fase, il supporto emotivo è particolarmente importante. Mostra
              comprensione e pazienza.
            </p>
          </div>
        </div>
      </div>
      <div class="card request-section" v-else>
        <h2>⚠️ Richiedi l'Accesso</h2>

        <p v-if="statusMessage" :class="sharingStore.partnerStatus?.status">{{ statusMessage }}</p>

        <div v-if="!sharingStore.partnerStatus || sharingStore.partnerStatus.status !== 'pending'">
          <p>
            Inserisci la chiave di condivisione fornita dal tuo partner per richiedere l'accesso:
          </p>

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
    </main>
  </div>
</template>

<style scoped>
.dashboard-partner {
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
