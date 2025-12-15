<script setup lang="ts">
defineProps({
  stats: {
    type: Object as () => {
      cyclesCount: number
      avgCycleInterval: number
      avgFlowDuration: number
      stdDevInterval: number
    } | null,
    required: false,
    default: null,
  },
})
</script>

<template>
  <div v-if="stats" class="grid grid-cols-1 mb-8 lg:grid-cols-2 gap-3">
    <div
      class="bg-white/80 backdrop-blur-xl border border-white/50 rounded-3xl p-2 shadow-2xl text-center group hover:shadow-3xl transition-all duration-500 hover:-translate-y-2"
    >
      <div
        class="w-20 h-20 mx-auto bg-gradient-to-br from-pink-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-xl mb-4 group-hover:scale-110 transition-transform"
      >
        📊
      </div>
      <h3 class="text-xl font-bold text-gray-800 mb-2">{{ stats.cyclesCount }} Cicli</h3>
      <p
        class="text-2xl font-black bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent"
      >
        {{ stats.avgCycleInterval }}gg
      </p>
      <p class="text-sm text-gray-500 mt-1">Ciclo Medio</p>
    </div>

    <div
      class="bg-white/80 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-2xl text-center group hover:shadow-3xl transition-all duration-500 hover:-translate-y-2"
    >
      <div
        class="w-20 h-20 mx-auto bg-gradient-to-br from-orange-400 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl mb-4 group-hover:scale-110"
      >
        💧
      </div>
      <h3 class="text-xl font-bold text-gray-800 mb-2">Flusso Medio</h3>
      <p
        class="text-2xl font-black bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent"
      >
        {{ stats.avgFlowDuration }}gg
      </p>
      <p class="text-sm text-gray-500 mt-1">±{{ stats.stdDevInterval }}gg</p>
    </div>
  </div>
</template>
