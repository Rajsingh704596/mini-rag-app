// Gemini SDK import
import { GoogleGenAI } from "@google/genai";
import { env } from "./env.js";

export const genAI = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
});
