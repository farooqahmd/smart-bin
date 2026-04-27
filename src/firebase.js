import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase config pulled from environment variables (see .env.example)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Validate that the essential config values are present
const isConfigured =
  firebaseConfig.databaseURL && firebaseConfig.projectId;

let app = null;
let database = null;

if (isConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);
  } catch (err) {
    console.error('Firebase initialization failed:', err);
  }
} else {
  console.warn(
    'Firebase is not configured. Copy .env.example to .env and fill in your Firebase credentials.'
  );
}

export { database, isConfigured };
