
import express from "express";

import {
  createOrder,
  getMyOrders,
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Guest and logged-in customers can place orders
router.post("/", (req, res, next) => {
  if (!req.cookies?.zayka_token) {
    return next();
  }

  return protect(req, res, next);
}, createOrder);

// Only logged-in customers can view their own orders
router.get("/my-orders", protect, getMyOrders);
console.log("ZAYKA ORDER ROUTES LOADED");
export default router;
