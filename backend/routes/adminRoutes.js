const express = require("express");
const { login, getSession } = require("../controllers/adminController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/login", login);
router.get("/session", requireAdmin, getSession);

module.exports = router;
