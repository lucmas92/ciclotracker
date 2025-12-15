<script setup lang="ts">
import type { CyclePrediction, CycleStats } from '@/serivces/CyclePredictionService.ts'

defineProps({
  predictions: {
    type: Array as () => CyclePrediction[],
    required: true,
  },
  stats: {
    type: Object as () => CycleStats,
    required: true,
  },
})

const formatDate = (date: Date) => {
  return date.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="mb-8">
    <div v-for="prediction in predictions" :key="prediction.cycleNumber" class="mb-3">
      <div
        class="ml-0 px-4 py-4 bg-gradient-to-br from-white/70 to-white rounded-2xl shadow-xl backdrop-blur-xl border border-gray-100 transition-all duration-300"
      >
        <div class="flex justify-between mb-4 md:flex-row md:items-center">
          <h4 class="text-xl font-bold text-gray-800">Inizio Previsto</h4>
          <div class="flex items-center space-x-2">
            <span
              class="px-3 py-1 bg-gradient-to-r from-emerald-100 to-blue-100 text-emerald-800 text-sm font-semibold rounded-full"
            >
              {{ formatDate(prediction.predictedStart) }}
            </span>
            <span
              class="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500"
            >
              {{ prediction.probability }}%
            </span>
          </div>
        </div>

        <!-- Confidence Window -->
        <div class="mb-6">
          <div class="flex items-center space-x-2 mb-3">
            <div class="w-3 h-3 bg-yellow-400 rounded-full"></div>
            <span class="font-semibold text-gray-700"
              >Finestra Confidenza (±{{ Math.round(stats.stdDevInterval * 2) }}gg)</span
            >
          </div>
          <div
            class="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-200"
          >
            <div class="flex items-center justify-between text-sm">
              <span>{{ formatDate(prediction.confidenceWindow.start) }}</span>
              <span class="font-bold text-yellow-700">→</span>
              <span>{{ formatDate(prediction.confidenceWindow.end) }}</span>
            </div>
          </div>
        </div>

        <!-- Key Dates -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            class="text-center p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl border border-pink-100 group-hover:from-pink-100"
          >
            <div class="text-lg font-bold text-pink-600 mb-1">📅 Fine</div>
            <div class="text-sm font-semibold text-gray-800">
              {{ formatDate(prediction.predictedEnd) }}
            </div>
          </div>

          <div
            class="text-center p-4 bg-gradient-to-br from-emerald-50 to-blue-50 rounded-xl border border-emerald-100"
          >
            <div class="text-lg font-bold text-emerald-600 mb-1">🥚 Fertile</div>
            <div class="text-sm font-semibold text-gray-800">
              {{ formatDate(prediction.ovulationWindow.start) }} -
              {{ formatDate(prediction.ovulationWindow.end) }}
            </div>
          </div>

          <div
            class="text-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100"
          >
            <div class="text-lg font-bold text-indigo-600 mb-1">⏱️ Durata</div>
            <div class="text-sm font-semibold text-gray-800">{{ stats.avgFlowDuration }}gg</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
