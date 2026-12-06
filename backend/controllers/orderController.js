const Meal = require("../models/Meal");
const Plan = require("../models/Plan");
const { Order, ORDER_STATUSES, DELIVERY_SLOTS } = require("../models/Order");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function generateOrderId() {
  const timestampPart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(100 + Math.random() * 900);
  return `TB${timestampPart}${randomPart}`;
}

async function createOrder(req, res) {
  try {
    const {
      name,
      phone,
      address,
      meal,
      plan,
      quantity,
      deliverySlot,
      notes
    } = req.body || {};

    if (!name || !phone || !address || !meal) {
      return res.status(400).json({
        message: "Please fill in your name, phone, address, and meal."
      });
    }

    const cleanPhone = String(phone).trim();
    if (!/^[0-9+\-\s]{8,15}$/.test(cleanPhone)) {
      return res.status(400).json({
        message: "Please enter a valid phone number."
      });
    }

    const mealDoc = await Meal.findOne({ name: String(meal).trim(), isAvailable: true });
    if (!mealDoc) {
      return res.status(400).json({
        message: "Selected meal is currently unavailable."
      });
    }

    const chosenPlan = plan ? String(plan).trim() : "One-time order";
    let unitPrice = mealDoc.price;

    if (chosenPlan !== "One-time order") {
      const planDoc = await Plan.findOne({ name: chosenPlan });
      if (!planDoc) {
        return res.status(400).json({
          message: "Selected subscription plan was not found."
        });
      }
      unitPrice = planDoc.price;
    }

    const parsedQty = Math.min(20, Math.max(1, Number(quantity) || 1));
    const slot = DELIVERY_SLOTS.includes(deliverySlot)
      ? deliverySlot
      : DELIVERY_SLOTS[0];

    const order = await Order.create({
      id: generateOrderId(),
      name: String(name).trim(),
      phone: cleanPhone,
      address: String(address).trim(),
      meal: mealDoc.name,
      plan: chosenPlan,
      quantity: parsedQty,
      deliverySlot: slot,
      notes: notes ? String(notes).trim().slice(0, 250) : "",
      totalAmount: unitPrice * parsedQty,
      status: "Received"
    });

    res.status(201).json({
      message: "Your tiffin order has been placed!",
      order
    });
  } catch (err) {
    console.error("Failed to create order:", err);
    res.status(500).json({
      message: "Unable to place order. Please try again."
    });
  }
}

async function trackOrder(req, res) {
  try {
    const orderId = (req.query.orderId || "").trim();
    const phone = (req.query.phone || "").trim();

    if (!orderId && !phone) {
      return res.status(400).json({
        message: "Enter an order ID or phone number to track."
      });
    }

    const filter = orderId
      ? { id: orderId.toUpperCase() }
      : { phone };

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    if (!orders.length) {
      return res.status(404).json({
        message: "No matching orders found."
      });
    }

    const publicSummary = orders.map((order) => ({
      id: order.id,
      customerFirstName: order.name.split(" ")[0],
      meal: order.meal,
      plan: order.plan,
      quantity: order.quantity,
      deliverySlot: order.deliverySlot,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }));

    res.json(publicSummary);
  } catch (err) {
    console.error("Failed to track order:", err);
    res.status(500).json({
      message: "Unable to look up order status."
    });
  }
}

async function getOrders(req, res) {
  try {
    const filter = {};
    if (req.query.status && ORDER_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (req.query.q && req.query.q.trim()) {
      const pattern = new RegExp(escapeRegex(req.query.q.trim()), "i");
      filter.$or = [
        { id: pattern },
        { name: pattern },
        { phone: pattern },
        { meal: pattern }
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error("Failed to fetch orders:", err);
    res.status(500).json({
      message: "Unable to fetch orders."
    });
  }
}

async function getOrderStats(req, res) {
  try {
    const [summary] = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          activeOrders: {
            $sum: {
              $cond: [
                { $in: ["$status", ["Received", "Preparing", "Out for delivery"]] },
                1,
                0
              ]
            }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ["$status", "Delivered"] }, 1, 0] }
          },
          totalRevenue: {
            $sum: {
              $cond: [{ $ne: ["$status", "Cancelled"] }, "$totalAmount", 0]
            }
          }
        }
      }
    ]);

    res.json(
      summary || {
        totalOrders: 0,
        activeOrders: 0,
        deliveredOrders: 0,
        totalRevenue: 0
      }
    );
  } catch (err) {
    console.error("Failed to compute order stats:", err);
    res.status(500).json({ message: "Unable to compute stats." });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const order = await Order.findOneAndUpdate(
      { id: req.params.id },
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({
      message: "Order status updated.",
      order
    });
  } catch (err) {
    console.error("Failed to update order:", err);
    res.status(500).json({ message: "Unable to update order." });
  }
}

async function deleteOrder(req, res) {
  try {
    const order = await Order.findOneAndDelete({ id: req.params.id });
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({ message: "Order deleted." });
  } catch (err) {
    console.error("Failed to delete order:", err);
    res.status(500).json({ message: "Unable to delete order." });
  }
}

module.exports = {
  createOrder,
  trackOrder,
  getOrders,
  getOrderStats,
  updateOrderStatus,
  deleteOrder
};
