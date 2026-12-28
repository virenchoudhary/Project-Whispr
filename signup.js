
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    updateProfile,
    sendEmailVerification,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (name === "") {
        alert("Please enter your name.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    if (password.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
    }


    try {

        console.log("Step 1: Creating Firebase account...");
        const userCredential =
            await createUserWithEmailAndPassword(auth, email, password);

        console.log("Step 2: Account created successfully!");
        const user = userCredential.user;
        await updateProfile(user, {
            displayName: name
        });

        console.log("Step 3: Profile updated!");
        await sendEmailVerification(user);
        console.log("Step 4: Verification email sent!");

        await setDoc(doc(db, "users", user.uid), {
            name: name,
            email: email,
            createdAt: serverTimestamp()
        });

        console.log("Step 5: User data saved in Firestore!");
        alert("You are successfully registered! Now before logging in, make sure you verify your email.");
        await signOut(auth);
        window.location.href = "login.html";

    } catch (error) {

        console.error("Signup error:", error.code, error.message);

        if (error.code === "auth/email-already-in-use") {
            alert("This email is already registered. Please log in.");
        }
        else if (error.code === "auth/invalid-email") {
            alert("Please enter a valid email.");
        }
        else {
            alert("Signup failed: " + error.message);
        }
    }
});
