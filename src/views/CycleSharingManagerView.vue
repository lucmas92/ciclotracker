<script setup lang="ts">
import { onMounted } from 'vue'
import { useSharingStore } from '@/stores/sharing'

const sharingStore = useSharingStore()

onMounted(() => {
  sharingStore.fetchSharingStatus()
})

const handleGenerateKey = async () => {
  try {
    const key = await sharingStore.generateNewKey()
    alert(`Nuova chiave generata: ${key}. Condividila con il tuo partner.`)
  } catch (error: any) {
    alert('Errore nella generazione della chiave: ' + error.message)
  }
}

const handleRequestAction = async (requestId: string, action: 'accepted' | 'rejected') => {
  try {
    await sharingStore.updateRequestStatus(requestId, action)
    alert(`Richiesta ${action === 'accepted' ? 'accettata' : 'rifiutata'} con successo.`)
    // Dopo l'accettazione, ricarichiamo lo stato per pulire
    await sharingStore.fetchSharingStatus()
  } catch (error: any) {
    alert("Errore nell'azione: " + error.message)
  }
}

const handleRevoke = async () => {
  // La revoca è un po' più complessa: potremmo usare lo stato 'revoked' sulla request
  // o eliminare la request 'accepted'. Per ora usiamo 'revoked' sulla richiesta partnerStatus.
  if (sharingStore.partnerStatus?.request_id) {
    if (confirm("Sei sicuro di voler revocare l'accesso a questo partner?")) {
      await handleRequestAction(sharingStore.partnerStatus.request_id, 'revoked')
      // In questo caso, il partnerStatus viene resettato o aggiornato
      sharingStore.partnerStatus = null
    }
  } else {
    alert('Nessuna condivisione attiva da revocare.')
  }
}
</script>

<template>
  <div class="sharing-manager">
    <div class="header-section">
      <h1>🔗 Gestione Condivisione</h1>
      <p class="subtitle">Gestisci le condivisioni dei tuoi cicli con i tuoi partner</p>
    </div>

    <div class="card invite-card">
      <div class="card-header">
        <h2>🔑 Codice d'Invito</h2>
      </div>
      <div class="card-body">
        <div v-if="sharingStore.activeKey" class="key-active">
          <p class="key-label">La tua chiave attiva:</p>
          <div class="key-code-container">
            <p class="key-code">
              <strong>{{ sharingStore.activeKey.key_code }}</strong>
            </p>
          </div>
          <p class="key-info">
            🕐 Generato il
            {{
              new Date(sharingStore.activeKey.created_at).toLocaleDateString('it-IT', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            }}
          </p>
          <button @click="handleGenerateKey" class="btn secondary-btn">
            <span>🔄</span> Rigenera Nuova Chiave
          </button>
        </div>
        <div v-else class="key-inactive">
          <div class="empty-state">
            <span class="empty-icon">🔐</span>
            <p class="empty-text">Non hai una chiave attiva.</p>
          </div>
          <button
            @click="handleGenerateKey"
            :disabled="sharingStore.loading"
            class="btn primary-btn"
          >
            <span>✨</span> Genera Chiave di Condivisione
          </button>
        </div>
      </div>
    </div>

    <div class="card requests-card">
      <div class="card-header">
        <h2>📬 Richieste in Sospeso</h2>
        <span class="badge" v-if="sharingStore.pendingRequests.length > 0">
          {{ sharingStore.pendingRequests.length }}
        </span>
      </div>
      <div class="card-body">
        <div v-if="sharingStore.loading" class="loading-state">
          <span class="loader"></span>
          <p>Caricamento...</p>
        </div>
        <ul v-else-if="sharingStore.pendingRequests.length > 0" class="request-list">
          <li
            v-for="req in sharingStore.pendingRequests"
            :key="req.request_id"
            class="request-item"
          >
            <div class="request-info">
              <span class="user-icon">👤</span>
              <div class="request-text">
                <span class="request-label">Richiesta da</span>
                <strong class="user-name">{{
                  req.requester_username || 'Utente Sconosciuto'
                }}</strong>
              </div>
            </div>
            <div class="actions">
              <button
                @click="handleRequestAction(req.request_id, 'accepted')"
                class="btn accept-btn"
              >
                <span>✓</span> Accetta
              </button>
              <button
                @click="handleRequestAction(req.request_id, 'rejected')"
                class="btn reject-btn"
              >
                <span>✗</span> Rifiuta
              </button>
            </div>
          </li>
        </ul>
        <div v-else class="empty-state">
          <span class="empty-icon">📭</span>
          <p class="empty-text">Nessuna richiesta di condivisione in sospeso.</p>
        </div>
      </div>
    </div>

    <div class="card status-card">
      <div class="card-header">
        <h2>💫 Stato Relazione Attiva</h2>
      </div>
      <div class="card-body">
        <div v-if="sharingStore.isSharingActive" class="status-active">
          <div class="status-info">
            <span class="status-icon">✅</span>
            <div>
              <p class="status-label">Condivisione <strong>ATTIVA</strong></p>
              <p class="status-description">Hai una condivisione attiva con un partner</p>
            </div>
          </div>
          <button @click="handleRevoke" class="btn revoke-btn">
            <span>🚫</span> Revoca Accesso
          </button>
        </div>
        <div v-else class="status-inactive">
          <span class="status-icon">⚪</span>
          <p class="status-text">Nessuna condivisione attiva in questo momento.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sharing-manager {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

/* Header Section */
.header-section {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.header-section h1 {
  margin: 0 0 10px 0;
  font-size: 2.5em;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.subtitle {
  margin: 0;
  font-size: 1.1em;
  opacity: 0.95;
  font-weight: 300;
}

/* Card Styles */
.card {
  margin-bottom: 24px;
  border-radius: 16px;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 20px 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%);
  border-bottom: 2px solid #e1e8ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 1.4em;
  color: #2c3e50;
  font-weight: 600;
}

.badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.9em;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.card-body {
  padding: 28px 24px;
}

/* Invite Card */
.invite-card {
  border-left: 4px solid #667eea;
}

.key-active,
.key-inactive {
  text-align: center;
}

.key-label {
  font-size: 1.1em;
  color: #5a6c7d;
  margin-bottom: 16px;
  font-weight: 500;
}

.key-code-container {
  background: linear-gradient(135deg, #ffeef8 0%, #fff0f6 100%);
  border: 3px dashed #d81b60;
  border-radius: 12px;
  padding: 20px;
  margin: 20px 0;
  box-shadow: inset 0 2px 8px rgba(216, 27, 96, 0.1);
}

.key-code {
  font-size: 2em;
  color: #d81b60;
  margin: 0;
  font-family: 'Courier New', monospace;
  letter-spacing: 2px;
  font-weight: 700;
}

.key-info {
  color: #718096;
  font-size: 0.95em;
  margin: 16px 0 24px 0;
}

/* Empty States */
.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 4em;
  display: block;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-text {
  color: #718096;
  font-size: 1.1em;
  margin: 0;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 40px 20px;
  color: #718096;
}

.loader {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 4px solid #f3f4f6;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Request List */
.requests-card {
  border-left: 4px solid #f59e0b;
}

.request-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.request-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s ease;
  border-radius: 8px;
  margin-bottom: 8px;
}

.request-item:hover {
  background-color: #f9fafb;
}

.request-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.request-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-icon {
  font-size: 2.5em;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.request-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.request-label {
  color: #718096;
  font-size: 0.9em;
}

.user-name {
  color: #2d3748;
  font-size: 1.2em;
}

.actions {
  display: flex;
  gap: 10px;
}

/* Status Card */
.status-card {
  border-left: 4px solid #10b981;
}

.status-active {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  border-radius: 12px;
}

.status-inactive {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f9fafb;
  border-radius: 12px;
  color: #718096;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-icon {
  font-size: 3em;
}

.status-label {
  margin: 0 0 4px 0;
  font-size: 1.2em;
  color: #065f46;
}

.status-description {
  margin: 0;
  color: #047857;
  font-size: 0.95em;
}

.status-text {
  margin: 0;
  font-size: 1.1em;
}

/* Buttons */
.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 1em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn:active {
  transform: translateY(0);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.primary-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.primary-btn:hover {
  background: linear-gradient(135deg, #5568d3 0%, #654a8e 100%);
}

.secondary-btn {
  background: linear-gradient(135deg, #90a4ae 0%, #78909c 100%);
  color: white;
}

.secondary-btn:hover {
  background: linear-gradient(135deg, #78909c 0%, #607d8b 100%);
}

.accept-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 10px 20px;
  font-size: 0.95em;
}

.accept-btn:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
}

.reject-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  padding: 10px 20px;
  font-size: 0.95em;
}

.reject-btn:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
}

.revoke-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.revoke-btn:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
}

/* Responsive Design */
@media (max-width: 768px) {
  .sharing-manager {
    padding: 12px;
  }

  .header-section h1 {
    font-size: 2em;
  }

  .subtitle {
    font-size: 1em;
  }

  .request-item {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .actions {
    width: 100%;
    justify-content: stretch;
  }

  .actions .btn {
    flex: 1;
  }

  .status-active {
    flex-direction: column;
    gap: 16px;
  }

  .key-code {
    font-size: 1.5em;
  }
}
</style>
