
// SORTSMART AI — Complete Settings & Data Manager

const SETTINGS_KEY = "sortsmart-settings";
const SCAN_KEY = "sortsmart-scan-data";

const DEFAULT_SETTINGS = {
  region: "IN",
  currency: "INR"
};

const VALID_CATEGORIES = [
  "Cardboard",
  "Paper",
  "Glass",
  "Metal",
  "Plastic",
  "Organic",
  "Trash"
];

// Read saved preferences
function getSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) || "{}"
    );

    return { ...DEFAULT_SETTINGS, ...saved };
  } catch (error) {
    console.error("Settings could not be loaded:", error);
    return { ...DEFAULT_SETTINGS };
  }
}

// Read scan history
function getScanData() {
  try {
    const data = JSON.parse(
      localStorage.getItem(SCAN_KEY) || "{}"
    );

    return {
      totalScans: Math.max(0, Number(data.totalScans) || 0),
      categoryCounts:
        data.categoryCounts &&
        typeof data.categoryCounts === "object" &&
        !Array.isArray(data.categoryCounts)
          ? data.categoryCounts
          : {},
      recentPredictions: Array.isArray(data.recentPredictions)
        ? data.recentPredictions
        : []
    };
  } catch (error) {
    console.error("Scan history could not be loaded:", error);

    return {
      totalScans: 0,
      categoryCounts: {},
      recentPredictions: []
    };
  }
}

// Load region and currency
function loadSettings() {
  const settings = getSettings();

  const region = document.getElementById("regionSelect");
  const currency = document.getElementById("currencySelect");

  if (region) region.value = settings.region;
  if (currency) currency.value = settings.currency;
}

// Save preferences
function saveSettings() {
  const region = document.getElementById("regionSelect");
  const currency = document.getElementById("currencySelect");
  const message = document.getElementById("settingsMessage");

  if (!region || !currency) return;

  const settings = {
    ...getSettings(),
    region: region.value,
    currency: currency.value
  };

  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(settings)
    );

    if (message) {
      message.textContent = "Settings saved successfully!";
    }

    document.dispatchEvent(
      new CustomEvent("sortsmart-settings-changed", {
        detail: settings
      })
    );
  } catch (error) {
    if (message) {
      message.textContent = "Unable to save settings.";
    }
  }
}

// Update storage statistics
function updateStorageOverview() {
  const data = getScanData();

  const total = document.getElementById("settingsTotalScans");
  const categories = document.getElementById("settingsCategories");
  const recent = document.getElementById("settingsRecentRecords");

  const identifiedCategories = VALID_CATEGORIES.filter(category => {
    const matchingKey = Object.keys(data.categoryCounts).find(
      key => key.trim().toLowerCase() === category.toLowerCase()
    );

    return matchingKey &&
      Number(data.categoryCounts[matchingKey]) > 0;
  }).length;

  if (total) total.textContent = data.totalScans;
  if (categories) categories.textContent = identifiedCategories;
  if (recent) {
    recent.textContent = Math.min(
      5,
      data.recentPredictions.length
    );
  }
}

// Display the five latest scans
function renderRecentScans() {
  const container = document.getElementById("settingsRecentScans");

  if (!container) return;

  const data = getScanData();
  container.replaceChildren();

  if (data.recentPredictions.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No recent scans available.";
    container.appendChild(message);
    return;
  }

  data.recentPredictions.slice(0, 5).forEach(scan => {
    const item = document.createElement("div");
    item.className = "recent-scan-item";

    const category = document.createElement("strong");
    category.textContent = String(
      scan.category || "Unknown"
    ).trim();

    const confidence = document.createElement("p");
    const value = Number(scan.confidence);

    confidence.textContent =
      Number.isFinite(value) && value >= 0 && value <= 1
        ? `Confidence: ${(value * 100).toFixed(1)}%`
        : "Confidence unavailable";

    const date = document.createElement("small");
    const scanDate = new Date(scan.timestamp);

    date.textContent = !Number.isNaN(scanDate.getTime())
      ? scanDate.toLocaleString("en-IN")
      : "Date unavailable";

    item.append(category, confidence, date);
    container.appendChild(item);
  });
}

// Refresh all data displays
function refreshSettingsData() {
  updateStorageOverview();
  renderRecentScans();
}

// Export scan history
function exportScanData() {
  const message = document.getElementById("dataSettingsMessage");

  try {
    const exportObject = {
      application: "SortSmart AI",
      exportedAt: new Date().toISOString(),
      scanHistory: getScanData()
    };

    const file = new Blob(
      [JSON.stringify(exportObject, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sortsmart-scan-history.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    if (message) {
      message.textContent = "Scan history exported successfully!";
    }
  } catch (error) {
    console.error("Export failed:", error);

    if (message) {
      message.textContent = "Unable to export scan history.";
    }
  }
}

// Clear scan history
function clearScanData() {
  const message = document.getElementById("dataSettingsMessage");

  const confirmed = window.confirm(
    "Are you sure you want to permanently clear your saved scan history? This cannot be undone."
  );

  if (!confirmed) return;

  try {
    localStorage.removeItem(SCAN_KEY);

    refreshSettingsData();

    document.dispatchEvent(
      new Event("sortsmart-scan-data-changed")
    );

    if (message) {
      message.textContent = "Scan history cleared successfully.";
    }
  } catch (error) {
    console.error("Could not clear scan history:", error);

    if (message) {
      message.textContent = "Unable to clear scan history.";
    }
  }
}

// Initialise Settings
document.addEventListener("DOMContentLoaded", () => {
  loadSettings();
  refreshSettingsData();

  const saveButton = document.getElementById("saveSettings");
  const exportButton = document.getElementById("exportScanData");
  const clearButton = document.getElementById("clearScanData");

  if (saveButton) {
    saveButton.addEventListener("click", saveSettings);
  }

  if (exportButton) {
    exportButton.addEventListener("click", exportScanData);
  }

  if (clearButton) {
    clearButton.addEventListener("click", clearScanData);
  }
});

// Refresh when returning to the page or when another tab changes storage
window.addEventListener("pageshow", refreshSettingsData);
window.addEventListener("storage", refreshSettingsData);
document.addEventListener("sortsmart-scan-data-changed", refreshSettingsData);
