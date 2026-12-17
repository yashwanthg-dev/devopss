
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// Paste your Firebase configuration object below
const firebaseConfig = {
  apiKey: "AIzaSyDjS-gQc0rGv5tT9VqtMD9HVUG6t6DvOTI",
  authDomain: "college-event-management-85f0f.firebaseapp.com",
  projectId: "college-event-management-85f0f",
  storageBucket: "college-event-management-85f0f.firebasestorage.app",
  messagingSenderId: "734494590431",
  appId: "1:734494590431:web:62ecf624d26b8e096a706a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication and Firestore
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
