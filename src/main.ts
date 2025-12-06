import './assets/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/auth'; // Importa lo store

const app = createApp(App);

app.use(createPinia());
app.use(router);

// ----------------------------------------------------
// INIZIALIZZAZIONE DELLA SESSIONE DI AUTENTICAZIONE
// ----------------------------------------------------
const authStore = useAuthStore();
authStore.initializeUserSession().then(() => {
    // Quando la sessione è caricata, il router è pronto
    app.mount('#app');
});
