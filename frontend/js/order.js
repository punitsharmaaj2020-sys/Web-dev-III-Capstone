const mealSelect = document.getElementById("meal-select");
const planSelect = document.getElementById("plan-select");
const quantityInput = document.getElementById("quantity-input");
const estimatedTotal = document.getElementById("estimated-total");
const form = document.getElementById("order-form");
const message = document.getElementById("form-message");

let allMeals = [];
let allPlans = [];

function updateEstimatedTotal() {
  const selectedMeal = allMeals.find((m) => m.name === mealSelect.value);
  const selectedPlan = allPlans.find((p) => p.name === planSelect.value);
  const qty = Math.min(20, Math.max(1, Number(quantityInput.value) || 1));

  let unitPrice = 0;
  if (selectedPlan) {
    unitPrice = selectedPlan.price;
  } else if (selectedMeal) {
    unitPrice = selectedMeal.price;
  }

  estimatedTotal.textContent = formatCurrency(unitPrice * qty);
}

async function loadOrderOptions() {
  try {
    const [menuRes, plansRes] = await Promise.all([
      fetch("/api/menu"),
      fetch("/api/plans")
    ]);

    allMeals = await menuRes.json();
    allPlans = await plansRes.json();

    mealSelect.innerHTML =
      '<option value="">Select a meal</option>' +
      allMeals
        .map((m) => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} (${formatCurrency(m.price)})</option>`)
        .join("");

    planSelect.innerHTML =
      '<option value="One-time order">One-time order</option>' +
      allPlans
        .map((p) => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)} (${formatCurrency(p.price)})</option>`)
        .join("");

    const params = new URLSearchParams(window.location.search);
    const presetMeal = params.get("meal");
    const presetPlan = params.get("plan");

    if (presetMeal && allMeals.some((m) => m.name === presetMeal)) {
      mealSelect.value = presetMeal;
    }
    if (presetPlan && allPlans.some((p) => p.name === presetPlan)) {
      planSelect.value = presetPlan;
    }

    updateEstimatedTotal();
  } catch {
    message.textContent = "Could not load menu and plan options. Please refresh.";
    message.className = "form-message error";
  }
}

mealSelect.addEventListener("change", updateEstimatedTotal);
planSelect.addEventListener("change", updateEstimatedTotal);
quantityInput.addEventListener("input", updateEstimatedTotal);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());

  message.textContent = "Placing your order…";
  message.className = "form-message";

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Could not place order.");
    }

    const orderId = escapeHtml(result.order.id);
    const total = formatCurrency(result.order.totalAmount);
    message.innerHTML = `${escapeHtml(result.message)} Order ID: <b>${orderId}</b> (${total}). <a href="/track?orderId=${encodeURIComponent(result.order.id)}">Track order →</a>`;
    message.className = "form-message success";
    form.reset();
    updateEstimatedTotal();
  } catch (error) {
    message.textContent = error.message;
    message.className = "form-message error";
  }
});

loadOrderOptions();
