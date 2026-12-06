const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    category: {
      type: String,
      required: true,
      enum: ["Veg", "Healthy", "Special"],
      default: "Veg"
    },
    price: {
      type: Number,
      required: true,
      min: 1
    },
    emoji: {
      type: String,
      default: "🍱"
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Meal", mealSchema, "meals");
