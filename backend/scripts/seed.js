const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { resetSeedData } = require("../data/seedData");

async function runSeed() {
  try {
    await connectDB();
    await resetSeedData();
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
