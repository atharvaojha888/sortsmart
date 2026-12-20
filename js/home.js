/* =========================================================
   SORTSMART AI — HOMEPAGE INTERACTIONS
   Material Explorer | Scan Insights | Knowledge Quiz
========================================================= */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    /* ================================================
       1. INTERACTIVE MATERIAL EXPLORER
    ================================================ */

const materials = {
  cardboard: {
    title: "Cardboard",
    tag: "MATERIAL 01 / 07",
    description:
      "Cardboard is commonly used in packaging. Clean, dry cardboard may be accepted by local recycling programmes.",
    tip: "Keep cardboard clean and dry before recycling.",
    image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcT5P6zq4HUM4bYz7PnIcbAiKiJ0wagbG5dM840BcfbzKKGxrQq7wP9ISotUpa3vRNtHCHtu4gNugtnlT4MSNDuCHbvDDrJZUnTOrzsMVltNXLsfw_ixIuke-A",
    alt: "hi"
  },

  paper: {
    title: "Paper",
    tag: "MATERIAL 02 / 07",
    description:
      "Paper is used in books, notebooks, newspapers and packaging. Its recyclability depends on its condition and local collection rules.",
    tip: "Keep recyclable paper clean and dry.",
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=85",
    alt: "Paper materials"
  },

  glass: {
    title: "Glass",
    tag: "MATERIAL 03 / 07",
    description:
      "Glass containers can often be reused or recycled. Different types of glass may require different handling.",
    tip: "Follow local glass collection instructions.",
    image:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1000&q=85",
    alt: "Glass bottle"
  },

  metal: {
    title: "Metal",
    tag: "MATERIAL 04 / 07",
    description:
      "Metal is found in cans, containers and everyday objects. Many metal materials can be recovered through appropriate recycling systems.",
    tip: "Empty containers before recycling where appropriate.",
    image:
      "https://selmach.com/wp-content/smush-webp/2018/09/10-things-you-never-realised-you-didnt-know-about-metal-1024x683.jpg.webp",
    alt: "Metal materials"
  },

  plastic: {
    title: "Plastic",
    tag: "MATERIAL 05 / 07",
    description:
      "Plastic products come in many different types. Not every plastic item is accepted by every recycling programme.",
    tip: "Check the plastic type and local acceptance rules.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxynM59nAOtOFkZp0CtfMUrKIzt1r8a-Qi-xL77kaUhAML3WLsIFpkJzI&s=10",
    alt: "Plastic recycling materials"
  },

  organic: {
    title: "Organic",
    tag: "MATERIAL 06 / 07",
    description:
      "Organic waste includes suitable food scraps and garden materials that may be processed through composting.",
    tip: "Separate suitable food and garden scraps for composting.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=85",
    alt: "Fresh organic produce"
  },

  trash: {
    title: "General waste",
    tag: "MATERIAL 07 / 07",
    description:
      "Some items cannot be placed in ordinary recycling streams. Certain products may need specialist collection.",
    tip: "Check for a suitable specialist disposal option.",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1000&q=85",
    alt: "Waste sorting"
  }
};
    const materialTabs = document.querySelectorAll(".ss-material-tab");

    const materialImage = document.getElementById("ss-material-image");
    const materialTag = document.getElementById("ss-material-tag");
    const materialTitle = document.getElementById("ss-material-title");
    const materialDescription = document.getElementById("ss-material-description");
    const materialTip = document.getElementById("ss-material-tip");


function selectMaterial(key) {
  const material = materials[key];

  if (!material) return;

  materialTabs.forEach(tab => {
    const selected = tab.dataset.material === key;

    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });

  if (materialImage) {
    materialImage.style.opacity = "0.25";

    const newImage = new Image();

    newImage.onload = () => {
      materialImage.src = newImage.src;
      materialImage.alt = material.alt;
      materialImage.style.opacity = "1";
    };

    newImage.onerror = () => {
      console.error("Material image failed to load:", material.image);
      materialImage.style.opacity = "1";
    };

    newImage.src = material.image;
  }

  if (materialTag) materialTag.textContent = material.tag;
  if (materialTitle) materialTitle.textContent = material.title;
  if (materialDescription) materialDescription.textContent = material.description;
  if (materialTip) materialTip.textContent = material.tip;
}

// Material selection buttons
materialTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    selectMaterial(tab.dataset.material);
  });
});

// Automatically display Cardboard on initial page load
selectMaterial("cardboard");

    /* ================================================
       2. PERSONAL SCAN ACTIVITY
       Reads existing local SortSmart scan data.
    ================================================ */

    const STORAGE_KEY = "sortsmart-scan-data";

    const totalElement = document.getElementById("ss-total-scans");
    const categoriesElement = document.getElementById("ss-categories-found");
    const mostElement = document.getElementById("ss-most-scanned");
    const latestElement = document.getElementById("ss-latest-scan");

    const knownCategories = [
      "Cardboard",
      "Paper",
      "Glass",
      "Metal",
      "Plastic",
      "Organic",
      "Trash"
    ];

    function normaliseCategory(value) {
      if (typeof value !== "string") return null;

      const cleaned = value.trim().toLowerCase();

      return knownCategories.find(
        category => category.toLowerCase() === cleaned
      ) || null;
    }

    function readScanHistory() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) return [];

        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) return parsed;

        if (parsed && typeof parsed === "object") {
          if (Array.isArray(parsed.recentPredictions)) {
            return parsed.recentPredictions;
          }

          if (Array.isArray(parsed.scans)) {
            return parsed.scans;
          }

          if (Array.isArray(parsed.history)) {
            return parsed.history;
          }

          if (Array.isArray(parsed.records)) {
            return parsed.records;
          }
        }

        return [];
      } catch (error) {
        console.warn("[SortSmart] Could not read scan history:", error);
        return [];
      }
    }

    function getCategory(record) {
      if (typeof record === "string") {
        return normaliseCategory(record);
      }

      if (!record || typeof record !== "object") {
        return null;
      }

      const possibleFields = [
        "category",
        "label",
        "prediction",
        "className",
        "class",
        "name",
        "predictedClass"
      ];

      for (const field of possibleFields) {
        const result = normaliseCategory(record[field]);

        if (result) return result;
      }

      return null;
    }

    function updateActivity() {
      const scans = readScanHistory();

      const counts = {};

      knownCategories.forEach(category => {
        counts[category] = 0;
      });

      const recognised = scans
        .map(getCategory)
        .filter(Boolean);

      recognised.forEach(category => {
        counts[category]++;
      });

      const categoryCount = recognised.length;

      const sorted = Object.entries(counts)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);

      const mostScanned = sorted.length ? sorted[0][0] : "—";

      const latest = recognised.length
        ? recognised[0]
        : "—";

      if (totalElement) {
        totalElement.textContent = scans.length.toLocaleString();
      }

      if (categoriesElement) {
        categoriesElement.textContent = String(sorted.length);
      }

      if (mostElement) {
        mostElement.textContent = mostScanned;
      }

      if (latestElement) {
        latestElement.textContent = latest;
      }

      if (categoryCount > scans.length) {
        console.warn("[SortSmart] Some scan records could not be interpreted.");
      }
    }

    updateActivity();

    window.addEventListener("storage", event => {
      if (event.key === STORAGE_KEY) {
        updateActivity();
      }
    });

    window.addEventListener("pageshow", updateActivity);


    /* ================================================
       3. INTERACTIVE KNOWLEDGE QUIZ
    ================================================ */

    const questions = [
      {
        question: "Why should recyclable paper be kept dry?",
        answers: [
          "It becomes heavier",
          "Wet paper can be harder to recycle",
          "It changes colour"
        ],
        correct: 1,
        explanation:
          "Correct! Moisture can damage paper fibres and make paper recycling more difficult."
      },
      {
        question: "Which action can help cardboard recycling?",
        answers: [
          "Keep it clean and dry",
          "Mix it with food scraps",
          "Soak it in water"
        ],
        correct: 0,
        explanation:
          "Correct! Clean, dry cardboard is generally easier to process in suitable recycling systems."
      },
      {
        question: "Are all plastic items recyclable everywhere?",
        answers: [
          "Yes, all plastics are accepted",
          "Only transparent plastics are accepted",
          "No, acceptance depends on type and local facilities"
        ],
        correct: 2,
        explanation:
          "Correct! Plastic types and local recycling facilities determine what can be accepted."
      },
      {
        question: "What is composting mainly used for?",
        answers: [
          "Suitable organic materials",
          "Glass bottles",
          "Metal cans"
        ],
        correct: 0,
        explanation:
          "Correct! Composting can turn suitable organic materials into a useful soil amendment."
      }
    ];

    let questionIndex = 0;
    let answered = false;

    const questionElement = document.getElementById("ss-quiz-question");
    const optionsElement = document.getElementById("ss-quiz-options");
    const feedbackElement = document.getElementById("ss-quiz-feedback");
    const nextButton = document.getElementById("ss-quiz-next");

    function renderQuestion() {
      const question = questions[questionIndex];

      answered = false;

      if (questionElement) {
        questionElement.textContent = question.question;
      }

      if (feedbackElement) {
        feedbackElement.textContent =
          "Choose an answer to reveal the explanation.";
      }

      if (nextButton) {
        nextButton.hidden = true;
      }

      if (!optionsElement) return;

      optionsElement.innerHTML = "";

      question.answers.forEach((answer, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = answer;

        button.addEventListener("click", () => {
          if (answered) return;

          answered = true;

          const correct = index === question.correct;

          button.classList.add(correct ? "ss-correct" : "ss-wrong");

          Array.from(optionsElement.children).forEach((option, optionIndex) => {
            option.disabled = true;

            if (optionIndex === question.correct) {
              option.classList.add("ss-correct");
            }
          });

          if (feedbackElement) {
            feedbackElement.textContent = correct
              ? question.explanation
              : "Not quite. " + question.explanation;
          }

          if (nextButton) {
            nextButton.hidden = false;
            nextButton.textContent =
              questionIndex === questions.length - 1
                ? "Restart quiz ↗"
                : "Next question ↗";
          }
        });

        optionsElement.appendChild(button);
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", () => {
        questionIndex = (questionIndex + 1) % questions.length;
        renderQuestion();
      });
    }

    renderQuestion();

  });

})();