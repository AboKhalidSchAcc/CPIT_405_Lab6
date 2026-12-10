(() => {
  "use strict";

  const DEFAULT_LIKES = 100;
  const DEFAULT_DISLIKES = 20;
  const COOKIE_MAX_AGE = 604800; // 7 days in seconds

  const COOKIE_KEYS = {
    vote: "lab6_vote",
    likes: "lab6_likes",
    dislikes: "lab6_dislikes",
    comments: "lab6_comments",
    hasCommented: "lab6_hasCommented"
  };

  let state = {
    likes: DEFAULT_LIKES,
    dislikes: DEFAULT_DISLIKES,
    vote: null,
    comments: [],
    hasCommented: false
  };

  /**
   * Store a cookie with path=/, SameSite=Lax, and max-age.
   * @param {string} name
   * @param {string} value
   * @param {number} maxAge
   */
  function setCookie(name, value, maxAge = COOKIE_MAX_AGE) {
    document.cookie =
      `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; SameSite=Lax; max-age=${maxAge}`;
  }

  /**
   * Retrieve a decoded cookie value by name, or null if not found.
   * @param {string} name
   * @returns {string | null}
   */
  function getCookie(name) {
    const encodedName = `${encodeURIComponent(name)}=`;
    const cookies = document.cookie ? document.cookie.split(";") : [];

    for (const rawCookie of cookies) {
      const cookie = rawCookie.trim();
      if (cookie.startsWith(encodedName)) {
        const rawValue = cookie.slice(encodedName.length);
        try {
          return decodeURIComponent(rawValue);
        } catch {
          return null;
        }
      }
    }
    return null;
  }

  /**
   * Delete a cookie by setting its max-age to 0.
   * @param {string} name
   */
  function deleteCookie(name) {
    document.cookie = `${encodeURIComponent(name)}=; path=/; SameSite=Lax; max-age=0`;
  }

  /**
   * Parse an integer cookie value safely with a fallback default.
   * @param {string} name
   * @param {number} fallback
   * @returns {number}
   */
  function readIntCookie(name, fallback) {
    const raw = getCookie(name);
    if (raw === null) {
      return fallback;
    }
    const parsed = Number.parseInt(raw, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  }

  /**
   * Parse the JSON comments array cookie safely.
   * @returns {string[]}
   */
  function readCommentsCookie() {
    const raw = getCookie(COOKIE_KEYS.comments);
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
    } catch {
      return [];
    }
  }

  /**
   * Load persisted Lab 6 state from cookies.
   */
  function loadStateFromCookies() {
    const savedVote = getCookie(COOKIE_KEYS.vote);
    const savedComments = readCommentsCookie();
    const hasCommentedFlag = getCookie(COOKIE_KEYS.hasCommented) === "true";

    state = {
      likes: readIntCookie(COOKIE_KEYS.likes, DEFAULT_LIKES),
      dislikes: readIntCookie(COOKIE_KEYS.dislikes, DEFAULT_DISLIKES),
      vote: savedVote === "like" || savedVote === "dislike" ? savedVote : null,
      comments: savedComments,
      hasCommented: hasCommentedFlag || savedComments.length > 0
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    const likeBtn = document.getElementById("likeBtn");
    const dislikeBtn = document.getElementById("dislikeBtn");
    const likeCountEl = document.getElementById("likeCount");
    const dislikeCountEl = document.getElementById("dislikeCount");
    const commentForm = document.getElementById("commentForm");
    const commentInput = document.getElementById("commentInput");
    const submitBtn = document.getElementById("submitBtn");
    const clearBtn = document.getElementById("clearBtn");
    const statusMessageEl = document.getElementById("statusMessage");
    const commentsListEl = document.getElementById("commentsList");
    const emptyCommentsEl = document.getElementById("emptyComments");

    /**
     * Show a status feedback message with a visual tone.
     * @param {string} text
     * @param {"info" | "success" | "warning" | ""} type
     */
    function showStatus(text, type = "info") {
      statusMessageEl.textContent = text;
      statusMessageEl.className = "status-message";
      if (text) {
        statusMessageEl.classList.add("visible", type);
      }
    }

    /**
     * Synchronize the voting buttons and counters with current state.
     */
    function renderVotes() {
      likeCountEl.textContent = String(state.likes);
      dislikeCountEl.textContent = String(state.dislikes);

      const hasVoted = state.vote !== null;
      likeBtn.classList.toggle("selected", state.vote === "like");
      dislikeBtn.classList.toggle("selected", state.vote === "dislike");
      likeBtn.classList.toggle("is-disabled", hasVoted);
      dislikeBtn.classList.toggle("is-disabled", hasVoted);

      likeBtn.setAttribute("aria-pressed", String(state.vote === "like"));
      dislikeBtn.setAttribute("aria-pressed", String(state.vote === "dislike"));
      likeBtn.setAttribute("aria-disabled", String(hasVoted));
      dislikeBtn.setAttribute("aria-disabled", String(hasVoted));
    }

    /**
     * Synchronize the comments list and comment input lock state.
     */
    function renderComments() {
      commentsListEl.innerHTML = "";

      for (const commentText of state.comments) {
        const item = document.createElement("li");
        item.className = "comment-item";
        item.textContent = commentText;
        commentsListEl.appendChild(item);
      }

      emptyCommentsEl.classList.toggle("hidden", state.comments.length > 0);
      commentInput.readOnly = state.hasCommented;
      commentInput.classList.toggle("is-disabled", state.hasCommented);
      submitBtn.classList.toggle("is-disabled", state.hasCommented);
      submitBtn.setAttribute("aria-disabled", String(state.hasCommented));
    }

    /**
     * Handle clicking Like or Dislike.
     * @param {"like" | "dislike"} choice
     */
    function handleVote(choice) {
      if (state.vote !== null) {
        showStatus(
          `You already voted (${state.vote}). Click Clear to reset and vote again.`,
          "warning"
        );
        return;
      }

      if (choice === "like") {
        state.likes += 1;
        setCookie(COOKIE_KEYS.likes, String(state.likes));
      } else {
        state.dislikes += 1;
        setCookie(COOKIE_KEYS.dislikes, String(state.dislikes));
      }

      state.vote = choice;
      setCookie(COOKIE_KEYS.vote, choice);

      renderVotes();
      showStatus(`Thanks for your ${choice}! Your vote has been saved.`, "success");
    }

    /**
     * Handle submitting a new comment.
     * @param {SubmitEvent} event
     */
    function handleCommentSubmit(event) {
      event.preventDefault();

      if (state.hasCommented) {
        showStatus(
          "You have already submitted a comment. Click Clear to reset.",
          "warning"
        );
        return;
      }

      const trimmed = commentInput.value.trim();
      if (!trimmed) {
        showStatus("Please write a comment before submitting.", "warning");
        commentInput.focus();
        return;
      }

      state.comments.push(trimmed);
      state.hasCommented = true;

      setCookie(COOKIE_KEYS.comments, JSON.stringify(state.comments));
      setCookie(COOKIE_KEYS.hasCommented, "true");

      commentInput.value = "";
      renderComments();
      showStatus("Your comment has been submitted and saved.", "success");
    }

    /**
     * Reset all Lab 6 cookies, UI state, and counters.
     */
    function handleClear() {
      for (const key of Object.values(COOKIE_KEYS)) {
        deleteCookie(key);
      }

      state = {
        likes: DEFAULT_LIKES,
        dislikes: DEFAULT_DISLIKES,
        vote: null,
        comments: [],
        hasCommented: false
      };

      commentInput.value = "";
      renderVotes();
      renderComments();
      showStatus("All votes, comments, and cookies have been reset.", "info");
    }

    likeBtn.addEventListener("click", () => handleVote("like"));
    dislikeBtn.addEventListener("click", () => handleVote("dislike"));
    commentForm.addEventListener("submit", handleCommentSubmit);
    clearBtn.addEventListener("click", handleClear);

    loadStateFromCookies();
    renderVotes();
    renderComments();
  });
})();
