import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// EmityTools Firebase Configuration (loaded from environment variables)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBJc9-HAb7dIS7Kjc4TcFnvUTRkhRI8BjM",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "emitytools.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "emitytools",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "emitytools.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "898614077716",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:898614077716:web:1fae3f53ea4792ff173a01",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-LTPECEDPLK",
};

// Initialize Firebase (Singleton pattern to prevent re-initialization on HMR)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Force reliable HTTPS long-polling so mobile browsers (Safari/Chrome on Jio/Airtel/Wi-Fi)
// never stall with "Failed to get document because the client is offline"
let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
    experimentalForceLongPolling: true,
  });
} catch {
  dbInstance = getFirestore(app);
}

export const db = dbInstance;
export const auth = getAuth(app);
export default app;
