import type { Request, Response } from "express";
import { ingestDocument } from "../services/document.service.js";

// Request aur response handle
export const ingestDocumentController = async (req: Request, res: Response) => {
  try {
    const { text, source, title, section } = req.body;

    // Validate incoming request
    if (
      typeof text !== "string" ||
      !text.trim() ||
      typeof source !== "string" ||
      !source.trim() ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof section !== "string" ||
      !section.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "text, source, title, and section are required",
      });
    }

    // Call document ingestion service
    const result = await ingestDocument({
      text: text.trim(),
      source: source.trim(),
      title: title.trim(),
      section: section.trim(),
    });

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Document ingestion error:", error);

    return res.status(500).json({
      success: false,
      message: "Document ingestion failed",
    });
  }
};
