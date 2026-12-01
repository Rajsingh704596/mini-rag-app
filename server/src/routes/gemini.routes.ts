import { Router } from "express";
import { genAI } from "../config/gemini.js";
import { env } from "../config/env.js";

const router = Router();

// gemini api test
router.get("/test", async (req, res) => {
  try {
    //response generate from Gemini LLM
    const response = await genAI.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: "Say hello in one short sentence.",
    });

    return res.status(200).json({
      success: true,
      message: response.text,
    });
  } catch (error) {
    console.error("Gemini API Error:", error);

    return res.status(500).json({
      success: false,
      message: "Gemini API connection failed",
    });
  }
});

export default router;
