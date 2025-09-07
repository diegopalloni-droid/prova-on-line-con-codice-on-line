// Fix: Switched to Firebase v8 namespaced API to resolve module export errors.
import firebase from 'firebase/app';
import 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Aggiunto un controllo più chiaro per aiutare nel debug se le variabili non sono impostate
if (!firebaseConfig.apiKey) {
    throw new Error("Configurazione di Firebase incompleta. Assicurati che il tuo file .env.local esista e contenga le variabili VITE_FIREBASE_... corrette.");
}

// Inizializza Firebase
// Fix: Use Firebase v8 namespaced API for initialization.
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Esporta i servizi Firebase
// Fix: Use Firebase v8 namespaced API to get the auth service.
export const auth = firebase.auth();