


import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    description: {
      type: String,
      required: true,
      maxlength: 300,
    },

    price: {
      type: Number,
      required: true,
      min: 1,
      max: 10000,
    },

    category: {
      type: String,
      required: true,
      enum: ["mains", "south", "snacks", "dessert", "drinks"],
    },

    type: {
      type: String,
      required: true,
      enum: ["veg", "nonveg"],
    },

    imageUrl: {
      type: String,
      default: "",
      validate: {
        validator: (value) => !value || /^https:\/\/.+/.test(value),
        message: "Image URL must use HTTPS.",
      },
    },

    wiki: {
      type: String,
      default: "",
    },

    available: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const MenuItem = mongoose.model("MenuItem", menuItemSchema);

export default MenuItem;
