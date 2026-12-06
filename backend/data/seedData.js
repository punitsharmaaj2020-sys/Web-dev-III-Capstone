const Meal = require("../models/Meal");
const Plan = require("../models/Plan");

const defaultMeals = [
  {
    name: "Homestyle Thali",
    category: "Veg",
    price: 120,
    emoji: "🍱",
    description: "Dal tadka, seasonal sabzi, steamed rice, 4 phulka rotis, and fresh salad.",
    isAvailable: true
  },
  {
    name: "Paneer Special",
    category: "Special",
    price: 150,
    emoji: "🥘",
    description: "Rich paneer curry, jeera rice, 4 butter rotis, pickle, and salad.",
    isAvailable: true
  },
  {
    name: "Healthy Meal",
    category: "Healthy",
    price: 130,
    emoji: "🥗",
    description: "Low-oil seasonal greens, yellow dal, 3 multigrain rotis, and brown rice.",
    isAvailable: true
  },
  {
    name: "Mini Tiffin",
    category: "Veg",
    price: 90,
    emoji: "🍛",
    description: "Light everyday combo with dal, sabzi, and 3 soft rotis for busy workdays.",
    isAvailable: true
  },
  {
    name: "Protein Millet Bowl",
    category: "Healthy",
    price: 160,
    emoji: "🥣",
    description: "Roasted millet khichdi, sprouted moong salad, curd, and grilled paneer.",
    isAvailable: true
  },
  {
    name: "Sunday Feast Box",
    category: "Special",
    price: 190,
    emoji: "🍲",
    description: "Chole or rajma, veg pulao, 4 rotis, raita, and a homemade gulab jamun.",
    isAvailable: true
  }
];

const defaultPlans = [
  {
    slug: "weekly",
    name: "Weekly Plan",
    duration: "7 days",
    price: 799,
    note: "Ideal for trying out daily homestyle meals.",
    features: [
      "1 fresh meal per day for 7 days",
      "Lunch or dinner slot flexibility",
      "No delivery fee"
    ],
    isFeatured: false
  },
  {
    slug: "monthly",
    name: "Monthly Plan",
    duration: "30 days",
    price: 2999,
    note: "Most popular choice for students and working professionals.",
    features: [
      "30 daily meals with rotating menu",
      "Free meal pause on travel days",
      "Priority delivery window"
    ],
    isFeatured: true
  },
  {
    slug: "premium",
    name: "Premium Plan",
    duration: "30 days",
    price: 3999,
    note: "Extra variety, weekend specials, and custom spice level.",
    features: [
      "Includes all Special & Healthy dishes",
      "Weekend sweet & extra sides",
      "Dedicated support and custom notes"
    ],
    isFeatured: false
  }
];

async function ensureSeedData() {
  const mealCount = await Meal.countDocuments();
  if (mealCount === 0) {
    await Meal.insertMany(defaultMeals);
    console.log(`Seeded ${defaultMeals.length} meals`);
  }

  const planCount = await Plan.countDocuments();
  if (planCount === 0) {
    await Plan.insertMany(defaultPlans);
    console.log(`Seeded ${defaultPlans.length} plans`);
  }
}

async function resetSeedData() {
  await Meal.deleteMany({});
  await Plan.deleteMany({});
  await Meal.insertMany(defaultMeals);
  await Plan.insertMany(defaultPlans);
  console.log("Database menu and plans re-seeded");
}

module.exports = {
  ensureSeedData,
  resetSeedData
};
