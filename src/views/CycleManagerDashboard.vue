<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCycleStore } from '@/stores/cycle' // Importa il nuovo store
import type { NewCycleEventPayload, CycleEventType } from '@/types/Cycle'
import {
  type CyclePrediction,
  CyclePredictionService,
  type CycleStats,
} from '@/serivces/CyclePredictionService.ts'
import StatsComponent from '@/views/StatsComponent.vue'
import PredictionsComponent from '@/views/PredictionsComponent.vue'

const authStore = useAuthStore()
const cycleStore = useCycleStore()
const stats = ref<CycleStats | null>(null)
const predictions = ref<CyclePrediction[] | null>(null)

// Stato locale per il form di inserimento
const selectedDate = ref(new Date().toISOString().substring(0, 10)) // Oggi in formato YYYY-MM-DD

const errorMessage = ref('')

// se l'evento più recente è di tipo 'START',il ciclo è attivo
const isCycleActive = computed(() => {
  if (cycleStore.events.length === 0) return false
  const latestEvent = cycleStore.events[0]!
  return latestEvent.event_type === 'start'
})

const selectedEventType = ref<CycleEventType | null>(null)

// Carica i dati del ciclo all'ingresso della dashboard
onMounted(async () => {
  await cycleStore.fetchCycleEvents()
  selectedEventType.value = isCycleActive.value ? 'end' : 'start'
  await getStats()
})

const getStats = async () => {
  const service = new CyclePredictionService(cycleStore.events)
  stats.value = service.getStats()
  predictions.value = service.predictNextCycles(3)
}

const handleAddEvent = async () => {
  if (!selectedDate.value) return

  errorMessage.value = ''

  // se la data selezionata è uguale all'evento più recente, mostra un errore
  if (cycleStore.events.length > 0) {
    const latestEvent = cycleStore.events[0]!
    if (latestEvent.event_date === selectedDate.value) {
      errorMessage.value = 'Errore: Esiste già un evento per questa data.'
      return
    }
  }

  const payload: NewCycleEventPayload = {
    event_date: selectedDate.value,
    event_type: selectedEventType.value!,
  }

  try {
    await cycleStore.addCycleEvent(payload)
  } catch (error) {
    errorMessage.value = "Errore durante la registrazione dell'evento."
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
    <div class="mx-auto space-y-8">
      <!-- Welcome Section -->
      <div class="mb-8">
        <h2 class="text-3xl font-bold text-gray-800 mb-2">
          Ciao {{ authStore.user?.username }}! 👥
        </h2>
        <p class="text-gray-600">Dashboard Tracciamento Ciclo Mestruale</p>
      </div>

      <!-- Event Form Card -->
      <div class="bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl p-8">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Nuovo Evento Ciclo</h2>
        <form
          @submit.prevent="handleAddEvent"
          class="flex flex-col lg:flex-row space-y-2 lg:space-y-0 lg:space-x-2"
        >
          <div class="lg:w-1/2">
            <input
              v-model="selectedDate"
              type="date"
              required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-pink-200 focus:border-pink-400 transition-all duration-300 bg-white/50 shadow-sm"
            />
          </div>
          <div v-show="false">
            <label class="block text-sm font-medium text-gray-700 mb-2">Tipo Evento</label>
            <select v-model="selectedEventType" required>
              <option :disabled="isCycleActive" value="start">⭕ Inizio Ciclo</option>
              <option :selected="true" value="end">✅ Fine Ciclo</option>
            </select>
          </div>
          <button
            type="submit"
            class="lg:w-1/2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold py-2 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
          >
            💾 Salva Evento
          </button>
        </form>

        <div v-if="errorMessage" class="mt-4 text-red-500 font-medium">
          {{ errorMessage }}
        </div>
      </div>

      <!-- History Card -->
      <div class="bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl p-8">
        <div class="flex justify-between items-center mb-8">
          <h2 class="text-2xl font-bold text-gray-800">Riepilogo Visione</h2>
        </div>

        <StatsComponent :stats="stats" />

        <PredictionsComponent :stats="stats!" :predictions="predictions!" />

        <div
          class="flex flex-col 2xl:flex-row bg-gradient-to-r from-orange-50 to-pink-50 border-4 border-dashed border-orange-200 rounded-2xl p-4 text-center"
        >
          <div class="flex-1 space-y-4">
            <div
              class="w-24 h-24 mx-auto bg-gradient-to-br from-orange-400 to-pink-400 rounded-full flex items-center justify-center shadow-lg"
            >
              📊
            </div>
            <h3 class="text-2xl font-bold text-gray-800">Storico Tracciamento</h3>
            <div class="mt-8 text-sm" v-for="event in cycleStore.sortedEvents" :key="event.id">
              <div
                v-if="event.event_type === 'start'"
                class="text-center p-2 bg-white rounded-xl shadow-sm border"
              >
                <div class="text-xl font-bold text-orange-500">{{ event.event_date }}</div>
                <div class="text-gray-500">INIZIO</div>
              </div>
              <div v-else class="text-center p-2 bg-white rounded-xl shadow-sm border opacity-50">
                <div class="text-xl font-bold text-green-500">{{ event.event_date }}</div>
                <div class="text-gray-400">FINE</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
