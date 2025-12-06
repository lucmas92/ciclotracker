<script setup lang="ts">
import { onMounted } from 'vue';
import { useSharingStore } from '@/stores/sharing';

const sharingStore = useSharingStore();

onMounted(() => {
    sharingStore.fetchSharingStatus();
});

const handleGenerateKey = async () => {
    try {
        const key = await sharingStore.generateNewKey();
        alert(`Nuova chiave generata: ${key}. Condividila con il tuo partner.`);
    } catch (error: any) {
        alert('Errore nella generazione della chiave: ' + error.message);
    }
};

const handleRequestAction = async (requestId: string, action: 'accepted' | 'rejected') => {
    try {
        await sharingStore.updateRequestStatus(requestId, action);
        alert(`Richiesta ${action === 'accepted' ? 'accettata' : 'rifiutata'} con successo.`);
        // Dopo l'accettazione, ricarichiamo lo stato per pulire
        await sharingStore.fetchSharingStatus();
    } catch (error: any) {
        alert('Errore nell\'azione: ' + error.message);
    }
};

const handleRevoke = async () => {
    // La revoca è un po' più complessa: potremmo usare lo stato 'revoked' sulla request
    // o eliminare la request 'accepted'. Per ora usiamo 'revoked' sulla richiesta partnerStatus.
    if (sharingStore.partnerStatus?.request_id) {
        if(confirm("Sei sicuro di voler revocare l'accesso a questo partner?")) {
            await handleRequestAction(sharingStore.partnerStatus.request_id, 'revoked');
            // In questo caso, il partnerStatus viene resettato o aggiornato
            sharingStore.partnerStatus = null;
        }
    } else {
        alert("Nessuna condivisione attiva da revocare.");
    }
};
</script>

<template>
  <div class="sharing-manager">
    <h1>🔗 Gestione Condivisione</h1>

    <div class="card">
        <h2>Codice d'Invito</h2>
        <div v-if="sharingStore.activeKey">
            <p>La tua chiave attiva è:</p>
            <p class="key-code">
                <strong>{{ sharingStore.activeKey.key_code }}</strong>
            </p>
            <p class="small">Codice generato il {{ new Date(sharingStore.activeKey.created_at).toLocaleDateString() }}</p>
            <button @click="handleGenerateKey" class="secondary-btn">
                Rigenera Nuova Chiave
            </button>
        </div>
        <div v-else>
            <p>Non hai una chiave attiva.</p>
            <button @click="handleGenerateKey" :disabled="sharingStore.loading">
                Genera Chiave di Condivisione
            </button>
        </div>
    </div>

    <div class="card requests">
        <h2>Richieste in Sospeso ({{ sharingStore.pendingRequests.length }})</h2>
        <p v-if="sharingStore.loading">Caricamento...</p>
        <ul v-else-if="sharingStore.pendingRequests.length > 0" class="request-list">
            <li v-for="req in sharingStore.pendingRequests" :key="req.request_id">
                <span>Richiesta da <strong>{{ req.requester_username || 'Utente Sconosciuto' }}</strong></span>
                <div class="actions">
                    <button @click="handleRequestAction(req.request_id, 'accepted')" class="accept-btn">
                        Accetta
                    </button>
                    <button @click="handleRequestAction(req.request_id, 'rejected')" class="reject-btn">
                        Rifiuta
                    </button>
                </div>
            </li>
        </ul>
        <p v-else>Nessuna richiesta di condivisione in sospeso.</p>
    </div>

    <div class="card active-sharing">
        <h2>Stato Relazione Attiva</h2>
        <p v-if="sharingStore.isSharingActive">
            Condivisione **ATTIVA** con un partner.
            <button @click="handleRevoke" class="reject-btn">Revoca Accesso</button>
        </p>
        <p v-else>Nessuna condivisione attiva in questo momento.</p>
    </div>

  </div>
</template>

<style scoped>
.sharing-manager { max-width: 800px; margin: 0 auto; }
.card { margin-bottom: 20px; padding: 20px; border: 1px solid #eee; border-radius: 8px; background: #fff; }
.key-code { font-size: 1.5em; color: #d81b60; margin: 10px 0; padding: 10px; border: 2px dashed #f06292; }
.request-list { list-style: none; padding: 0; }
.request-list li { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee; }
.actions button { margin-left: 10px; padding: 8px 12px; border: none; border-radius: 4px; cursor: pointer; }
.accept-btn { background-color: #4CAF50; color: white; }
.reject-btn { background-color: #F44336; color: white; }
.secondary-btn { background-color: #90a4ae; color: white; }
</style>
