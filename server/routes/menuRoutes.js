
import express from "express";
import MenuItem from "../models/MenuItem.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ available: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      data: menuItems,
    });
  } catch (error) {
    console.error("Menu fetch error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch menu items.",
    });
  }
});

export default router;
