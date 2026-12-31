// Makes an ALREADY REGISTERED account an admin. Run only on your computer:
//   node createAdmin.js you@example.com
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.log("Usage: node createAdmin.js you@example.com");
  process.exit(1);
}

await connectDB();
const user = await User.findOneAndUpdate({ email }, { role: "admin" }, { returnDocument: "after" });
console.log(user ? `${user.email} is now: ${user.role}` : "No account with that email. Register it first.");
await mongoose.disconnect();