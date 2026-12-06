const menuGrid = document.getElementById("menu-grid");
const menuFilters = document.getElementById("menu-filters");

let allMeals = [];
let activeCategory = "All";

function renderMenu() {
  const visibleMeals =
    activeCategory === "All"
      ? allMeals
      : allMeals.filter((meal) => meal.category === activeCategory);

  if (!visibleMeals.length) {
    menuGrid.innerHTML = "<p>No meals available in this category right now.</p>";
    return;
  }

  menuGrid.innerHTML = visibleMeals
    .map(
      (meal, index) => `
      <article class="menu-card">
        <div class="meal-art art-${index % 4}">
          <span>${escapeHtml(meal.emoji)}</span>
          <small>${escapeHtml(meal.category.toUpperCase())}</small>
        </div>
        <div class="meal-info">
          <h3>${escapeHtml(meal.name)}</h3>
          <p>${escapeHtml(meal.description)}</p>
          <div class="meal-bottom">
            <strong>${formatCurrency(meal.price)}</strong>
            <a href="/order?meal=${encodeURIComponent(meal.name)}">Choose meal →</a>
          </div>
        </div>
      </article>`
    )
    .join("");
}

async function loadMenu() {
  try {
    const response = await fetch("/api/menu");
    allMeals = await response.json();
    renderMenu();
  } catch {
    menuGrid.innerHTML = "<p>Menu could not load. Please refresh the page.</p>";
  }
}

menuFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  menuFilters.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn === button);
  });
  renderMenu();
});

loadMenu();
