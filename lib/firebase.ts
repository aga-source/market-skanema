import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBCsN1QZvwzg_a6N2AB_-aPL-RT_ES1ltM",
  authDomain: "market-skanema-eb69f.firebaseapp.com",
  projectId: "market-skanema-eb69f",
  storageBucket: "market-skanema-eb69f.firebasestorage.app",
  messagingSenderId: "688332350381",
  appId: "1:688332350381:web:93476d311dca389552f724",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
