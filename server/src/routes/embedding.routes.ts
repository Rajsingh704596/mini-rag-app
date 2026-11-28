import { Router } from "express";
import {
  generateEmbedding,
  countGeminiTokens,
} from "../services/embedding.service.js";

const router = Router();

// Embedding and Gemini token-counting API test
router.get("/test", async (req, res) => {
  try {
    const text =
      "Artificial Intelligence helps machines understand information.";

    // Generate an embedding vector for document retrieval
    const embedding = await generateEmbedding(text, "RETRIEVAL_DOCUMENT");

    // Count tokens using Gemini's tokenizer
    const tokenCount = await countGeminiTokens(text);

    return res.status(200).json({
      success: true,
      message: "Embedding and token count generated successfully",
      dimensions: embedding.length,
      tokenCount,
      preview: embedding.slice(0, 5),
    });
  } catch (error) {
    console.error("Embedding test failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate embedding or count tokens",
    });
  }
});

export default router;
