import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from 'firebase/auth';

// Existing Strongs Brazil Firebase Project Configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCcqFI5GyL9dgfC_ZPiR61pU7pLUEDpD9w",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "strongs-v2-51d43.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://strongs-v2-51d43-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "strongs-v2-51d43",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "strongs-v2-51d43.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "282461406755",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:282461406755:web:bf8ef8eaefb3aa1289d396",
};

export const isConfigured =
  Boolean(firebaseConfig.apiKey) &&
  firebaseConfig.apiKey !== "COLE_SUA_NOVA_API_KEY_AQUI" &&
  !firebaseConfig.databaseURL.includes("SEU_NOVO_ID");

let app: FirebaseApp | null = null;
let db: Database | null = null;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isConfigured) {
  try {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    db = getDatabase(app, firebaseConfig.databaseURL);
    auth = getAuth(app);
    auth.languageCode = 'pt-BR';

    googleProvider = new GoogleAuthProvider();
    googleProvider.addScope('email');
    googleProvider.addScope('profile');
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  } catch (error) {
    console.error("Erro ao inicializar Firebase:", error);
  }
}

export const applyAuthPersistence = async (rememberMe: boolean) => {
  if (!auth) return;
  try {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  } catch (e) {
    console.warn("Não foi possível alterar persistência da sessão:", e);
  }
};

export { app, db, auth, googleProvider };