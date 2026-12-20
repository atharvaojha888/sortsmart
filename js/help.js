
document.addEventListener("DOMContentLoaded", () => {

  /* ==========================================
     1. SECOND-LIFE FINDER
  ========================================== */

  const reuseInput = document.getElementById("reuseItemInput");
  const reuseButton = document.getElementById("reuseFindButton");
  const reuseStatus = document.getElementById("reuseStatus");
  const reuseResult = document.getElementById("reuseResult");
  const reuseResultTitle = document.getElementById("reuseResultTitle");
  const reuseResultText = document.getElementById("reuseResultText");

  async function findReuseIdeas(item) {
    if (!reuseInput || !reuseButton) return;

    const cleanItem = item.trim();

    if (!cleanItem) {
      reuseStatus.textContent = "Please enter an item first.";
      reuseStatus.classList.add("error");
      reuseInput.focus();
      return;
    }

    if (cleanItem.length > 100) {
      reuseStatus.textContent = "Please keep the item name under 100 characters.";
      reuseStatus.classList.add("error");
      return;
    }

    reuseButton.disabled = true;
    reuseButton.textContent = "Thinking...";
    reuseInput.disabled = true;

    reuseStatus.classList.remove("error");
    reuseStatus.textContent = "Finding practical second-life ideas...";
    reuseResult.hidden = true;

    try {
      const response = await fetch("http://localhost:3000/reuse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ item: cleanItem })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not generate ideas.");
      }

      if (!data.reply) {
        throw new Error("The AI returned an empty response. Please try again.");
      }

      reuseResultTitle.textContent = `Ideas for ${cleanItem}`;
      reuseResultText.textContent = data.reply;

      reuseResult.hidden = false;
      reuseStatus.textContent = "Here are your reuse ideas.";

    } catch (error) {
      console.error("Second-Life Finder error:", error);

      reuseStatus.textContent =
        error.message === "Failed to fetch"
          ? "Cannot connect to SortSmart AI. Make sure your local server and Ollama are running."
          : error.message;

      reuseStatus.classList.add("error");

    } finally {
      reuseButton.disabled = false;
      reuseButton.innerHTML = 'Find ideas <span aria-hidden="true">→</span>';
      reuseInput.disabled = false;
    }
  }

  if (reuseButton && reuseInput) {
    reuseButton.addEventListener("click", () => {
      findReuseIdeas(reuseInput.value);
    });

    reuseInput.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        findReuseIdeas(reuseInput.value);
      }
    });

    document.querySelectorAll("[data-reuse-item]").forEach(button => {
      button.addEventListener("click", () => {
        const item = button.dataset.reuseItem;
        reuseInput.value = item;
        findReuseIdeas(item);
      });
    });
  }


  /* ==========================================
     2. INTERACTIVE FEEDBACK FORM
  ========================================== */

  const form = document.getElementById("feedbackForm");

  if (!form) return;

  const ratingInputs = Array.from(
    form.querySelectorAll('.feedback-stars input[name="rating"]')
  );

  const ratingDescription = document.getElementById("ratingDescription");
  const feedbackMessage = document.getElementById("feedbackMessage");
  const feedbackQuestion = document.getElementById("feedbackQuestion");
  const feedbackStatus = document.getElementById("feedbackStatus");

  const submitButton = form.querySelector(".help-feedback-submit");

  const ratingLabels = {
    1: "We're sorry your experience wasn't great.",
    2: "Thank you. We'll work on improving.",
    3: "Thanks! There's room for improvement.",
    4: "Great! We're glad you enjoyed it.",
    5: "Excellent! Thank you for your support."
  };

  let selectedRating = 0;

  /* Character counter */

  let characterCounter;

  if (feedbackMessage) {
    feedbackMessage.maxLength = 500;

    characterCounter = document.createElement("div");
    characterCounter.className = "feedback-character-counter";
    characterCounter.textContent = "0 / 500 characters";

    feedbackMessage.insertAdjacentElement("afterend", characterCounter);
  }

  /* Live preview */

  const preview = document.createElement("div");
  preview.className = "feedback-live-preview";

  preview.innerHTML = `
    <div class="feedback-preview-top">
      <span class="feedback-preview-icon">✦</span>
      <div>
        <strong>Your feedback preview</strong>
        <small>See how your response is shaping up.</small>
      </div>
      <span class="feedback-preview-live">LIVE</span>
    </div>

    <div class="feedback-preview-rating">
      <span>YOUR RATING</span>
      <strong class="feedback-preview-stars">Not selected</strong>
    </div>

    <p class="feedback-preview-text">
      Your written feedback will appear here as you type.
    </p>
  `;

  if (feedbackMessage) {
    feedbackMessage.insertAdjacentElement("afterend", preview);
  } else {
    form.appendChild(preview);
  }

  const previewStars = preview.querySelector(".feedback-preview-stars");
  const previewText = preview.querySelector(".feedback-preview-text");

  /* Update rating */

  function updateRating() {
    selectedRating = Number(
      ratingInputs.find(input => input.checked)?.value || 0
    );

    if (previewStars) {
      previewStars.textContent = selectedRating
        ? "★".repeat(selectedRating) + "☆".repeat(5 - selectedRating)
        : "Not selected";
    }

    if (ratingDescription) {
      ratingDescription.textContent = selectedRating
        ? ratingLabels[selectedRating]
        : "Select a rating to share your experience.";
    }
  }

  /* Star rating selection */

  ratingInputs.forEach(input => {
    input.addEventListener("click", function () {
      if (this.dataset.selected === "true") {
        this.checked = false;
        this.dataset.selected = "false";
        updateRating();
      } else {
        ratingInputs.forEach(rating => {
          rating.dataset.selected = "false";
        });

        this.dataset.selected = "true";
      }
    });

    input.addEventListener("change", updateRating);
  });

  /* Character count and preview */

  function updateMessage() {
    if (!feedbackMessage) return;

    const length = feedbackMessage.value.length;

    if (characterCounter) {
      characterCounter.textContent = `${length} / 500 characters`;
      characterCounter.classList.toggle("near-limit", length >= 450);
    }

    previewText.textContent = feedbackMessage.value.trim()
      || "Your written feedback will appear here as you type.";
  }

  if (feedbackMessage) {
    feedbackMessage.addEventListener("input", updateMessage);
  }

  if (feedbackQuestion) {
    feedbackQuestion.addEventListener("input", () => {
      feedbackQuestion.classList.remove("field-error");
    });
  }

  /* Clear validation messages */

  [feedbackMessage, feedbackQuestion].forEach(field => {
    if (!field) return;

    field.addEventListener("input", () => {
      if (feedbackStatus) {
        feedbackStatus.textContent = "";
        feedbackStatus.classList.remove("error");
      }
    });
  });

  /* Submission */

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (feedbackStatus) {
      feedbackStatus.classList.remove("error");
    }

    if (!selectedRating) {
      if (feedbackStatus) {
        feedbackStatus.textContent = "Please select a star rating first.";
        feedbackStatus.classList.add("error");
      }

      ratingInputs[0]?.focus();
      return;
    }

    if (feedbackMessage && !feedbackMessage.value.trim()) {
      if (feedbackStatus) {
        feedbackStatus.textContent = "Please tell us a little about your experience.";
        feedbackStatus.classList.add("error");
      }

      feedbackMessage.focus();
      return;
    }

    if (feedbackStatus) {
      feedbackStatus.textContent =
        "Thank you! Your feedback has been prepared successfully. Online submission is not connected yet.";
    }

    if (submitButton) {
      submitButton.textContent = "Feedback prepared ✓";
      submitButton.disabled = true;
    }

    form.classList.add("feedback-completed");
    preview.classList.add("preview-complete");
  });

  updateRating();
  updateMessage();

});
