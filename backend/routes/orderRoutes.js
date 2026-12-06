const express = require("express");
const {
  createOrder,
  trackOrder,
  getOrders,
  getOrderStats,
  updateOrderStatus,
  deleteOrder
} = require("../controllers/orderController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/", createOrder);
router.get("/track", trackOrder);
router.get("/stats", requireAdmin, getOrderStats);
router.get("/", requireAdmin, getOrders);
router.patch("/:id", requireAdmin, updateOrderStatus);
router.delete("/:id", requireAdmin, deleteOrder);

module.exports = router;
