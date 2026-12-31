import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getFunctions, type Functions } from 'firebase/functions';

// Public Firebase Web App config (Google explicitly treats web firebaseConfig as public
// client identifiers; real data security is enforced by Firestore/Storage rules & Auth).
// Environment variables override these defaults when set on Cloudflare/hosting.
const DEFAULT_WEB_CONFIG = {
  apiKey: 'AIzaSyBVzi-OZmBUBuRHe_ieQubbl6vykxpE2TM',
  authDomain: 'rikzen-technology.firebaseapp.com',
  projectId: 'rikzen-technology',
  storageBucket: 'rikzen-technology.firebasestorage.app',
  messagingSenderId: '414613389121',
  appId: '1:414613389121:web:8afaaa7ffc76b8b29f6bc0',
  measurementId: 'G-1N5B74FXDS',
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || DEFAULT_WEB_CONFIG.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || DEFAULT_WEB_CONFIG.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || DEFAULT_WEB_CONFIG.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || DEFAULT_WEB_CONFIG.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || DEFAULT_WEB_CONFIG.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || DEFAULT_WEB_CONFIG.appId,
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID?.trim() || DEFAULT_WEB_CONFIG.measurementId,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const FUNCTIONS_REGION =
  import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION?.trim() || 'asia-south1';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let functionsClient: Functions | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  functionsClient = getFunctions(app, FUNCTIONS_REGION);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { app, auth, db, storage, functionsClient, googleProvider };
