// L'utente può essere un gestore del ciclo o un partner (spettatore)
export type UserRole = 'cycle-manager' | 'partner';

// La struttura dei dati dell'utente
export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  // Aggiungiamo un campo per la relazione di condivisione
  sharedWithId?: string | null; // L'ID dell'utente a cui è collegato (se partner)
  isSharingWithId?: string | null; // L'ID del partner a cui sta condividendo (se cycle-manager)
}
