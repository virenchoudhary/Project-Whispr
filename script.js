import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
// Check the user's authentication status
onAuthStateChanged(auth, async function (user) {

    if (!user) {
        window.location.replace("login.html");
        return;
    }
    // Refresh the user's verification status
    await user.reload();

    if (!user.emailVerified) {

        await signOut(auth);
        alert("Please verify your email before accessing Whispr.");
        window.location.replace("login.html");
        return;

    }
    // Load saved posts after authentication
    await loadPosts();
});


const postForm = document.getElementById("createPostForm");
const postContent = document.getElementById("postContent");
const postCategory = document.getElementById("postCategory");

// Create and save anonymous posts in Firestore

postForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const content = postContent.value.trim();
    const categoryValue = postCategory.value;

    if (content === "" || categoryValue === "") {
        alert("Please enter your post and select a category.");
        return;
    }

    const user = auth.currentUser;

    if (!user || !user.emailVerified) {
        alert("Please log in with a verified email first.");
        return;
    }

    try {

        // Save post in Firestore
        const docRef = await addDoc(collection(db, "posts"), {

            content: content,
            category: categoryValue,
            authorId: user.uid,
            createdAt: serverTimestamp()

        });

        // Create post card after successful saving
        const postCard = document.createElement("div");

        postCard.className = "post-card";
        postCard.dataset.postId = docRef.id;

        const category = document.createElement("p");
        category.classList.add("category");
        category.textContent = categoryValue;

        const heading = document.createElement("h3");
        heading.textContent = "Anonymous Discussion";

        const description = document.createElement("p");
        description.textContent = content;

        postCard.appendChild(category);
        postCard.appendChild(heading);
        postCard.appendChild(description);

        setupVoteCard(postCard);
        setupCommentSection(postCard);

        const firstPost = document.querySelector("#home .post-card");

        if (firstPost) {
            firstPost.before(postCard);
        } else {
            document.getElementById("home").appendChild(postCard);
        }

        postForm.reset();
        alert("Your anonymous post has been published!");

    } catch (error) {
        console.error("Post creation error:", error);
        alert("Unable to publish your post. Please try again.");
    }

});

// js code for voting count
function setupVoteCard(postCard) {
    let actions = postCard.querySelector(".post-actions");
    if (!actions) {
        actions = document.createElement("div");
        actions.className = "post-actions";
        const upvoteButton = document.createElement("button");
        upvoteButton.type = "button";
        const downvoteButton = document.createElement("button");
        downvoteButton.type = "button";

        actions.appendChild(upvoteButton);
        actions.appendChild(downvoteButton);
        postCard.appendChild(actions);
    }

    const buttons = actions.querySelectorAll("button");
    const upvoteButton = buttons[0];
    const downvoteButton = buttons[1];

    if (postCard.dataset.upvotes === undefined) {
        postCard.dataset.upvotes = "0";
    }
    if (postCard.dataset.downvotes === undefined) {
        postCard.dataset.downvotes = "0";
    }
    if (postCard.dataset.myVote === undefined) {
        postCard.dataset.myVote = "0";
    }

    upvoteButton.type = "button";
    downvoteButton.type = "button";
    upvoteButton.textContent = "Upvote " + postCard.dataset.upvotes;
    downvoteButton.textContent = "Downvote " + postCard.dataset.downvotes;

    let saveButton = actions.querySelector(".save-button");
    if (!saveButton) {
        saveButton = Array.from(actions.querySelectorAll("button"))
            .find(button => button.textContent.trim() === "Save");

        if (saveButton) {
            saveButton.classList.add("save-button");
        }
        else {
            saveButton = document.createElement("button");
            saveButton.type = "button";
            saveButton.className = "save-button";
            saveButton.textContent = "Save";

            actions.appendChild(saveButton);
        }
    }

    // Create Delete button
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-post-btn");
    deleteButton.type = "button";

    // Add Delete button to post actions
    actions.appendChild(deleteButton);

    upvoteButton.classList.toggle(
        "selected",
        postCard.dataset.myVote === "1"
    );
    downvoteButton.classList.toggle(
        "selected",
        postCard.dataset.myVote === "-1"
    );
}
document.querySelectorAll("#home .post-card").forEach(setupVoteCard);
const savedPostsList = document.getElementById("savedPostsList");
const emptySavedMessage = document.getElementById("emptySavedMessage");
const savedPostCopies = new Map();

document.getElementById("home").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button || !event.currentTarget.contains(button)) return;

    const actions = button.closest(".post-actions");
    if (!actions) return;

    const postCard = button.closest(".post-card")
    if (!postCard) return;

    if (button.classList.contains("save-button")) {
        const saveButton = button;
        if (postCard.dataset.saved === "true") {
            const savedCopy = savedPostCopies.get(postCard);
            if (savedCopy) {
                savedCopy.remove();
            }
            savedPostCopies.delete(postCard);
            postCard.dataset.saved = "false";
            saveButton.textContent = "Save";
        }
        else {
            const savedCopy = postCard.cloneNode(true);

            savedCopy.querySelector(".post-actions")?.remove();
            savedCopy.querySelector(".comment-section")?.remove();

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "Remove Saved";

            removeButton.addEventListener("click", function () {
                savedCopy.remove();
                postCard.dataset.saved = "false";
                saveButton.textContent = "Save";

                savedPostCopies.delete(postCard);
                emptySavedMessage.hidden = savedPostsList.children.length > 0;
            });
            savedCopy.appendChild(removeButton);
            savedPostsList.appendChild(savedCopy);
            savedPostCopies.set(postCard, savedCopy);

            postCard.dataset.saved = "true";
            saveButton.textContent = "Saved";
        }
        emptySavedMessage.hidden = savedPostsList.children.length > 0;
        return;
    }

    if (button.classList.contains("delete-post-btn")) {
        if (!confirm("Are you sure you want to delete this post?")) return;

        // Also remove it from Saved Posts
        const savedCopy = savedPostCopies.get(postCard);
        if (savedCopy) {
            savedCopy.remove();
            savedPostCopies.delete(postCard);
        }
        emptySavedMessage.hidden = savedPostsList.children.length > 0;

        postCard.remove();
        return;
    }
    const buttons = actions.querySelectorAll("button");
    const upvoteButton = buttons[0];
    const downvoteButton = buttons[1];

    let newVote;
    if (button === upvoteButton) {
        newVote = 1;
    }
    else if (button === downvoteButton) {
        newVote = -1;
    }
    else {
        return;
    }

    let previousVote = Number(postCard.dataset.myVote);
    let upvotes = Number(postCard.dataset.upvotes);
    let downvotes = Number(postCard.dataset.downvotes);

    if (previousVote === 1) {
        upvotes--;
    }
    else if (previousVote === -1) {
        downvotes--;
    }

    if (previousVote === newVote) {
        postCard.dataset.myVote = "0";
    }
    else {
        postCard.dataset.myVote = String(newVote);
        if (newVote === 1) {
            upvotes++;
        }
        else {
            downvotes++;
        }
    }

    postCard.dataset.upvotes = String(upvotes);
    postCard.dataset.downvotes = String(downvotes);

    upvoteButton.textContent = "Upvote " + upvotes;
    downvoteButton.textContent = "Downvote " + downvotes;

    upvoteButton.classList.toggle(
        "selected",
        postCard.dataset.myVote === "1"
    );
    downvoteButton.classList.toggle(
        "selected",
        postCard.dataset.myVote === "-1"
    );

});

//js code for comments

function setupCommentSection(postCard) {
    let commentSection = postCard.querySelector(".comment-section");

    if (!commentSection) {
        commentSection = document.createElement("div");
        commentSection.className = "comment-section";
        const heading = document.createElement("h4");
        heading.textContent = "Comments";
        commentSection.appendChild(heading);
        postCard.appendChild(commentSection);
    }

    let commentList = commentSection.querySelector(".comment-list");
    if (!commentList) {
        commentList = document.createElement("div");
        commentList.className = "comment-list";
        commentSection.appendChild(commentList);
    }
    let commentForm = commentSection.querySelector("form");
    if (!commentForm) {
        commentForm = document.createElement("form");
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Write a comment...";
        input.required = true;

        const button = document.createElement("button");
        button.type = "submit";
        button.textContent = "Comment";

        commentForm.appendChild(input);
        commentForm.appendChild(button);
        commentSection.appendChild(commentForm);
    }
    commentSection.insertBefore(commentList, commentForm);
}

document.querySelectorAll("#home .post-card").forEach(
    setupCommentSection
);

// Load posts from Firestore

async function loadPosts() {

    try {
        const postsQuery = query(
            collection(db, "posts"),
            orderBy("createdAt", "desc")
        );

        const querySnapshot = await getDocs(postsQuery);
        const home = document.getElementById("home");
        // Remove previously displayed post cards
        home.querySelectorAll(".post-card").forEach(function (card) {
            card.remove();
        });

        // Display posts from Firestore
        querySnapshot.forEach(function (documentSnapshot) {

            const post = documentSnapshot.data();

            const postCard = document.createElement("div");

            postCard.className = "post-card";
            postCard.dataset.postId = documentSnapshot.id;

            const category = document.createElement("p");
            category.className = "category";
            category.textContent = post.category;

            const heading = document.createElement("h3");
            heading.textContent = "Anonymous Discussion";

            const description = document.createElement("p");
            description.textContent = post.content;

            postCard.appendChild(category);
            postCard.appendChild(heading);
            postCard.appendChild(description);

            setupVoteCard(postCard);
            setupCommentSection(postCard);

            home.appendChild(postCard);

        });

    } catch (error) {
        console.error("Error loading posts:", error);
        alert("Unable to load posts from Firestore.");
    }
}

document.getElementById("home").addEventListener(
    "submit",
    function (event) {
        const commentForm = event.target;
        if (!commentForm.closest(".comment-section")) {
            return;
        }
        event.preventDefault();
        const postCard = commentForm.closest(".post-card");
        if (!postCard) return;

        const commentInput = commentForm.querySelector("input");
        const commentText = commentInput.value.trim();

        if (commentText === "") {
            alert("please write a comment first!");
            return;
        }

        const commentList = postCard.querySelector(".comment-list");
        const commentCard = document.createElement("div");
        commentCard.className = "comment-card";

        const anonymousName = document.createElement("strong");
        anonymousName.textContent = "Anonymous Student";

        const comment = document.createElement("p");
        comment.textContent = commentText;

        commentCard.appendChild(anonymousName);
        commentCard.appendChild(comment);

        commentList.appendChild(commentCard);

        commentForm.reset();
    }
);

// js code for poll system

const createPollForm = document.getElementById("createPollForm");
const pollQuestion = document.getElementById("pollQuestion");
const pollOptionsContainer = document.getElementById("pollOptionsContainer");
const addOptionButton = document.getElementById("addOptionButton");
const pollList = document.getElementById("pollList");

// Adding new options dynamically

// Function to update option numbers

function updateOptionNumbers() {

    const optionRows = pollOptionsContainer.querySelectorAll(".option-row");

    optionRows.forEach(function (row, index) {

        const input = row.querySelector(".poll-option");

        input.placeholder = "Option " + (index + 1);

    });

}


// Function to create a new option

function createOptionRow() {
    const optionRow = document.createElement("div");
    optionRow.className = "option-row";

    // Creating input field
    const newOption = document.createElement("input");
    newOption.type = "text";
    newOption.className = "poll-option";
    newOption.required = true;

    // Creating remove button
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-option";
    removeButton.textContent = "Remove";

    // Adding input and button to row
    optionRow.appendChild(newOption);
    optionRow.appendChild(removeButton);

    // Adding row to container
    pollOptionsContainer.appendChild(optionRow);
    updateOptionNumbers();
}

// Add Option Button Function
addOptionButton.addEventListener("click", function () {
    const currentOptions = pollOptionsContainer.querySelectorAll(".poll-option");

    if (currentOptions.length >= 10) {
        alert("Maximum 10 options are allowed!");
        return;
    }
    createOptionRow();
});

// Remove Option Button Function
pollOptionsContainer.addEventListener("click", function (event) {
    if (!event.target.classList.contains("remove-option")) {
        return;
    }

    const currentOptions = pollOptionsContainer.querySelectorAll(".poll-option");

    // Keep minimum two options
    if (currentOptions.length <= 2) {
        alert("A poll must have at least two options!");
        return;
    }

    // Removing selected option row
    const optionRow = event.target.closest(".option-row");
    optionRow.remove();

    updateOptionNumbers();
});



function createPollCard(question, options) {
    const pollCard = document.createElement("div");
    pollCard.className = "poll-card";
    const heading = document.createElement("h4");
    heading.textContent = question;
    pollCard.appendChild(heading);
    const voteForm = document.createElement("form");
    voteForm.className = "vote-form";
    const pollId = "poll-" + Date.now() + "-" + Math.random();
    // Creating options
    options.forEach(function (option, index) {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = pollId;
        radio.value = index;
        radio.required = true;
        label.appendChild(radio);
        label.appendChild(document.createTextNode(" " + option));
        voteForm.appendChild(label);
    });

    // Creating vote button

    const voteButton = document.createElement("button");
    voteButton.type = "submit";
    voteButton.textContent = "Vote";
    voteForm.appendChild(voteButton);

    // Creating results container
    const resultsContainer = document.createElement("div");
    resultsContainer.className = "poll-results";
    resultsContainer.hidden = true;

    // Creating result entries
    options.forEach(function (option) {
        const resultItem = document.createElement("p");
        resultItem.className = "poll-result-item";
        resultItem.textContent = option + ": 0 votes (0%)";
        resultsContainer.appendChild(resultItem);
    });
    // Adding verything to poll card
    pollCard.appendChild(voteForm);
    pollCard.appendChild(resultsContainer);
    // Storing vote counts
    pollCard.dataset.votes = JSON.stringify(options.map(() => 0));
    pollCard.dataset.hasVoted = "false";
    // Adding poll to page
    pollList.appendChild(pollCard);
}
// Handling vote submission
pollList.addEventListener("submit", function (event) {
    const voteForm = event.target;
    if (!voteForm.classList.contains("vote-form")) {
        return;
    }
    event.preventDefault();

    const pollCard = voteForm.closest(".poll-card");
    // Checking whether user has already voted
    if (pollCard.dataset.hasVoted === "true") {
        alert("You have already voted in this poll!");
        return;
    }

    // Getting selected option
    const selectedOption = voteForm.querySelector(
        'input[type="radio"]:checked'
    );
    if (!selectedOption) {
        alert("Please select an option first!");
        return;
    }

    // Updating vote count
    const votes = JSON.parse(pollCard.dataset.votes);
    const selectedIndex = Number(selectedOption.value);
    votes[selectedIndex]++;
    // Calculating total votes
    const totalVotes = votes.reduce(function (total, current) {
        return total + current;
    }, 0);
    // Displaying poll results
    const resultItems = pollCard.querySelectorAll(".poll-result-item");
    resultItems.forEach(function (item, index) {

        const percentage = (votes[index] / totalVotes) * 100;

        item.textContent =
            item.textContent.split(":")[0] +
            ": " + votes[index] +
            " votes (" + percentage.toFixed(1) + "%)";

    });

    // Saving updated vote information

    pollCard.dataset.votes = JSON.stringify(votes);
    pollCard.dataset.hasVoted = "true";

    // Showing results

    pollCard.querySelector(".poll-results").hidden = false;

    // Disabling voting after submission

    voteForm.querySelectorAll("input").forEach(function (input) {
        input.disabled = true;
    });
    voteForm.querySelector("button").disabled = true;
    voteForm.querySelector("button").textContent = "Voted";
});

// Handling creation of a new poll

createPollForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const question = pollQuestion.value.trim();

    // Getting all options

    const options = Array.from(pollOptionsContainer.querySelectorAll(".poll-option")).map(function (input) {
        return input.value.trim();
    });

    if (question === "" || options.some(option => option === "")) {
        alert("Please fill all poll fields!");
        return;
    }

    // Creating new poll
    createPollCard(question, options);

    createPollForm.reset();
    alert("Your poll has been created successfully!");
});

// Displaying an existing sample poll

createPollCard(

    "Which is your favourite campus food?",
    ["Pizza", "Burger", "Sandwich"]
);

// Search and Filter Posts


const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const home = document.getElementById("home");

// Left sidebar categories
const sidebarCategories = document.getElementById("sidebarCategories");

// Store currently selected category
let activeCategory = "all";

// Function to search and filter posts
function filterPosts() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value.toLowerCase();
    const posts = home.querySelectorAll(".post-card");
    posts.forEach(function (post) {

        const postText = post.textContent.toLowerCase();
        const postCategory = post.querySelector(".category");

        const categoryText = postCategory
            ? postCategory.textContent.trim().toLowerCase()
            : "";

        // Category dropdown condition
        const matchesDropdown =
            selectedCategory === "all" ||
            categoryText === selectedCategory;

        // Sidebar category condition
        const matchesSidebar =
            activeCategory === "all" ||
            categoryText === activeCategory;

        // Search condition
        const matchesSearch = postText.includes(searchValue);
        // Display matching posts
        if (matchesDropdown && matchesSidebar && matchesSearch) {
            post.style.display = "";
        } else {
            post.style.display = "none";
        }
    });
}

// Search posts
searchInput.addEventListener("input", filterPosts);
// Filter using dropdown
categoryFilter.addEventListener("change", filterPosts);
// Filter using sidebar categories
sidebarCategories.addEventListener("click", function (event) {
    if (event.target.tagName === "LI") {

        // Get selected category
        activeCategory = event.target.dataset.category;
        // Remove active class from all categories
        const categoryItems = sidebarCategories.querySelectorAll("li");
        categoryItems.forEach(function (item) {
            item.classList.remove("active");
        });

        // Highlight selected category
        event.target.classList.add("active");
        // Synchronize dropdown
        categoryFilter.value = activeCategory;
        // Apply filtering
        filterPosts();
    }

});

// Find the logout link
const logoutBtn = document.getElementById("logoutBtn");

// Add logout functionality
logoutBtn.addEventListener("click", async function (event) {

    event.preventDefault();
    try {
        await signOut(auth);
        alert("You have logged out successfully!");
        window.location.replace("firstpage.html");
    } catch (error) {
        console.error("Logout error:", error.message);
        alert("Unable to logout. Please try again.");
    }

});