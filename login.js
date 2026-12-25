// Get the auth object from firebase.js
import { auth } from "./firebase.js";

// Get the Firebase login function
import { signInWithEmailAndPassword } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Find the login form (your id is all lowercase: "loginform")
const loginForm = document.getElementById("loginform");

// Run this when the Login button submits the form
loginForm.addEventListener("submit", async function (event) {

    // Stop the page from reloading
    event.preventDefault();

    // Read typed values
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        // Ask Firebase to check the email and password
        await signInWithEmailAndPassword(auth, email, password);

        // This line runs only if login worked
        window.location.href = "index.html";

    } catch (error) {
        // Wrong email or password
        if (error.code === "auth/invalid-credential") {
            alert("Incorrect email or password.");
        } else if (error.code === "auth/too-many-requests") {
            alert("Too many attempts. Please try again later.");
        } else {
            alert("Login failed: " + error.message);
        }
    }
});