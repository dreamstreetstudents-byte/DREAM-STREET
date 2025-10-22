import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBd4egrcDQ0veOkk1dau11TMOHezDkdE6A",
  authDomain: "rabeeh-b66d3.firebaseapp.com",
  databaseURL: "https://rabeeh-b66d3-default-rtdb.firebaseio.com",
  projectId: "rabeeh-b66d3",
  storageBucket: "rabeeh-b66d3.firebasestorage.app",
  messagingSenderId: "895262965801",
  appId: "1:895262965801:web:1fd01311a442b655aa5c38",
  measurementId: "G-NP9ZJSBQ1K"
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getDatabase(app);

export { app, auth, db };
