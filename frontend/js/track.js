const trackForm = document.getElementById("track-form");
const orderIdInput = document.getElementById("track-order-id");
const phoneInput = document.getElementById("track-phone");
const trackMessage = document.getElementById("track-message");
const trackResults = document.getElementById("track-results");

const STEPS = ["Received", "Preparing", "Out for delivery", "Delivered"];

function renderProgress(status) {
  if (status === "Cancelled") {
    return '<div class="progress-steps"><div class="step-item" style="grid-column: 1 / -1; background: #fbeceb; color: #a93226;">This order has been cancelled.</div></div>';
  }

  const currentIdx = STEPS.indexOf(status);
  return `
    <div class="progress-steps">
      ${STEPS.map((step, idx) => `<div class="step-item ${idx <= currentIdx ? "done" : ""}">${escapeHtml(step)}</div>`).join("")}
    </div>
  `;
}

async function lookupOrder(orderId, phone) {
  trackMessage.textContent = "Looking up order…";
  trackMessage.className = "form-message";
  trackResults.innerHTML = "";

  const params = new URLSearchParams();
  if (orderId) params.set("orderId", orderId);
  if (phone) params.set("phone", phone);

  try {
    const response = await fetch(`/api/orders/track?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not find order.");
    }

    trackMessage.textContent = "";
    trackResults.innerHTML = data
      .map(
        (order) => `
        <article class="track-order-item">
          <div class="track-header">
            <div>
              <strong>Order ${escapeHtml(order.id)}</strong>
              <small style="display:block; color:#7b8980; margin-top:4px;">Placed on ${escapeHtml(formatDate(order.createdAt))}</small>
            </div>
            <span class="status-badge ${order.status === "Cancelled" ? "cancelled" : ""}">${escapeHtml(order.status)}</span>
          </div>

          ${renderProgress(order.status)}

          <div class="track-meta">
            <span><b>Meal:</b> ${escapeHtml(order.meal)} × ${order.quantity}</span>
            <span><b>Plan:</b> ${escapeHtml(order.plan)}</span>
            <span><b>Slot:</b> ${escapeHtml(order.deliverySlot)}</span>
            <span><b>Total:</b> ${formatCurrency(order.totalAmount)}</span>
          </div>
        </article>`
      )
      .join("");
  } catch (err) {
    trackMessage.textContent = err.message;
    trackMessage.className = "form-message error";
  }
}

trackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const orderId = orderIdInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!orderId && !phone) {
    trackMessage.textContent = "Enter an Order ID or phone number.";
    trackMessage.className = "form-message error";
    return;
  }

  lookupOrder(orderId, phone);
});

const urlParams = new URLSearchParams(window.location.search);
const initialOrderId = urlParams.get("orderId");
if (initialOrderId) {
  orderIdInput.value = initialOrderId;
  lookupOrder(initialOrderId, "");
}
