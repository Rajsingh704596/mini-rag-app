// Handles document retrieval requests and returns relevant chunks from the retrieval service.

import type { Request, Response } from "express";
import { retrieveRelevantChunks } from "../services/retrieval.service.js";

export const retrieveChunksController = async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid search query is required",
      });
    }

    const chunks = await retrieveRelevantChunks(query.trim());

    return res.status(200).json({
      success: true,
      totalResults: chunks.length,
      data: chunks,
    });
  } catch (error) {
    console.error("Retrieval controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve relevant documents",
    });
  }
};
