<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <div id="app-container" class="min-h-screen bg-gray-50 flex flex-col">
    <header class="bg-white shadow-md sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <!--        link nascosto da mobile ma visibile poi-->
        <RouterLink
          :class="{ 'hidden sm:flex': true }"
          to="/"
          class="flex items-center space-x-2 text-pink-600 hover:text-pink-700 transition duration-150"
        >
          <span class="text-3xl font-extrabold tracking-tight"> 🌸 CicloTracker </span>
        </RouterLink>

        <nav class="flex items-center space-x-4 text-sm font-medium">
          <template v-if="authStore.isAuthenticated">
            <RouterLink
              :to="authStore.userRole === 'cycle-manager' ? '/app/tracker' : '/app/partner'"
              class="text-gray-600 hover:text-pink-600 p-2 rounded-lg transition duration-150"
            >
              Dashboard
            </RouterLink>

            <RouterLink
              v-if="authStore.userRole === 'cycle-manager'"
              to="/app/tracker/sharing"
              class="text-gray-600 hover:text-pink-600 p-2 rounded-lg transition duration-150"
            >
              Condivisione
            </RouterLink>

            <button
              @click="authStore.logout"
              class="px-4 py-2 bg-pink-500 text-white rounded-lg shadow-md hover:bg-pink-600 transition duration-150"
            >
              Logout
            </button>
          </template>

          <template v-else>
            <RouterLink
              to="/login"
              class="text-gray-600 hover:text-pink-600 p-2 rounded-lg transition duration-150"
            >
              Login
            </RouterLink>
            <RouterLink
              to="/register"
              class="px-4 py-2 bg-pink-500 text-white rounded-lg shadow-md hover:bg-pink-600 transition duration-150"
            >
              Registrati
            </RouterLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="flex-grow mx-auto w-full">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* Se hai ancora degli stili globali (come l'importazione di Tailwind),
    assicurati che il tuo main.css contenga le direttive @tailwind.

    Gli stili non-Tailwind qui sotto sono solo un esempio e possono essere eliminati
    se si usano solo classi Tailwind.
*/
.router-link-exact-active {
  /* Evidenzia il link attivo */
  font-weight: bold;
  color: #ec4899; /* pink-500 */
}
</style>
