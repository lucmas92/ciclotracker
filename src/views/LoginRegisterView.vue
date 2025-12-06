<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types/User.ts'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// Stato locale per Login/Registrazione
const isLogin = ref(route.path === '/login')
const email = ref('')
const password = ref('')
const username = ref('') // Usato solo per la registrazione
const role = ref<UserRole>('cycle-manager') // Seleziona il ruolo (Cycle Manager o Partner)

const formTitle = computed(() =>
  isLogin.value ? 'Accedi al tuo account' : 'Crea un nuovo account',
)

// Aggiorna lo stato quando la rotta cambia (se si clicca su "Passa a Login/Registrazione")
watch(
  () => route.path,
  (newPath) => {
    isLogin.value = newPath === '/login'
  },
  { immediate: true },
)

// fake login witk ilmassiluca@gmail.com
const fakeLogin = async () => {
  email.value = 'ilmassiluca@gmail.com'
  password.value = 'ciclotracker'
  await handleSubmit()
}

// fake login witk ilmassiluca@gmail.com
const fakeLogin2 = async () => {
  email.value = 'nehaweb357@docsfy.com'
  password.value = 'nehaweb357@docsfy.com'
  await handleSubmit()
}

const handleSubmit = async () => {
  try {
    if (isLogin.value) {
      await authStore.login(email.value, password.value)
    } else {
      await authStore.register(email.value, password.value, username.value, role.value)
    }

    // Reindirizzamento dopo successo (gestito nell'azione dello store)
    // Se la registrazione ha successo, Supabase logga automaticamente l'utente
    await router.push(authStore.userRole === 'cycle-manager' ? '/app/tracker' : '/app/partner')
  } catch (error: any) {
    alert('Errore: ' + error.message)
  }
}
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-[80vh] px-4">
    <div class="w-full max-w-md bg-white p-8 md:p-10 rounded-xl shadow-2xl">
      <h2 class="text-3xl font-extrabold text-gray-900 text-center mb-6">
        {{ formTitle }}
      </h2>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
          <input
            id="email"
            type="email"
            v-model="email"
            required
            class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-pink-500 focus:border-pink-500 transition duration-150"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
          <input
            id="password"
            type="password"
            v-model="password"
            required
            class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-pink-500 focus:border-pink-500 transition duration-150"
          />
        </div>

        <div v-if="!isLogin">
          <label for="username" class="block text-sm font-medium text-gray-700">Nome Utente</label>
          <input
            id="username"
            type="text"
            v-model="username"
            required
            class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-pink-500 focus:border-pink-500 transition duration-150"
          />
        </div>

        <div v-if="!isLogin">
          <label for="role" class="block text-sm font-medium text-gray-700">Il tuo Ruolo</label>
          <select
            id="role"
            v-model="role"
            required
            class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-pink-500 focus:border-pink-500 bg-white transition duration-150"
          >
            <option value="cycle-manager">Cycle Manager (Traccia il ciclo)</option>
            <option value="partner">Partner (Visualizza il ciclo condiviso)</option>
          </select>
        </div>

        <div>
          <button
            type="submit"
            :disabled="authStore.isLoading"
            class="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition duration-150 disabled:opacity-50"
          >
            {{ authStore.isLoading ? 'Caricamento...' : isLogin ? 'Accedi' : 'Registrati' }}
          </button>
          <div>
            <button type="button" @click="fakeLogin">FakeLuca</button>
            <button type="button" @click="fakeLogin2">FakeAlice</button>
          </div>
        </div>
      </form>

      <div class="mt-6 text-center">
        <RouterLink
          :to="isLogin ? '/register' : '/login'"
          class="text-sm text-pink-600 hover:text-pink-500 font-medium transition duration-150"
        >
          {{ isLogin ? 'Non hai un account? Registrati qui' : 'Hai già un account? Accedi qui' }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Rimuoviamo gli stili scoped non necessari, affidandoci totalmente a Tailwind */
</style>
