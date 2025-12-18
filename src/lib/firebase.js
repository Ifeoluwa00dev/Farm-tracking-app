// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDhatCSK0qVE_f4oKHptdyRMoBTomQx2VE",
  authDomain: "farm-tracking-app.firebaseapp.com",
  projectId: "farm-tracking-app",
  storageBucket: "farm-tracking-app.firebasestorage.app",
  messagingSenderId: "1060754864632",
  appId: "1:1060754864632:web:f5a97089f5e9558555be0d",
  measurementId: "G-54GNVEHZ8Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);