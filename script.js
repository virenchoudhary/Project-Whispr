const postForm = document.getElementById("createPostForm");
const postContent = document.getElementById("postContent");
const postCategory = document.getElementById("postCategory");

//js code for anonymous post
postForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const content = postContent.value.trim();
    const categoryValue = postCategory.value;
    const categoryText = postCategory.options[postCategory.selectedIndex].text;


    if (content === "" || categoryValue === "") {
        alert("Please enter your post and select a category");
        return;
    }

    const postCard = document.createElement("div");
    postCard.className = "post-card";

    const category = document.createElement("p");
    category.className = "category";
    category.textContent = categoryText;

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
    }
    else {
        document.getElementById("home").appendChild(postCard);
    }

    postForm.reset();
    alert("Your anonymous post has been published!");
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

document.getElementById("home").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;

    const actions = button.closest(".post-actions");
    if (!actions) return;

    const postCard = button.closest(".post-card")
    if (!postCard) return;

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
    commentSection.insertBefore(commentList,commentForm);
}

document.querySelectorAll("#home .post-card").forEach(
    setupCommentSection
);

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
