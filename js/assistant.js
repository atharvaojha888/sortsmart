
// SORTSMART AI — Smart Confidence Assistant

const STORAGE_KEY = "sortsmart-scan-data";
const CONFIDENCE_LIMIT = 0.60;

function getLatestScan() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );

    if (!Array.isArray(data.recentPredictions)) {
      return null;
    }

    return data.recentPredictions[0] || null;

  } catch (error) {
    console.error("Could not read scan history:", error);
    return null;
  }
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}

function displayLatestScan() {
  const assistantBox = document.querySelector(".assistant-box");

  if (!assistantBox) return;

  const oldPanel = document.getElementById("latestScanAssistant");

  if (oldPanel) oldPanel.remove();

  const panel = createElement("section", "assistant-message");
  panel.id = "latestScanAssistant";

  panel.appendChild(
    createElement("h2", "", "Your Latest Scan")
  );

  const scan = getLatestScan();

  if (!scan) {
    panel.appendChild(
      createElement(
        "p",
        "",
        "No scan recorded yet. Visit the AI Scanner, analyse an item, and return here to see your results."
      )
    );
  } else {
    const category = String(scan.category || "Unknown").trim();
    const confidence = Number(scan.confidence);

    const validConfidence =
      Number.isFinite(confidence) &&
      confidence >= 0 &&
      confidence <= 1;

    panel.appendChild(
      createElement(
        "h3",
        "",
        "Detected category: " + category
      )
    );

    panel.appendChild(
      createElement(
        "p",
        "",
        validConfidence
          ? "Model confidence: " + (confidence * 100).toFixed(1) + "%"
          : "Confidence information is unavailable."
      )
    );

    if (Array.isArray(scan.topTwo) && scan.topTwo.length > 1) {
      const second = scan.topTwo[1];
      const secondConfidence = Number(second.confidence);

      const secondText =
        Number.isFinite(secondConfidence) &&
        secondConfidence >= 0 &&
        secondConfidence <= 1
          ? (secondConfidence * 100).toFixed(1) + "%"
          : "—";

      panel.appendChild(
        createElement(
          "p",
          "",
          "Second prediction: " +
            String(second.category || "Unknown").trim() +
            " (" + secondText + ")"
        )
      );
    }

    let explanation;

    if (!validConfidence) {
      explanation =
        "Confidence information could not be verified. Review the image and prediction carefully.";
    } else if (confidence < CONFIDENCE_LIMIT) {
      explanation =
        "SortSmart is not confident enough about this result. Try a clearer image with the complete item visible.";
    } else if (confidence >= 0.85) {
      explanation =
        "The model strongly favours this category. However, confidence is not a guarantee that the prediction is correct.";
    } else {
      explanation =
        "The model has suggested a category, but the result may be uncertain. Compare it with the actual material.";
    }

    panel.appendChild(
      createElement("p", "", explanation)
    );

    panel.appendChild(
      createElement(
        "p",
        "",
        "Always check local waste-sorting instructions before disposing of an item."
      )
    );

    if (scan.timestamp) {
      const date = new Date(scan.timestamp);

      if (!Number.isNaN(date.getTime())) {
        panel.appendChild(
          createElement(
            "small",
            "",
            "Scanned: " + date.toLocaleString("en-IN")
          )
        );
      }
    }
  }

  const firstHeading = assistantBox.querySelector("h2");

  if (firstHeading) {
    firstHeading.insertAdjacentElement("afterend", panel);
  } else {
    assistantBox.prepend(panel);
  }
}

document.addEventListener("DOMContentLoaded", displayLatestScan);

window.addEventListener("pageshow", displayLatestScan);
