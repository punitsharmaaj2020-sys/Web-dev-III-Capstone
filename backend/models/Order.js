const mongoose = require("mongoose");

const ORDER_STATUSES = [
  "Received",
  "Preparing",
  "Out for delivery",
  "Delivered",
  "Cancelled"
];

const DELIVERY_SLOTS = [
  "Lunch (12 PM - 2 PM)",
  "Dinner (7 PM - 9 PM)"
];

const orderSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    meal: {
      type: String,
      required: true,
      trim: true
    },
    plan: {
      type: String,
      default: "One-time order",
      trim: true
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 20
    },
    deliverySlot: {
      type: String,
      enum: DELIVERY_SLOTS,
      default: "Lunch (12 PM - 2 PM)"
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 250
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      default: "Received",
      enum: ORDER_STATUSES
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema, "orders");

module.exports = {
  Order,
  ORDER_STATUSES,
  DELIVERY_SLOTS
};
