import { Router } from "express";
import { generateEmbedding } from "../services/embedding.service.js";

const router = Router();

// Embedding API Test
router.get("/test", async (req, res) => {
  try {
    // text pass to embedded model for convert in vector
    const text =
      "Artificial Intelligence helps machines understand information.";

    // Generate an embedding vector for document retrieval using Gemini
    const embedding = await generateEmbedding(text, "RETRIEVAL_DOCUMENT");

    return res.status(200).json({
      success: true,
      message: "Embedding generated successfully",
      dimensions: embedding.length,
      preview: embedding.slice(0, 5),
    });
  } catch (error) {
    console.error("Embedding test failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate embedding",
    });
  }
});

export default router;
