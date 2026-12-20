import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

// Your Firebase config
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: "factify-ai-1c531.firebaseapp.com",
  projectId: "factify-ai-1c531",
  storageBucket: "factify-ai-1c531.firebasestorage.app",
  messagingSenderId: "742146843270",
  appId: "1:742146843270:web:ff1f1b0c5fe084db166707",
  measurementId: "G-W2JXKDBN0H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// Initialize Firestore
const firestore = getFirestore(app);

export { app, auth, firestore };
