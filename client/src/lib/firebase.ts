import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDL71nAaCjJhPQIO6rH3pDKcEt125l-TVk",
  authDomain: "prapthi-9f7b1.firebaseapp.com",
  projectId: "prapthi-9f7b1",
  storageBucket: "prapthi-9f7b1.firebasestorage.app",
  messagingSenderId: "956022848354",
  appId: "1:956022848354:web:9858dbef6259f946b4ca3b",
  measurementId: "G-3QCX537X0S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
