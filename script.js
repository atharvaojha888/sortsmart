
// SORTSMART AI — Main Image Recognition Scanner
// Includes Smart Scan Validation

const imageInput = document.getElementById("imageInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const result = document.getElementById("result");

const STORAGE_KEY = "sortsmart-scan-data";
const CONFIDENCE_LIMIT = 0.60;
const CLOSE_PREDICTION_GAP = 0.12;
const HIGH_CONFIDENCE_LIMIT = 0.85;

let wasteModel = null;
let lastPredictions = null;
let previewURL = null;

// SEVEN SUPPORTED WASTE CATEGORIES

const categories = [
  "Cardboard",
  "Paper",
  "Glass",
  "Metal",
  "Plastic",
  "Organic",
  "Trash"
];

// GENERAL DISPOSAL GUIDANCE

const disposalGuides = {
  Cardboard: {
    description: "Cardboard packaging and delivery boxes.",
    steps: [
      "Keep cardboard clean and dry.",
      "Remove loose packaging materials.",
      "Flatten boxes to save space.",
      "Check local cardboard recycling instructions."
    ]
  },

  Paper: {
    description: "Newspapers, notebooks and office paper.",
    steps: [
      "Keep recyclable paper clean and dry.",
      "Separate paper from other materials.",
      "Check local rules for coated or laminated paper.",
      "Use paper recycling facilities where available."
    ]
  },

  Glass: {
    description: "Glass jars and beverage bottles.",
    steps: [
      "Check whether glass recycling is available locally.",
      "Follow local instructions for separating glass.",
      "Not all types of glass are recyclable.",
      "Ask a responsible adult for help with broken glass."
    ]
  },

  Metal: {
    description: "Aluminium cans and metal containers.",
    steps: [
      "Check which metals your local recycler accepts.",
      "Keep recyclable containers reasonably clean.",
      "Separate metal from other packaging if required.",
      "Follow local collection instructions."
    ]
  },

  Plastic: {
    description: "Plastic bottles and food packaging.",
    steps: [
      "Look for the plastic identification symbol.",
      "Check which plastic types are accepted locally.",
      "Separate materials when instructed.",
      "Not all plastic items are recyclable."
    ]
  },

  Organic: {
    description: "Fruit peels, vegetable scraps and garden waste.",
    steps: [
      "Check whether local organic-waste collection exists.",
      "Use a designated organic-waste container if available.",
      "Keep non-organic materials separate.",
      "Follow local composting guidance."
    ]
  },

  Trash: {
    description: "Items that do not clearly fit the other categories.",
    steps: [
      "Check whether the item belongs in general waste.",
      "Look for a specialist collection option if needed.",
      "Do not put hazardous items into ordinary waste.",
      "Follow your local waste authority's instructions."
    ]
  }
};

// READ SAVED SCAN HISTORY

function getScanData() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );

    return {
      totalScans: Number(saved.totalScans) || 0,
      categoryCounts: saved.categoryCounts || {},
      recentPredictions: Array.isArray(saved.recentPredictions)
        ? saved.recentPredictions
        : []
    };

  } catch (error) {
    console.error("Unable to read scan history:", error);

    return {
      totalScans: 0,
      categoryCounts: {},
      recentPredictions: []
    };
  }
}

// SAVE SCAN HISTORY

function saveScanData(data) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );

    window.dispatchEvent(
      new Event("sortsmart-scan-data-changed")
    );

  } catch (error) {
    console.error("Unable to save scan history:", error);
  }
}

// RECORD A NEW SCAN

function recordScan(predictions) {
  const data = getScanData();
  const bestPrediction = predictions[0];

  const category = bestPrediction.category;
  const confidence = bestPrediction.confidence;

  data.totalScans++;

  if (confidence >= CONFIDENCE_LIMIT) {
    const matchingKey = Object.keys(data.categoryCounts).find(
      key => key.trim().toLowerCase() === category.toLowerCase()
    );

    const key = matchingKey || category;

    data.categoryCounts[key] =
      (Number(data.categoryCounts[key]) || 0) + 1;
  }

  data.recentPredictions.unshift({
    category,
    confidence,

    topTwo: predictions.slice(0, 2).map(item => ({
      category: item.category,
      confidence: item.confidence
    })),

    timestamp: new Date().toISOString()
  });

  data.recentPredictions =
    data.recentPredictions.slice(0, 10);

  saveScanData(data);
}

// DISPLAY DISPOSAL GUIDANCE

function showDisposalGuide(category) {
  const guide = disposalGuides[category];

  if (!guide) return "";

  const steps = guide.steps
    .map(step => `<li>${step}</li>`)
    .join("");

  return `
    <section class="disposal-result">
      <h3>Disposal Guidance</h3>
      <p>${guide.description}</p>

      <ul class="guide-list">
        ${steps}
      </ul>

      <p class="disposal-note">
        Always check your local waste authority's instructions.
      </p>
    </section>
  `;
}

// SMART SCAN VALIDATION

function validatePrediction(predictions) {
  const best = predictions[0];
  const second = predictions[1];

  const confidence = best.confidence;

  const gap = second
    ? confidence - second.confidence
    : 1;

  if (confidence < CONFIDENCE_LIMIT) {
    return {
      status: "warning",
      title: "Low confidence",
      message:
        "SortSmart is not confident enough about this prediction. Try uploading a clearer image with the complete item visible."
    };
  }

  if (gap < CLOSE_PREDICTION_GAP) {
    return {
      status: "warning",
      title: "Two predictions are very close",
      message:
        "The model found two similar possibilities. Please check the item's actual material before relying on this result."
    };
  }

  if (confidence < HIGH_CONFIDENCE_LIMIT) {
    return {
      status: "review",
      title: "Prediction needs a quick review",
      message:
        "SortSmart has suggested a category, but the result is not highly confident. Compare it with the actual item."
    };
  }

  return {
    status: "success",
    title: "Strong prediction",
    message:
      "The model strongly favours this category. However, confidence does not guarantee that the prediction is correct."
  };
}

// DISPLAY VALIDATION MESSAGE

function showValidationMessage(validation) {
  const className =
    validation.status === "success"
      ? "validation-success"
      : validation.status === "review"
        ? "validation-review"
        : "validation-warning";

  const icon =
    validation.status === "success"
      ? "✓"
      : "!";

  return `
    <div class="validation-panel ${className}">
      <h3>${icon} ${validation.title}</h3>
      <p>${validation.message}</p>
    </div>
  `;
}

// DISPLAY SCAN RESULT

function showRecognitionResult(predictions) {
  const best = predictions[0];
  const second = predictions[1];

  const validation = validatePrediction(predictions);

  const secondResult = second
    ? `
      <p>
        Second prediction:
        <strong>${second.category}</strong>
        (${(second.confidence * 100).toFixed(1)}%)
      </p>
    `
    : "";

  result.innerHTML = `
    <div class="result-box">

      <h2>AI Recognition Result</h2>

      <p>Detected category:</p>

      <h3>${best.category}</h3>

      <p>
        Model confidence:
        <strong>${(best.confidence * 100).toFixed(1)}%</strong>
      </p>

      ${secondResult}

      ${showValidationMessage(validation)}

      <p class="validation-note">
        SortSmart currently supports seven waste categories.
        An item outside these categories may still receive
        the closest available label.
      </p>

      ${showDisposalGuide(best.category)}

    </div>
  `;
}

// DISPLAY LOW-CONFIDENCE RESULT

function showLowConfidenceResult(predictions) {
  showRecognitionResult(predictions);
}

// LOAD TEACHABLE MACHINE MODEL

async function loadWasteModel() {
  try {
    if (!window.tmImage) {
      throw new Error(
        "The Teachable Machine library did not load."
      );
    }

    if (analyzeBtn) {
      analyzeBtn.disabled = true;
      analyzeBtn.textContent = "Loading SortSmart AI...";
    }

    wasteModel = await tmImage.load(
      "./model/model.json",
      "./model/metadata.json"
    );

    if (analyzeBtn) {
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = "Analyze Item";
    }

    if (result) {
      result.innerHTML = `
        <p class="success-message">
          SortSmart AI is ready. Select an image to begin.
        </p>
      `;
    }

  } catch (error) {
    console.error("Model loading error:", error);

    if (analyzeBtn) {
      analyzeBtn.disabled = true;
    }

    if (result) {
      result.innerHTML = `
        <div class="result-box">
          <h3>Unable to load SortSmart AI</h3>

          <p>
            Check that the model folder contains model.json,
            metadata.json and the model weights file.
          </p>

          <p>
            Also check your internet connection and reload the page.
          </p>
        </div>
      `;
    }
  }
}

// CREATE IMAGE PREVIEW

function showImagePreview(file) {
  const previewContainer =
    document.getElementById("imagePreview");

  const previewImage =
    document.getElementById("previewImage");

  if (previewURL) {
    URL.revokeObjectURL(previewURL);
    previewURL = null;
  }

  previewURL = URL.createObjectURL(file);

  if (previewImage) {
    previewImage.src = previewURL;
    previewImage.hidden = false;

  } else if (previewContainer) {
    previewContainer.innerHTML = `
      <img
        id="previewImage"
        class="preview-image"
        src="${previewURL}"
        alt="Selected household item preview">
    `;
  }
}

// CONVERT MODEL OUTPUT INTO SORTED PREDICTIONS

function preparePredictions(rawPredictions) {
  return rawPredictions
    .map(item => ({
      category: String(item.className || "Unknown").trim(),
      confidence: Number(item.probability)
    }))
    .filter(item =>
      categories.includes(item.category) &&
      Number.isFinite(item.confidence) &&
      item.confidence >= 0 &&
      item.confidence <= 1
    )
    .sort((a, b) => b.confidence - a.confidence);
}

// ANALYZE SELECTED IMAGE

async function analyzeImage() {
  if (!imageInput || !analyzeBtn || !result) return;

  const file = imageInput.files[0];

  if (!file) {
    result.textContent = "Please select an image first.";
    return;
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    result.textContent =
      "Please select a JPG, PNG or WEBP image.";

    return;
  }

  if (!wasteModel) {
    result.textContent =
      "SortSmart AI is still loading.";

    return;
  }

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";

  let imageURL = null;

  try {
    imageURL = URL.createObjectURL(file);

    const image = new Image();

    image.src = imageURL;

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });

    // BASIC IMAGE SIZE VALIDATION

    if (image.naturalWidth < 80 || image.naturalHeight < 80) {
      result.innerHTML = `
        <div class="result-box validation-warning">
          <h3>Image resolution is too low</h3>

          <p>
            Please upload a larger, clearer image.
            Make sure the complete item is visible.
          </p>
        </div>
      `;

      return;
    }

    // RUN THE EXISTING AI MODEL

    const rawPredictions = await wasteModel.predict(image);

    const predictions = preparePredictions(rawPredictions);

    if (predictions.length === 0) {
      throw new Error(
        "No supported category was returned."
      );
    }

    lastPredictions = predictions;

    // SAVE RESULT

    recordScan(predictions);

    // DISPLAY VALIDATED RESULT

    if (predictions[0].confidence < CONFIDENCE_LIMIT) {
      showLowConfidenceResult(predictions);
    } else {
      showRecognitionResult(predictions);
    }

  } catch (error) {
    console.error("Image analysis error:", error);

    result.innerHTML = `
      <div class="result-box">
        <h3>Analysis could not be completed</h3>

        <p>
          Please try another clear JPG, PNG or WEBP image.
        </p>
      </div>
    `;

  } finally {
    if (imageURL) {
      URL.revokeObjectURL(imageURL);
    }

    analyzeBtn.disabled = !wasteModel;
    analyzeBtn.textContent = "Analyze Item";
  }
}

// INITIALIZE SCANNER

document.addEventListener("DOMContentLoaded", () => {
  if (!imageInput || !analyzeBtn || !result) {
    return;
  }

  analyzeBtn.disabled = true;

  imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      result.textContent =
        "Please select a JPG, PNG or WEBP image.";

      return;
    }

    showImagePreview(file);
  });

  analyzeBtn.addEventListener("click", analyzeImage);

  loadWasteModel();
});
