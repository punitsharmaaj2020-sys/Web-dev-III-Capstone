const Plan = require("../models/Plan");

async function getPlans(req, res) {
  try {
    const plans = await Plan.find().sort({ price: 1 });
    res.json(plans);
  } catch (err) {
    console.error("Failed to fetch plans:", err);
    res.status(500).json({ message: "Unable to load subscription plans." });
  }
}

module.exports = {
  getPlans
};
