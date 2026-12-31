
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import MenuItem from "./models/MenuItem.js";

dotenv.config();

const foods = [
  { name: "Paneer Tikka", price: 220, category: "snacks", type: "veg", wiki: "Paneer_tikka", description: "Smoky, spiced paneer cubes." },
  { name: "Masala Dosa", price: 150, category: "south", type: "veg", wiki: "Masala_dosa", description: "Crisp dosa with potato masala." },
  { name: "Idli Sambar", price: 100, category: "south", type: "veg", wiki: "Idli", description: "Soft steamed idlis with sambar." },
  { name: "Chicken Biryani", price: 280, category: "mains", type: "nonveg", wiki: "Biryani", description: "Basmati rice layered with chicken and spices." },
  { name: "Butter Chicken", price: 320, category: "mains", type: "nonveg", wiki: "Butter_chicken", description: "Chicken in a buttery tomato gravy." },
  { name: "Chicken Tikka", price: 250, category: "snacks", type: "nonveg", wiki: "Chicken_tikka", description: "Char-grilled marinated chicken." },
  { name: "Chole Bhature", price: 160, category: "mains", type: "veg", wiki: "Chole_bhature", description: "Punjabi chickpeas with fluffy bhature." },
  { name: "Palak Paneer", price: 230, category: "mains", type: "veg", wiki: "Palak_paneer", description: "Paneer in a spiced spinach gravy." },
  { name: "Dal Makhani", price: 210, category: "mains", type: "veg", wiki: "Dal_makhani", description: "Slow-cooked creamy black lentils." },
  { name: "Pav Bhaji", price: 140, category: "snacks", type: "veg", wiki: "Pav_bhaji", description: "Buttery vegetable mash with soft pav." },
  { name: "Samosa", price: 60, category: "snacks", type: "veg", wiki: "Samosa", description: "Crisp pastry with a spiced filling." },
  { name: "Margherita Pizza", price: 199, category: "snacks", type: "veg", wiki: "Pizza_Margherita", description: "Tomato, mozzarella and basil." },
  { name: "Gulab Jamun", price: 90, category: "dessert", type: "veg", wiki: "Gulab_jamun", description: "Soft dumplings in warm sugar syrup." },
  { name: "Rasmalai", price: 120, category: "dessert", type: "veg", wiki: "Ras_malai", description: "Chenna discs in saffron milk." },
  { name: "Lassi", price: 90, category: "drinks", type: "veg", wiki: "Lassi", description: "Thick, chilled yoghurt drink." },
  { name: "Masala Chai", price: 40, category: "drinks", type: "veg", wiki: "Masala_chai", description: "Milk tea brewed with spices." },
];

const seedMenu = async () => {
  try {
    await connectDB();

    let inserted = 0;

    for (const food of foods) {
      const result = await MenuItem.updateOne(
        { name: food.name },
        { $setOnInsert: food },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
      }
    }

    const total = await MenuItem.countDocuments();

    console.log(`Menu seeding completed.`);
    console.log(`New dishes inserted: ${inserted}`);
    console.log(`Total dishes in database: ${total}`);
  } catch (error) {
    console.error("Menu seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedMenu();
