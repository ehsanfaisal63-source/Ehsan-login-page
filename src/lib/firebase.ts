
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB_EM7ZBO_xkl6w0s54UOZmk9Cqv0bgqEg",
  authDomain: "ehsan-website.firebaseapp.com",
  projectId: "ehsan-website",
  storageBucket: "ehsan-website.firebasestorage.app",
  messagingSenderId: "1081384329293",
  appId: "1:1081384329293:web:1b0d9b61672d8b82e8bc04",
  measurementId: "G-4V9G26MHZE"
};

// Initialize Firebase for SSR
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

// Initialize Analytics only on the client side
let analytics;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, auth, db, analytics };
