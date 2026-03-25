import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAVdP7rz4dc8cfqo3FUA3ttLwU716urOTQ",
  authDomain: "mevalogistics-cdbf0.firebaseapp.com",
  projectId: "mevalogistics-cdbf0",
  storageBucket: "mevalogistics-cdbf0.firebasestorage.app",
  messagingSenderId: "352904539681",
  appId: "1:352904539681:web:6e10a3e324e002a694fd60",
  measurementId: "G-PZBB1JXS3G",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;