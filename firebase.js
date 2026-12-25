// Import Firebase functions
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import { getFirestore } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBb2xlIjvIMbL372S_11JvY7AeQs-Nnjwg",
    authDomain: "whispr-18615.firebaseapp.com",
    projectId: "whispr-18615",
    storageBucket: "whispr-18615.firebasestorage.app",
    messagingSenderId: "999531221567",
    appId: "1:999531221567:web:338b0973b4dadadaac5e8a",
    measurementId: "G-RW78PQ3LJK"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);


// Initialize Authentication
export const auth = getAuth(app);


// Initialize Firestore
export const db = getFirestore(app);

console.log("Firebase connected successfully!");