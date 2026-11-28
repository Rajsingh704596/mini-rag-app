import { Router } from "express";
import { splitTextIntoChunks } from "../services/chunk.service.js";

const router = Router();

// Chunking service test
router.post("/test", async (req, res) => {
  try {
    const { text } = req.body;

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required",
      });
    }

    // Wait for Gemini token counting and chunk generation
    const chunks = await splitTextIntoChunks(text, {
      source: "test-input",
      title: "Test Document",
      section: "Introduction",
    });

    return res.status(200).json({
      success: true,
      totalChunks: chunks.length,
      chunks,
    });
  } catch (error) {
    console.error("Chunking error:", error);

    return res.status(500).json({
      success: false,
      message: "Text chunking failed",
    });
  }
});

export default router;
