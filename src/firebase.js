// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage"; // Importar Firebase Storage

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDYyt5MLK33pVR54VMKhsvEp-VoksRtyuY",
  authDomain: "cqfdlima-8a3bb.firebaseapp.com",
  projectId: "cqfdlima-8a3bb",
  storageBucket: "cqfdlima-8a3bb.appspot.com",
  messagingSenderId: "643596407758",
  appId: "1:643596407758:web:24525831a0e1948ee4119f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app); // Inicializar y exportar Storage
