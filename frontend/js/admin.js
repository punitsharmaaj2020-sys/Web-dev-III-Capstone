const TOKEN_KEY = "tiffinbox_admin_token";

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const dashboardPanel = document.getElementById("dashboard-panel");
const logoutBtn = document.getElementById("logout-btn");

const ordersBody = document.getElementById("orders-body");
const menuAdminBody = document.getElementById("menu-admin-body");
const adminMessage = document.getElementById("admin-message");
const orderSearch = document.getElementById("order-search");
const statusFilter = document.getElementById("status-filter");
const addMealForm = document.getElementById("add-meal-form");

const STATUSES = ["Received", "Preparing", "Out for delivery", "Delivered", "Cancelled"];

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

function setToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

async function apiFetch(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${getToken()}`
  };

  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    setToken("");
    showLoginView("Session expired. Please sign in again.");
    throw new Error("Unauthorized");
  }
  return response;
}

function showDashboardView() {
  loginForm.classList.add("hidden");
  dashboardPanel.classList.remove("hidden");
  logoutBtn.classList.remove("hidden");
  refreshDashboard();
}

function showLoginView(note = "") {
  loginForm.classList.remove("hidden");
  dashboardPanel.classList.add("hidden");
  logoutBtn.classList.add("hidden");
  loginMessage.textContent = note;
  loginMessage.className = note ? "form-message error" : "form-message";
}

async function loadStats() {
  const res = await apiFetch("/api/orders/stats");
  const stats = await res.json();
  document.getElementById("stat-total").textContent = stats.totalOrders || 0;
  document.getElementById("stat-active").textContent = stats.activeOrders || 0;
  document.getElementById("stat-delivered").textContent = stats.deliveredOrders || 0;
  document.getElementById("stat-revenue").textContent = formatCurrency(stats.totalRevenue || 0);
}

async function loadOrders() {
  ordersBody.innerHTML = '<tr><td colspan="7">Loading orders…</td></tr>';
  const params = new URLSearchParams();
  if (statusFilter.value) params.set("status", statusFilter.value);
  if (orderSearch.value.trim()) params.set("q", orderSearch.value.trim());

  try {
    const response = await apiFetch(`/api/orders?${params.toString()}`);
    const orders = await response.json();

    if (!orders.length) {
      ordersBody.innerHTML = '<tr><td colspan="7">No matching orders found.</td></tr>';
      return;
    }

    ordersBody.innerHTML = orders
      .map(
        (order) => `
        <tr>
          <td>
            <b>${escapeHtml(order.id)}</b>
            <small>${escapeHtml(formatDate(order.createdAt))}</small>
          </td>
          <td>
            ${escapeHtml(order.name)}
            <small>${escapeHtml(order.phone)}</small>
          </td>
          <td>
            ${escapeHtml(order.meal)} × ${order.quantity}
            <small>${escapeHtml(order.plan)}</small>
          </td>
          <td>
            ${escapeHtml(order.deliverySlot)}
            <small>${escapeHtml(order.address)}</small>
            ${order.notes ? `<small>Note: ${escapeHtml(order.notes)}</small>` : ""}
          </td>
          <td><b>${formatCurrency(order.totalAmount)}</b></td>
          <td>
            <select data-id="${escapeHtml(order.id)}" class="status-select">
              ${STATUSES.map((s) => `<option ${order.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td>
            <button type="button" class="danger-btn" data-delete-order="${escapeHtml(order.id)}">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    ordersBody.querySelectorAll(".status-select").forEach((select) => {
      select.addEventListener("change", async () => {
        const res = await apiFetch(`/api/orders/${encodeURIComponent(select.dataset.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: select.value })
        });
        adminMessage.textContent = res.ok ? "Order status updated." : "Could not update status.";
        adminMessage.className = res.ok ? "form-message success" : "form-message error";
        if (res.ok) loadStats();
      });
    });

    ordersBody.querySelectorAll("[data-delete-order]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const res = await apiFetch(`/api/orders/${encodeURIComponent(btn.dataset.deleteOrder)}`, {
          method: "DELETE"
        });
        if (res.ok) {
          adminMessage.textContent = "Order removed.";
          adminMessage.className = "form-message success";
          refreshDashboard();
        }
      });
    });
  } catch (err) {
    if (err.message !== "Unauthorized") {
      ordersBody.innerHTML = '<tr><td colspan="7">Could not load orders.</td></tr>';
    }
  }
}

async function loadMenuAdmin() {
  menuAdminBody.innerHTML = '<tr><td colspan="6">Loading menu…</td></tr>';
  try {
    const res = await apiFetch("/api/menu?all=true");
    const meals = await res.json();

    menuAdminBody.innerHTML = meals
      .map(
        (meal) => `
        <tr>
          <td><b>${escapeHtml(meal.emoji)} ${escapeHtml(meal.name)}</b></td>
          <td>${escapeHtml(meal.category)}</td>
          <td>${formatCurrency(meal.price)}</td>
          <td>${escapeHtml(meal.description)}</td>
          <td>
            <button type="button" class="btn secondary" style="padding:7px 12px;" data-toggle-meal="${escapeHtml(meal._id)}" data-available="${meal.isAvailable}">
              ${meal.isAvailable ? "Available" : "Hidden"}
            </button>
          </td>
          <td>
            <button type="button" class="danger-btn" data-delete-meal="${escapeHtml(meal._id)}">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    menuAdminBody.querySelectorAll("[data-toggle-meal]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nextState = btn.dataset.available !== "true";
        const res = await apiFetch(`/api/menu/${encodeURIComponent(btn.dataset.toggleMeal)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isAvailable: nextState })
        });
        if (res.ok) loadMenuAdmin();
      });
    });

    menuAdminBody.querySelectorAll("[data-delete-meal]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const res = await apiFetch(`/api/menu/${encodeURIComponent(btn.dataset.deleteMeal)}`, {
          method: "DELETE"
        });
        if (res.ok) loadMenuAdmin();
      });
    });
  } catch (err) {
    if (err.message !== "Unauthorized") {
      menuAdminBody.innerHTML = '<tr><td colspan="6">Could not load menu.</td></tr>';
    }
  }
}

function refreshDashboard() {
  loadStats();
  loadOrders();
  loadMenuAdmin();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(loginForm).entries());
  loginMessage.textContent = "Signing in…";
  loginMessage.className = "form-message";

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.message || "Sign in failed.");
    }

    setToken(result.token);
    loginForm.reset();
    showDashboardView();
  } catch (err) {
    loginMessage.textContent = err.message;
    loginMessage.className = "form-message error";
  }
});

logoutBtn.addEventListener("click", () => {
  setToken("");
  showLoginView();
});

document.querySelectorAll(".admin-tabs [data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs [data-tab]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const isOrders = btn.dataset.tab === "orders";
    document.getElementById("orders-tab").classList.toggle("hidden", !isOrders);
    document.getElementById("menu-tab").classList.toggle("hidden", isOrders);
  });
});

document.getElementById("refresh-orders").addEventListener("click", refreshDashboard);
statusFilter.addEventListener("change", loadOrders);
orderSearch.addEventListener("input", loadOrders);

addMealForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(addMealForm).entries());

  const res = await apiFetch("/api/menu", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await res.json();

  if (res.ok) {
    addMealForm.reset();
    adminMessage.textContent = `Added "${result.name}" to the menu.`;
    adminMessage.className = "form-message success";
    loadMenuAdmin();
  } else {
    adminMessage.textContent = result.message || "Failed to add meal.";
    adminMessage.className = "form-message error";
  }
});

async function initAdmin() {
  if (!getToken()) {
    showLoginView();
    return;
  }

  try {
    await apiFetch("/api/admin/session");
    showDashboardView();
  } catch {
    showLoginView();
  }
}

initAdmin();
