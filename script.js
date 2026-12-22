const postForm = document.getElementById("createPostForm");
const postContent = document.getElementById("postContent");
const postCategory = document.getElementById("postCategory");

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

