import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth'; // Importa il nostro store di Pinia
import HomeView from '@/views/HomeView.vue';
import LoginRegisterView from '@/views/LoginRegisterView.vue'; // La creeremo subito
import CycleManagerDashboard from '@/views/CycleManagerDashboard.vue'; // Pagina Femmina
import PartnerDashboard from '@/views/PartnerDashboard.vue';
import type { UserRole } from '@/types/User.ts'
import CycleSharingManagerView from '@/views/CycleSharingManagerView.vue' // Pagina Maschio

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: HomeView, // Può essere una pagina introduttiva pubblica
    },
    {
      path: '/login',
      name: 'LoginRegister',
      component: LoginRegisterView,
      meta: { requiresAuth: false },
    },
    {
      path: '/register',
      name: 'register',
      component: LoginRegisterView,
      meta: { requiresAuth: false } // Non accessibile se l'utente è loggato
    },
    // Rotte protette dal ruolo
    {
      path: '/app/tracker',
      name: 'CycleManagerDashboard',
      component: CycleManagerDashboard,
      meta: { requiresAuth: true, role: 'cycle-manager' },
    },
    {
      path: '/app/partner',
      name: 'PartnerDashboard',
      component: PartnerDashboard,
      meta: { requiresAuth: true, role: 'partner' },
    },
    {
      path: '/app/tracker/sharing', // NUOVA ROTTA
      name: 'CycleSharingManager',
      component: CycleSharingManagerView,
      meta: { requiresAuth: true, role: 'cycle-manager' },
    },
    {
      path: '/:catchAll(.*)', // Catch-all per pagine 404
      redirect: '/',
    },
  ],
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const userRole = authStore.userRole;

  if (to.meta.requiresAuth && !isAuthenticated) {
    // 1. Se serve login ma non sono loggato -> Vai a login
    return next({ name: 'LoginRegister' });
  }

  if (to.meta.role && isAuthenticated) {
    // 2. Se è specificato un ruolo e sono loggato
    if (to.meta.role !== userRole) {
      // 2a. Se il mio ruolo non corrisponde a quello della rotta, reindirizzo al mio dashboard
      console.warn(`Accesso negato. Ruolo corrente: ${userRole}. Richiesto: ${to.meta.role}. Reindirizzo.`);

      if (userRole === 'cycle-manager') {
          return next({ name: 'CycleManagerDashboard' });
      } else if (userRole === 'partner') {
          return next({ name: 'PartnerDashboard' });
      } else {
          // Se per qualche motivo il ruolo non è definito o non è nessuno dei due
          return next('/');
      }
    }
  }

  if (to.name === 'LoginRegister' && isAuthenticated) {
    // 3. Se provo ad andare alla pagina di login ma sono già loggato, reindirizzo al dashboard
    if (userRole === 'cycle-manager') {
      return next({ name: 'CycleManagerDashboard' });
    } else if (userRole === 'partner') {
      return next({ name: 'PartnerDashboard' });
    }
  }

  // 4. Continua normalmente
  next();
});

// Aggiungi la definizione dei meta tipi per TypeScript
declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth: boolean;
    role?: UserRole; // `UserRole` è il tipo che abbiamo definito in Step 1
  }
}

export default router;
