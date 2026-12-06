const express = require("express");
const {
  getMenu,
  createMeal,
  updateMeal,
  deleteMeal
} = require("../controllers/menuController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", getMenu);
router.post("/", requireAdmin, createMeal);
router.patch("/:id", requireAdmin, updateMeal);
router.delete("/:id", requireAdmin, deleteMeal);

module.exports = router;
