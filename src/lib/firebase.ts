import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, initializeAuth, browserLocalPersistence } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB_EM7ZBO_xkl6w0s54UOZmk9Cqv0bgqEg",
  authDomain: "ehsan-website.firebaseapp.com",
  projectId: "ehsan-website",
  storageBucket: "ehsan-website.firebasestorage.app",
  messagingSenderId: "1081384329293",
  appId: "1:1081384329293:web:403e9921586e05f4e8bc04",
  measurementId: "G-0G9HQBRTVV"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
});

const db = getDatabase(app);

export { app, auth, db };
