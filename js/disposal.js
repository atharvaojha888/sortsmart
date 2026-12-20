
// SORTSMART AI — English-Only Smart Disposal Guide

const disposalCategories = {
  Cardboard: {
    description: "Delivery boxes and packaging cartons.",
    steps: [
      "Keep cardboard clean and dry.",
      "Remove loose packaging materials.",
      "Flatten boxes to save space.",
      "Check whether your local service accepts cardboard."
    ],
    type: "Recyclable"
  },

  Paper: {
    description: "Newspapers, notebooks and office paper.",
    steps: [
      "Keep recyclable paper clean and dry.",
      "Separate paper from other materials.",
      "Check local rules for coated or laminated paper.",
      "Use paper recycling facilities where available."
    ],
    type: "Recyclable"
  },

  Glass: {
    description: "Glass jars and beverage bottles.",
    steps: [
      "Check whether glass recycling is available locally.",
      "Follow local instructions for separating glass.",
      "Do not assume every type of glass is recyclable.",
      "Ask a responsible adult for help with broken glass."
    ],
    type: "Recyclable"
  },

  Metal: {
    description: "Aluminium cans and metal food containers.",
    steps: [
      "Check which metals your local recycler accepts.",
      "Keep ordinary recyclable containers reasonably clean.",
      "Separate metal from other packaging if required.",
      "Follow local collection instructions."
    ],
    type: "Recyclable"
  },

  Plastic: {
    description: "Plastic bottles and food packaging.",
    steps: [
      "Look for the plastic identification symbol.",
      "Check which plastic types are accepted locally.",
      "Separate different materials when instructed.",
      "Do not assume every plastic item is recyclable."
    ],
    type: "Recyclable"
  },

  Organic: {
    description: "Fruit peels, vegetable scraps and garden waste.",
    steps: [
      "Check whether local organic-waste collection exists.",
      "Use a designated organic-waste container if available.",
      "Keep non-organic materials separate.",
      "Follow local composting guidance."
    ],
    type: "Organic"
  },

  "Trash / Other": {
    description: "Items that do not clearly fit other categories.",
    steps: [
      "Check whether the item belongs in general waste.",
      "Look for a specialist collection option if needed.",
      "Do not put hazardous items into ordinary waste.",
      "Follow your local waste authority's instructions."
    ],
    type: "Other"
  }
};

function renderDisposalGuide() {
  const grid = document.querySelector(".card-grid");

  if (!grid) return;

  grid.replaceChildren();

  Object.entries(disposalCategories).forEach(([category, item]) => {
    const card = document.createElement("article");
    card.className = "card disposal-category";

    const heading = document.createElement("h3");
    heading.textContent = category;

    const type = document.createElement("span");
    type.className = "disposal-category-type";
    type.textContent = item.type;

    const description = document.createElement("p");
    description.textContent = item.description;

    const list = document.createElement("ul");
    list.className = "guide-list";

    item.steps.forEach(step => {
      const listItem = document.createElement("li");
      listItem.textContent = step;
      list.appendChild(listItem);
    });

    card.append(heading, type, description, list);
    grid.appendChild(card);
  });

  const heading = document.querySelector(".page-heading h1");

  if (heading) {
    heading.textContent = "Smart Disposal Guide";
  }

  const rememberHeading =
    document.getElementById("disposalRememberTitle");

  if (rememberHeading) {
    rememberHeading.textContent = "Remember";
  }

  const reminder = document.getElementById("disposalReminder");

  if (reminder) {
    reminder.textContent =
      "Waste sorting rules vary by location. Always check your local waste authority's instructions.";
  }
}

document.addEventListener("DOMContentLoaded", renderDisposalGuide);
