//  Handles end-to-end RAG query requests.

import type { Request, Response } from "express";
import { runRAGPipeline } from "../services/rag.service.js";

export const ragController = async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid query is required",
      });
    }

    const result = await runRAGPipeline(query.trim());

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("RAG controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process RAG query",
    });
  }
};
