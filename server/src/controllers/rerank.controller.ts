// Handles reranking requests by retrieving relevant chunks and ranking them using Cohere.

import type { Request, Response } from "express";
import { retrieveRelevantChunks } from "../services/retrieval.service.js";
import { rerankChunks } from "../services/rerank.service.js";

export const rerankController = async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid search query is required",
      });
    }

    // Retrieve top-5 chunks before reranking.
    const retrievedChunks = await retrieveRelevantChunks(query.trim());

    // Rerank the retrieved chunks and return the top 3.
    const rerankedChunks = await rerankChunks(query.trim(), retrievedChunks);

    return res.status(200).json({
      success: true,
      totalResults: rerankedChunks.length,
      data: rerankedChunks,
    });
  } catch (error) {
    console.error("Reranking controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to rerank retrieved documents",
    });
  }
};
