import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

async function testGemini() {
  try {
    console.log("🚀 Starting Gemini Test...");
    console.log("Model:", process.env.GEMINI_MODEL);
    console.log("API Key Loaded:", !!process.env.GEMINI_API_KEY);

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing in .env");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    });

    console.log("📡 Sending request to Gemini...");

    const result = await model.generateContent(
      "Reply with exactly: Gemini API Working"
    );

    const response = result.response.text();

    console.log("✅ Success!");
    console.log("--------------------------------");
    console.log(response);
    console.log("--------------------------------");
  } catch (error) {
    console.error("❌ Gemini Test Failed");
    console.error(error);
  }
}

testGemini();