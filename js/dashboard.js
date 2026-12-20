
// SORTSMART AI — English-Only Dashboard

const STORAGE_KEY = "sortsmart-scan-data";

const categories = [
  "Cardboard",
  "Paper",
  "Glass",
  "Metal",
  "Plastic",
  "Organic",
  "Trash"
];

function loadDashboard() {
  const totalElement = document.getElementById("totalScans");
  const categoriesElement = document.getElementById("categoriesIdentified");
  const topElement = document.getElementById("topCategory");
  const breakdownElement = document.getElementById("categoryBreakdown");

  if (!totalElement || !categoriesElement || !topElement || !breakdownElement) {
    return;
  }

  let scanData = {};

  try {
    scanData = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );
  } catch (error) {
    console.error("Unable to read dashboard data:", error);
  }

  const totalScans = Math.max(0, Number(scanData.totalScans) || 0);
  const savedCounts = scanData.categoryCounts || {};

  const categoryCounts = {};

  categories.forEach(category => {
    const matchingKey = Object.keys(savedCounts).find(
      key => key.trim().toLowerCase() === category.toLowerCase()
    );

    categoryCounts[category] = matchingKey
      ? Math.max(0, Number(savedCounts[matchingKey]) || 0)
      : 0;
  });

  const identifiedCategories = categories.filter(
    category => categoryCounts[category] > 0
  );

  const topCategory = categories.reduce((top, category) => {
    return categoryCounts[category] > categoryCounts[top]
      ? category
      : top;
  }, categories[0]);

  totalElement.textContent = totalScans;
  categoriesElement.textContent = identifiedCategories.length;

  topElement.textContent =
    categoryCounts[topCategory] > 0
      ? topCategory
      : "—";

  breakdownElement.replaceChildren();

  if (totalScans === 0) {
    const message = document.createElement("p");
    message.textContent =
      "No scan data recorded yet. Start by scanning an item!";

    breakdownElement.appendChild(message);
    return;
  }

  categories.forEach(category => {
    const count = categoryCounts[category];
    const percentage = Math.min(
      100,
      Math.round((count / totalScans) * 100)
    );

    const row = document.createElement("div");
    row.className = "category-row";

    const info = document.createElement("div");
    info.className = "category-row-info";

    const name = document.createElement("span");
    name.textContent = category;

    const countText = document.createElement("span");
    countText.textContent =
      `${count} scans (${percentage}%)`;

    info.append(name, countText);

    const track = document.createElement("div");
    track.className = "category-progress-track";

    const fill = document.createElement("div");
    fill.className = "category-progress-fill";
    fill.style.width = `${percentage}%`;

    track.appendChild(fill);
    row.append(info, track);

    breakdownElement.appendChild(row);
  });
}

document.addEventListener("DOMContentLoaded", loadDashboard);

document.addEventListener("sortsmart-settings-changed", loadDashboard);

// Refresh dashboard when returning to the page
window.addEventListener("pageshow", loadDashboard);
// Refresh dashboard when scan history changes
document.addEventListener("sortsmart-scan-data-changed", loadDashboard);