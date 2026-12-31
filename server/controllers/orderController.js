
import mongoose from "mongoose";
import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";

// Create a new order
export const createOrder = async (req, res) => {
  try {
    const { customerName, phone, address, items } = req.body;

    if (
      typeof customerName !== "string" ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid customer name.",
      });
    }

    if (typeof phone !== "string" || !/^[6-9][0-9]{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    if (
      typeof address !== "string" ||
      address.trim().length < 15 ||
      address.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid delivery address.",
      });
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty or contains too many items.",
      });
    }

    const seenIds = new Set();

    for (const item of items) {
      if (
        !item ||
        typeof item !== "object" ||
        !mongoose.isValidObjectId(item.menuItem) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20 ||
        seenIds.has(String(item.menuItem))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid or duplicate cart item.",
        });
      }

      seenIds.add(String(item.menuItem));
    }

    // Fetch trusted prices from MongoDB
    const menuItems = await MenuItem.find({
      _id: { $in: items.map((item) => item.menuItem) },
      available: true,
    });

    if (menuItems.length !== items.length) {
      return res.status(400).json({
        success: false,
        message: "One or more food items are unavailable.",
      });
    }

    const menuMap = new Map(
      menuItems.map((item) => [String(item._id), item])
    );

    const orderItems = items.map((item) => {
      const food = menuMap.get(String(item.menuItem));

      return {
        menuItem: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity,
      };
    });

    // Calculate total on the server
    const total = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.user?._id || null,
      customerName: customerName.trim(),
      phone,
      address: address.trim(),
      items: orderItems,
      total,
      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully!",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to place your order. Please try again.",
    });
  }
};

// Get orders belonging only to the logged-in customer
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Fetch customer orders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};
