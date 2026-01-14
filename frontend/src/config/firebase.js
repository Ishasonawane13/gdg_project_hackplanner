/**
 * Firebase Configuration for Frontend
 * 
 * SETUP STEPS:
 * 1. Go to https://console.firebase.google.com/
 * 2. Click "Create a project" (or "Add project")
 * 3. Name it "HackPlanner" → Continue
 * 4. Disable Google Analytics (optional) → Create Project
 * 5. Click Web icon (</>) to add a web app
 * 6. Register app name: "hackplanner-web"
 * 7. Copy the firebaseConfig values below
 * 8. Go to "Build" → "Firestore Database" → Create database
 * 9. Start in TEST MODE (for development)
 * 10. Go to "Build" → "Authentication" → Get started
 * 11. Enable "Google" sign-in provider
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Your Firebase configuration
// Replace these with your actual Firebase project config
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Configure Google provider
googleProvider.setCustomParameters({
    prompt: 'select_account' // Always show account selector
});

export default app;
