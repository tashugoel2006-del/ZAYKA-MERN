
import { GoogleGenAI } from "@google/genai";
import MenuItem from "../models/MenuItem.js";

const MODEL = "gemini-3.5-flash-lite";
const MAX_MESSAGE_LENGTH = 200;

const SYSTEM_INSTRUCTION = `
You are ZAYKA AI, a cheerful food guide for an Indian food ordering website.

Recommend only dishes provided in the available menu.
Never invent dishes, prices, ingredients, allergens or popularity.
Answer in the customer's language, using at most 45 words.
Do not calculate or display prices.

At the end, ALWAYS write one final line in this exact format:
PICKS: 1x2,3x1

Use menu item numbers and quantities.
Recommend at most 4 different dishes.
Use PICKS: none when no food recommendation is appropriate.
Never claim you can access accounts, orders or admin data.
`;

export const chatWithAI = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "ZAYKA AI is not configured yet.",
      });
    }

    const { message, preferences = [], history = [] } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > MAX_MESSAGE_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a message between 1 and 200 characters.",
      });
    }

    const allowedPreferences = [
      "Vegetarian",
      "Spicy",
      "Sweet",
      "Mild",
      "Light",
      "Filling",
    ];

    const safePreferences = Array.isArray(preferences)
      ? preferences.filter((item) =>
          allowedPreferences.includes(item)
        )
      : [];

    const safeHistory = Array.isArray(history)
      ? history.slice(-4).filter(
          (item) =>
            item &&
            typeof item.message === "string" &&
            ["user", "assistant"].includes(item.role)
        )
      : [];

    // Get available dishes from MongoDB
    const menuItems = await MenuItem.find({
      available: true,
      price: { $gt: 0 },
    })
      .select("name price type category description imageUrl wiki")
      .sort({ name: 1 })
      .lean();

    if (!menuItems.length) {
      return res.status(200).json({
        success: true,
        data: {
          answer: "Sorry, no dishes are available right now.",
          picks: [],
        },
      });
    }

    const numberedMenu = menuItems.map((food, index) => ({
      number: index + 1,
      ...food,
    }));

    const menuText = numberedMenu
      .map(
        (food) =>
          `${food.number}|${food.name}|${food.price}|${food.type}|${food.category}|${String(food.description || "").slice(0, 50)}`
      )
      .join("\n");

    const prompt = `
${SYSTEM_INSTRUCTION}

AVAILABLE MENU:
${menuText}

CUSTOMER PREFERENCES:
${safePreferences.join(", ") || "None"}

PREVIOUS CONVERSATION:
${
  safeHistory
    .map(
      (item) =>
        `${item.role}: ${item.message.slice(0, 300)}`
    )
    .join("\n") || "None"
}

CUSTOMER MESSAGE:
${message.trim()}
`;

    console.log("ZAYKA AI: Sending request to Gemini...");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    console.log("ZAYKA AI: Gemini response received.");

    const rawAnswer = response.text || "";

    if (!rawAnswer.trim()) {
      throw new Error("Gemini returned an empty response.");
    }

    const pickMatch = rawAnswer.match(/PICKS:\s*([^\n]*)/i);

    const answer = rawAnswer
      .replace(/PICKS:\s*[^\n]*/i, "")
      .trim();

    const picks = [];
    const seen = new Set();

    if (pickMatch && pickMatch[1].trim().toLowerCase() !== "none") {
      for (const match of pickMatch[1].matchAll(/(\d+)\s*x\s*(\d+)/gi)) {
        const number = Number(match[1]);
        const quantity = Math.min(
          Math.max(Number(match[2]), 1),
          10
        );

        const food = numberedMenu.find(
          (item) => item.number === number
        );

        if (
          !food ||
          seen.has(String(food._id)) ||
          picks.length >= 4
        ) {
          continue;
        }

        seen.add(String(food._id));

        picks.push({
          food: {
            _id: food._id,
            name: food.name,
            price: food.price,
            type: food.type,
            category: food.category,
            description: food.description,
            imageUrl: food.imageUrl,
            wiki: food.wiki,
          },
          quantity,
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        answer: answer || "Let me help you find something delicious!",
        picks,
      },
    });
  } catch (error) {
    console.error("FULL ZAYKA AI ERROR:", error);
    console.error("ERROR MESSAGE:", error.message);
    console.error("ERROR STATUS:", error.status);
    console.error("ERROR DETAILS:", error.error);

    const status = Number(error.status || error.statusCode);

    if (status === 429) {
      return res.status(429).json({
        success: false,
        message: "ZAYKA AI is busy. Please try again shortly.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "ZAYKA AI couldn't respond. Please try again.",
    });
  }
};
