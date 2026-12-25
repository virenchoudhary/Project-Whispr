// Get the auth and database objects you created in firebase.js
import { auth, db } from "./firebase.js";

// Get the Firebase functions for creating an account and saving a name
import { createUserWithEmailAndPassword, updateProfile } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Get the Firebase functions for writing to the database
import { doc, setDoc, serverTimestamp } from
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Find the signup form in the HTML using its id
const signupForm = document.getElementById("signupForm");

// Run this function when the form is submitted.
// "async" lets us use "await" inside it
signupForm.addEventListener("submit", async function (event) {

    // Stop the page from reloading
    event.preventDefault();

    // Read what the user typed; trim() removes extra spaces at the ends
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();

    // Don't trim passwords, because spaces can be part of them
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // A name made only of spaces becomes empty after trim()
    if (name === "") {
        alert("Please enter your name.");
        return; // stop here
    }

    // Both passwords must be the same
    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    // Firebase rejects passwords shorter than 6 characters
    if (password.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
    }

    // "try" holds code that might fail
    try {
        // Create the account and wait for Firebase to reply
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Get the newly created user
        const user = userCredential.user;

        // Save the name on the user's account
        await updateProfile(user, { displayName: name });

        // Save details in the "users" collection; the document id is the user's id
        await setDoc(doc(db, "users", user.uid), {
            name: name,
            email: email,
            createdAt: serverTimestamp() // time from Firebase's server
        });

        alert("Account created successfully!");

        // Go to the main page
        window.location.href = "index.html";

    } catch (error) {
        // This runs if anything inside "try" fails
        if (error.code === "auth/email-already-in-use") {
            alert("This email is already registered. Please log in.");
        } else if (error.code === "auth/invalid-email") {
            alert("Please enter a valid email.");
        } else {
            alert("Signup failed: " + error.message);
        }
    }
});