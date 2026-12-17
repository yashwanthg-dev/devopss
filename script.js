
import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// Save student profile in Firestore

async function saveUserProfile(user) {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    const name = document.getElementById("name").value.trim();
    const usn = document.getElementById("usn").value.trim();
    const department = document.getElementById("department").value;

    if (!userSnap.exists()) {
        await setDoc(userRef, {
            name: name || user.displayName || user.email.split("@")[0],
            usn: usn,
            department: department,
            email: user.email,
            role: "student",
            updatedAt: serverTimestamp()
        });
    } else if (userSnap.data().role === "student") {
        const existing = userSnap.data();

        await setDoc(userRef, {
            name: name || existing.name,
            usn: usn || existing.usn || "",
            department: department || existing.department || "",
            email: user.email,
            updatedAt: serverTimestamp()
        }, { merge: true });
    }
}


// Email Login
document.getElementById("loginBtn").addEventListener("click", async () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await saveUserProfile(result.user);
        alert("Login successful!");
        window.location.href = "dashboard.html";
    } catch (error) {
        alert(error.message);
    }
});

// Student Signup
document.getElementById("signupLink").addEventListener("click", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await saveUserProfile(result.user);
        alert("Account created successfully!");
    } catch (error) {
        alert(error.message);
    }
});

// Google Login
document.getElementById("googleBtn").addEventListener("click", async () => {
    const provider = new GoogleAuthProvider();

    try {
        const result = await signInWithPopup(auth, provider);
        await saveUserProfile(result.user);
        alert("Google login successful!");
        window.location.href = "dashboard.html";
    } catch (error) {
        alert(error.message);
    }
});

