const Meal = require("../models/Meal");

async function getMenu(req, res) {
  try {
    const filter = req.query.all === "true" ? {} : { isAvailable: true };
    const meals = await Meal.find(filter).sort({ createdAt: 1 });
    res.json(meals);
  } catch (err) {
    console.error("Failed to fetch menu:", err);
    res.status(500).json({ message: "Unable to load menu." });
  }
}

async function createMeal(req, res) {
  try {
    const { name, category, price, emoji, description } = req.body || {};
    if (!name || !price || !description) {
      return res.status(400).json({
        message: "Name, price, and description are required."
      });
    }

    const meal = await Meal.create({
      name: String(name).trim(),
      category: category || "Veg",
      price: Number(price),
      emoji: emoji ? String(emoji).trim() : "🍱",
      description: String(description).trim(),
      isAvailable: true
    });

    res.status(201).json(meal);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A meal with this name already exists." });
    }
    console.error("Failed to create meal:", err);
    res.status(500).json({ message: "Unable to add meal." });
  }
}

async function updateMeal(req, res) {
  try {
    const updates = {};
    if (typeof req.body.isAvailable === "boolean") {
      updates.isAvailable = req.body.isAvailable;
    }
    if (req.body.price !== undefined) {
      updates.price = Number(req.body.price);
    }
    if (req.body.description !== undefined) {
      updates.description = String(req.body.description).trim();
    }

    const meal = await Meal.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!meal) {
      return res.status(404).json({ message: "Meal not found." });
    }

    res.json(meal);
  } catch (err) {
    console.error("Failed to update meal:", err);
    res.status(500).json({ message: "Unable to update meal." });
  }
}

async function deleteMeal(req, res) {
  try {
    const meal = await Meal.findByIdAndDelete(req.params.id);
    if (!meal) {
      return res.status(404).json({ message: "Meal not found." });
    }
    res.json({ message: "Meal removed." });
  } catch (err) {
    console.error("Failed to delete meal:", err);
    res.status(500).json({ message: "Unable to delete meal." });
  }
}

module.exports = {
  getMenu,
  createMeal,
  updateMeal,
  deleteMeal
};
