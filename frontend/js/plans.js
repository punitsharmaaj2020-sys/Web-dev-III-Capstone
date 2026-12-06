const plansGrid = document.getElementById("plans-grid");

async function loadPlans() {
  try {
    const response = await fetch("/api/plans");
    const plans = await response.json();

    if (!plans.length) {
      plansGrid.innerHTML = "<p>No subscription plans available.</p>";
      return;
    }

    plansGrid.innerHTML = plans
      .map(
        (plan) => `
        <article class="plan-card ${plan.isFeatured ? "featured" : ""}">
          ${plan.isFeatured ? '<div class="popular">MOST POPULAR</div>' : ""}
          <h3>${escapeHtml(plan.name)}</h3>
          <p>${escapeHtml(plan.note)}</p>
          <ul class="plan-features">
            ${(plan.features || []).map((feat) => `<li>${escapeHtml(feat)}</li>`).join("")}
          </ul>
          <div class="price">${formatCurrency(plan.price)} <small>/ ${escapeHtml(plan.duration)}</small></div>
          <a href="/order?plan=${encodeURIComponent(plan.name)}" class="choose-plan">Choose plan →</a>
        </article>`
      )
      .join("");
  } catch {
    plansGrid.innerHTML = "<p>Subscription plans could not load. Please refresh.</p>";
  }
}

loadPlans();
