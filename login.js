
// Get the auth object from firebase.js
import { auth } from "./firebase.js";

// Get Firebase authentication functions
import {
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";


// Find the login form
const loginForm = document.getElementById("loginform");

// Run when the Login button is clicked
loginForm.addEventListener("submit", async function (event) {

    // Stop the page from reloading
    event.preventDefault();

    // Read typed values
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        // Ask Firebase to log in the user
        const userCredential =
            await signInWithEmailAndPassword(auth, email, password);

        // Get the logged-in user
        const user = userCredential.user;

        // Check whether email is verified
        if (!user.emailVerified) {
            alert("Please verify your email before accessing Whispr. Check your inbox.");
            await signOut(auth);
            return;
        }
        window.location.href = "index.html";
    } catch (error) {

        // Handle login errors
        if (error.code === "auth/invalid-credential") {
            alert("Incorrect email or password.");

        } else if (error.code === "auth/too-many-requests") {
            alert("Too many attempts. Please try again later.");

        } else {
            alert("Login failed: " + error.message);
        }
    }

});

// Find the Forgot Password link
const forgotPassword = document.getElementById("forgotPassword");

// Run when Forgot Password is clicked
forgotPassword.addEventListener("click", async function (event) {

    // Stop the link from navigating
    event.preventDefault();

    // Get the entered email
    const email = document.getElementById("email").value.trim();

    // Check if email is empty
    if (email === "") {
        alert("Please enter your registered email address.");
        return;
    }

    try {

        // Send password reset email
        await sendPasswordResetEmail(auth, email);

        alert("Password reset link sent! Please check your email.");

    } catch (error) {

        console.error("Password reset error:", error.code);

        alert("Unable to send password reset email. Please check your email and try again.");
    }

});
