const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env")
});

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const { ensureSeedData } = require("./data/seedData");
const menuRoutes = require("./routes/menuRoutes");
const planRoutes = require("./routes/planRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const frontendDir = path.join(__dirname, "..", "frontend");

let initPromise = null;

async function ensureReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await ensureSeedData();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

app.use(cors());
app.use(express.json());
app.use(express.static(frontendDir));

app.get("/api/health", async (req, res) => {
  try {
    await ensureReady();
    res.json({
      ok: true,
      message: "TiffinBox backend is running",
      database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected"
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      message: "TiffinBox backend is running, but database connection failed",
      database: "Disconnected",
      error: err.message
    });
  }
});

app.use("/api", async (req, res, next) => {
  try {
    await ensureReady();
    next();
  } catch (err) {
    console.error("Database initialization failed:", err.message);
    res.status(503).json({
      message: "Database unavailable. Check MONGO_URI in environment variables."
    });
  }
});

app.use("/api/menu", menuRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.get("/plans", (req, res) => {
  res.sendFile(path.join(frontendDir, "plans.html"));
});

app.get("/why-us", (req, res) => {
  res.sendFile(path.join(frontendDir, "why-us.html"));
});

app.get("/order", (req, res) => {
  res.sendFile(path.join(frontendDir, "order.html"));
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(frontendDir, "admin.html"));
});

app.get("/track", (req, res) => {
  res.sendFile(path.join(frontendDir, "track.html"));
});

app.get("*", (req, res) => {
  res.sendFile(path.join(frontendDir, "index.html"));
});

async function startServer() {
  try {
    await ensureReady();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
