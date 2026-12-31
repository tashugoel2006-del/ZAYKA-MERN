import express from "express";
import mongoose from "mongoose";
import { z } from "zod";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every route below needs a logged-in admin. The role is read from MongoDB.
router.use(protect, adminOnly);

const foodSchema = z.strictObject({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().min(1).max(300),
  price: z.number().min(1).max(10000),
  category: z.enum(["mains", "south", "snacks", "dessert", "drinks"]),
  type: z.enum(["veg", "nonveg"]),
  imageUrl: z.union([z.literal(""), z.string().max(500).regex(/^https:\/\/\S+$/, "Image URL must start with https://")]),
  available: z.boolean(),
});

const STEPS = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];
const statusSchema = z.strictObject({ status: z.enum([...STEPS, "Cancelled"]) });

const fail = (res, code, message) => res.status(code).json({ success: false, message });

// Returns clean data, or sends a 400 and returns null
function validate(schema, req, res) {
  const result = schema.safeParse(req.body);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  fail(res, 400, `${issue.path.join(".") || "Request"}: ${issue.message}`);
  return null;
}

// DASHBOARD
router.get("/stats", async (req, res) => {
  const [foodItems, customers, totalOrders, pendingOrders, deliveredOrders, recentOrders] = await Promise.all([
    MenuItem.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.countDocuments(),
    Order.countDocuments({ status: "Pending" }),
    Order.countDocuments({ status: "Delivered" }),
    Order.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({ success: true, data: { foodItems, customers, totalOrders, pendingOrders, deliveredOrders, recentOrders } });
});

// FOOD (includes unavailable dishes)
router.get("/menu", async (req, res) => {
  res.json({ success: true, data: await MenuItem.find().sort({ createdAt: -1 }) });
});

router.post("/menu", async (req, res) => {
  const food = validate(foodSchema, req, res);
  if (!food) return;
  res.status(201).json({ success: true, data: await MenuItem.create(food) });
});

router.put("/menu/:id", async (req, res) => {
  const food = validate(foodSchema, req, res);
  if (!food) return;
  const item = await MenuItem.findById(req.params.id);
  if (!item) return fail(res, 404, "Food item not found.");
  item.set(food);
  await item.save();
  res.json({ success: true, data: item });
});

router.delete("/menu/:id", async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) return fail(res, 404, "Food item not found.");
  res.json({ success: true, message: "Food item deleted." });
});

// CUSTOMERS: only safe fields are selected, never the password hash
router.get("/customers", async (req, res) => {
  const [users, totals] = await Promise.all([
    User.find({ role: "customer" }).select("name email createdAt").sort({ createdAt: -1 }).lean(),
    Order.aggregate([
      { $match: { user: { $ne: null } } },
      { $group: { _id: "$user", orderCount: { $sum: 1 }, lastOrderAt: { $max: "$createdAt" } } },
    ]),
  ]);
  const byUser = new Map(totals.map((t) => [String(t._id), t]));
  const data = users.map((u) => ({
    ...u,
    orderCount: byUser.get(String(u._id))?.orderCount || 0,
    lastOrderAt: byUser.get(String(u._id))?.lastOrderAt || null,
  }));
  res.json({ success: true, data });
});

// ORDERS: ?status=Pending&search=asha
router.get("/orders", async (req, res) => {
  const filter = {};
  const status = String(req.query.status || "");
  if ([...STEPS, "Cancelled"].includes(status)) filter.status = status;

  const search = String(req.query.search || "").trim().slice(0, 50);
  if (search) {
    // Escape special characters so the text is searched literally
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ customerName: pattern }, { phone: pattern }];
    if (mongoose.isValidObjectId(search)) filter.$or.push({ _id: search });
  }
  res.json({ success: true, data: await Order.find(filter).sort({ createdAt: -1 }).limit(200) });
});

// Orders move forward only (or get cancelled). Delivered and Cancelled are final.
router.patch("/orders/:id/status", async (req, res) => {
  const body = validate(statusSchema, req, res);
  if (!body) return;
  const order = await Order.findById(req.params.id);
  if (!order) return fail(res, 404, "Order not found.");

  const finished = order.status === "Delivered" || order.status === "Cancelled";
  const forward = STEPS.indexOf(body.status) > STEPS.indexOf(order.status);
  if (finished || (body.status !== "Cancelled" && !forward)) {
    return fail(res, 409, `Cannot change an order from ${order.status} to ${body.status}.`);
  }
  order.status = body.status;
  await order.save();
  res.json({ success: true, data: order });
});

router.use((error, req, res, next) => {
  if (error.name === "CastError") return fail(res, 400, "Invalid ID.");
  console.error("Admin API error:", error.message);
  return fail(res, 500, "Something went wrong. Please try again.");
});

export default router;