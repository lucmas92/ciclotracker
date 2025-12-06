import { computed, ref } from 'vue'
import { defineStore } from 'pinia';
import type { User, UserRole } from '@/types/User';
import { supabase } from '@/supabase';
import router from '@/router' // <-- IMPORTIAMO IL CLIENT SUPABASE

// Helper per convertire il metadato di Supabase nel nostro tipo User
const mapSupabaseUserToAppUser = (sbUser: any): User => {
    // Supabase salva i metadati nella colonna 'user_metadata' nel DB.
    // Dobbiamo recuperare il `role` da lì.
    const role: UserRole = sbUser.user_metadata?.role === 'cycle-manager'
        ? 'cycle-manager'
        : 'partner';

    return {
        id: sbUser.id,
        email: sbUser.email,
        username: sbUser.user_metadata?.username || sbUser.email,
        role: role,
        sharedWithId: sbUser.user_metadata?.sharedWithId || null,
        isSharingWithId: sbUser.user_metadata?.isSharingWithId || null,
    };
};

export const useAuthStore = defineStore('auth', () => {
    const user = ref<User | null>(null);
    const isLoading = ref(false);
    //
    // const isAuthenticated = () => user.value !== null;
    // const userRole = () => user.value?.role as UserRole | null;
    //
    const isAuthenticated = computed(() => user.value !== null);

    // Recupera il ruolo dai metadati dell'utente
    const userRole = computed<UserRole | null>(() => {
        // I metadati sono accessibili tramite user.user_metadata
        return user.value?.role as UserRole | null;
    });

    // ------------------------------------
    // AZIONI DI AUTENTICAZIONE SUPABASE
    // ------------------------------------

    const initializeUserSession = async () => {
        isLoading.value = true;
        try {
            // Verifica la sessione utente corrente
            const { data: { user: sbUser } } = await supabase.auth.getUser();

            if (sbUser) {
                user.value = mapSupabaseUserToAppUser(sbUser);
            } else {
                user.value = null;
            }
        } catch (error) {
            console.error("Error initializing session:", error);
            user.value = null;
        } finally {
            isLoading.value = false;
        }
    };

    const login = async (email: string, password: string) => {
        isLoading.value = true;
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });

            if (error) throw error;
            if (data.user) {
                user.value = mapSupabaseUserToAppUser(data.user);
            }
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        } finally {
            isLoading.value = false;
        }
    };

    const register = async (email: string, password: string, username: string, role: UserRole) => {
        isLoading.value = true;
        try {

            // 1. Registra l'utente (Supabase salva i metadati)
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        username: username,
                        role: role, // Salviamo il ruolo nei metadati dell'utente
                        sharedWithId: null,
                        isSharingWithId: null,
                    }
                }
            });

            if (error) throw error;
            if (data.user) {
                user.value = mapSupabaseUserToAppUser(data.user);
            }
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        } finally {
            isLoading.value = false;
        }
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) console.error("Logout error:", error);
        user.value = null;
        await router.push({ name: 'Home' });
    };

    // Chiama l'inizializzazione all'inizio (es. in main.ts o App.vue)
    // Per ora, lo esportiamo per chiamarlo quando l'app si carica.
    return { user, isAuthenticated, userRole, isLoading, login, register, logout, initializeUserSession };
});
