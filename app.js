const startButton = document.getElementById("startButton");
const welcomeScreen = document.getElementById("welcomeScreen");
const selectionScreen = document.getElementById("selectionScreen");
const videoChoices = document.getElementById("videoChoices");

const topics = [
    { id: "study", title: "📚 Study & Education" },
    { id: "cooking", title: "🍳 Cooking & Food" },
    { id: "travel", title: "✈️ Travel & Adventure" },
    { id: "sports", title: "🏋️ Fitness & Sports" },
    { id: "lifestyle", title: "🌿 Lifestyle & Daily Routine" },
    { id: "motivation", title: "✨ Motivation & Self-growth" }
];

const videoLibrary = {
    study: [
        "5184436-hd_1080_1920_30fps.mp4",
        "8088339-uhd_2160_3840_30fps.mp4",
        "8108850-uhd_2160_4096_25fps.mp4",
        "8471207-uhd_2160_4096_25fps.mp4",
        "8513463-uhd_2160_3840_24fps.mp4"
    ],
    cooking: [
        "5495036-uhd_2160_4096_25fps.mp4",
        "7525485-hd_1080_1920_25fps.mp4",
        "8478034-hd_1080_1920_24fps.mp4",
        "8478147-hd_1080_1920_24fps.mp4",
        "16055296_1080_1920_24fps.mp4"
    ],
    travel: [
        "6318874-uhd_2160_3840_25fps.mp4",
        "14277378_2160_3840_50fps.mp4",
        "14746832_1080_1920_24fps.mp4",
        "19908984-hd_1080_1920_24fps.mp4"
    ],
    sports: [
        "15274666_1080_1920_24fps.mp4",
        "15775134_1440_2560_50fps.mp4",
        "16856416_1080_1920_30fps.mp4",
        "20196832-uhd_2160_3840_60fps.mp4",
        "20521157-uhd_2160_3840_60fps.mp4"
    ],
    lifestyle: [
        "4861116-uhd_2160_4096_25fps.mp4",
        "7218885-uhd_2160_3840_24fps.mp4",
        "8502734-hd_1080_1920_25fps.mp4",
        "8539674-uhd_2160_4096_25fps.mp4",
        "10565898-hd_1080_1920_30fps.mp4"
    ],
    motivation: [
        "3831853-uhd_2160_4096_25fps.mp4",
        "6185623-hd_1080_1920_25fps.mp4",
        "6650932-uhd_2160_3840_30fps.mp4",
        "7202864-uhd_2160_3840_25fps.mp4",
        "14711510_1440_2560_25fps.mp4"
    ]
};

const relatedTopics = {
    study: ["motivation", "lifestyle", "travel"],
    cooking: ["lifestyle", "travel", "motivation"],
    travel: ["lifestyle", "cooking", "motivation"],
    sports: ["lifestyle", "motivation", "cooking"],
    lifestyle: ["cooking", "motivation", "travel"],
    motivation: ["study", "sports", "lifestyle"]
};

const captions = {
    study: "A little progress every day adds up.",
    cooking: "Something delicious is happening here.",
    travel: "There is a whole world waiting for you.",
    sports: "Small steps. Stronger every day.",
    lifestyle: "A glimpse into everyday life.",
    motivation: "Your future starts with today's choices."
};

let selectedTopic = "";
let feedItems = [];
let likedTopics = {};
let followedTopics = new Set();
let observer = null;

if (startButton && welcomeScreen && selectionScreen && videoChoices) {
    startButton.addEventListener("click", () => {
        welcomeScreen.classList.add("hidden");
        selectionScreen.classList.remove("hidden");
        showTopics();
    });
} else {
    console.error("A required welcome screen element is missing.");
}

function showTopics() {
    videoChoices.innerHTML = "";

    topics.forEach(topic => {
        const button = document.createElement("button");
        button.className = "choice-card";
        button.textContent = topic.title;

        button.addEventListener("click", () => {
            selectedTopic = topic.id;
            startFeed();
        });

        videoChoices.appendChild(button);
    });
}

function createFeedOrder() {
    const items = [];

    videoLibrary[selectedTopic].forEach(file => {
        items.push({ topic: selectedTopic, file });
    });

    relatedTopics[selectedTopic].forEach(topic => {
        videoLibrary[topic].forEach(file => {
            items.push({ topic, file });
        });
    });

    return items;
}

function startFeed() {
    selectionScreen.classList.add("hidden");

    let screen = document.getElementById("feedScreen");

    if (!screen) {
        screen = document.createElement("main");
        screen.id = "feedScreen";
        document.body.appendChild(screen);
    }

    likedTopics = {};
    followedTopics = new Set();
    feedItems = createFeedOrder();

    screen.innerHTML = `
        <header class="feed-header">
            <span>THE ALGORITHM KNOWS</span>
            <button id="resetFeed" aria-label="Choose another interest">↻</button>
        </header>
        <div id="feedContainer" class="feed-container"></div>
        <div class="feed-note">
            Educational simulation · No personal data collected
        </div>
    `;

    renderFeed();

    document.getElementById("resetFeed").addEventListener("click", () => {
        if (observer) observer.disconnect();
        screen.remove();
        selectionScreen.classList.remove("hidden");
        showTopics();
    });
}

function renderFeed() {
    const container = document.getElementById("feedContainer");
    container.innerHTML = "";

    feedItems.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "feed-card";

        const video = document.createElement("video");
        video.src = `videos/${item.topic}/${item.file}`;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "metadata";

        const overlay = document.createElement("div");
        overlay.className = "video-overlay";

        const account = document.createElement("p");
        account.className = "account-name";
        account.textContent = `@${item.topic}_daily`;

        const caption = document.createElement("p");
        caption.className = "video-caption";
        caption.textContent = captions[item.topic];

        const actions = document.createElement("div");
        actions.className = "video-actions";

        const like = document.createElement("button");
        like.className = "action-button";
        like.innerHTML = "♡ <span>Like</span>";

        const comment = document.createElement("button");
        comment.className = "action-button";
        comment.innerHTML = "◌ <span>Comment</span>";

        const share = document.createElement("button");
        share.className = "action-button";
        share.innerHTML = "↗ <span>Share</span>";

        const follow = document.createElement("button");
        follow.className = "action-button";
        follow.textContent = "+ Follow";

        like.addEventListener("click", () => {
            const liked = like.classList.toggle("liked");
            like.innerHTML = liked
                ? "♥ <span>Liked</span>"
                : "♡ <span>Like</span>";

            likedTopics[item.topic] =
                (likedTopics[item.topic] || 0) + (liked ? 1 : -1);

            updateRecommendations(index);
        });

        comment.addEventListener("click", () => {
            alert("Comments are simulated in this educational experience.");
        });

        share.addEventListener("click", async () => {
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: "THE ALGORITHM KNOWS",
                        text: "Explore this personalized feed simulation."
                    });
                } catch (error) {}
            } else {
                alert("Sharing is simulated in this experience.");
            }
        });

        follow.addEventListener("click", () => {
            if (followedTopics.has(item.topic)) {
                followedTopics.delete(item.topic);
                follow.textContent = "+ Follow";
            } else {
                followedTopics.add(item.topic);
                follow.textContent = "Following ✓";
            }

            updateRecommendations(index);
        });

        actions.append(like, comment, share, follow);
        overlay.append(account, caption, actions);
        card.append(video, overlay);
        container.appendChild(card);
    });

    setupVideoPlayback();
}

function getTopicScore(topic) {
    let score = (likedTopics[topic] || 0) * 3;

    if (followedTopics.has(topic)) {
        score += 2;
    }

    return score;
}

function updateRecommendations(index) {
    const container = document.getElementById("feedContainer");

    const cards = Array.from(container.children);
    const seen = cards.slice(0, index + 1);
    const unseen = cards.slice(index + 1);

    unseen.sort((a, b) => {
        const topicA = feedItems.find(item =>
            item.file === a.querySelector("video").src.split("/").pop()
        )?.topic;

        const topicB = feedItems.find(item =>
            item.file === b.querySelector("video").src.split("/").pop()
        )?.topic;

        return getTopicScore(topicB) - getTopicScore(topicA);
    });

    [...seen, ...unseen].forEach(card => container.appendChild(card));
}

function setupVideoPlayback() {
    if (observer) observer.disconnect();

    const videos = document.querySelectorAll(".feed-card video");

    observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const video = entry.target;

            if (entry.isIntersecting) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    }, { threshold: 0.65 });

    videos.forEach(video => observer.observe(video));
}