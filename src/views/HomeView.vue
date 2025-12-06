<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const router = useRouter();

/**
 * Controlla lo stato di autenticazione e reindirizza l'utente.
 * Questa logica serve come fallback, dato che la navigazione principale
 * è gestita da `router.beforeEach` in `router/index.ts`.
 */
const checkAuthentication = () => {
  if (authStore.isAuthenticated) {
    const role = authStore.userRole;
    if (role === 'cycle-manager') {
      router.replace({ name: 'CycleManagerDashboard' });
    } else if (role === 'partner') {
      router.replace({ name: 'PartnerDashboard' });
    }
  }
};

// Esegui il controllo appena il componente viene montato
onMounted(checkAuthentication);

// La reattività assicura che se l'utente esegue il logout dalla dashboard,
// torna qui e vede il link di login/registrazione.
</script>

<template>
  <div class="home-container">
    <h1>Ciclo Tracker App 🌸🫂</h1>
    <p>La tua app privata per tracciare il ciclo e condividerlo in modo consapevole.</p>

    <div v-if="!authStore.isAuthenticated">
      <p>Per iniziare, devi accedere o registrarti.</p>
      <router-link :to="{ name: 'LoginRegister' }" class="cta-button">
        Accedi o Registrati
      </router-link>
    </div>

    <div v-else>
      <p>Benvenuto/a, **{{ authStore.user?.username }}**!</p>
      <p>Stai per essere reindirizzato/a al tuo dashboard...</p>

      <button
        @click="checkAuthentication"
        class="cta-button secondary"
      >
        Vai al Dashboard
      </button>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  text-align: center;
  padding: 50px 20px;
}

.home-container h1 {
  color: #d81b60; /* Colore che richiama il tema */
}

.cta-button {
  display: inline-block;
  margin-top: 20px;
  padding: 10px 20px;
  background-color: #f06292;
  color: white;
  text-decoration: none;
  border-radius: 5px;
  font-weight: bold;
  transition: background-color 0.3s ease;
  border: none;
  cursor: pointer;
}

.cta-button:hover {
  background-color: #d81b60;
}

.cta-button.secondary {
  background-color: #90a4ae;
  margin-left: 10px;
}
</style>
