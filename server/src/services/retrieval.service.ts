// Retrieves the most Top-5 relevant document chunks from Qdrant using the embedding of the user's query.

import { generateEmbedding } from "./embedding.service.js";
import { qdrantClient } from "../config/qdrant.js";
import { env } from "../config/env.js";

const COLLECTION_NAME = env.QDRANT_COLLECTION_NAME;

export const retrieveRelevantChunks = async (
  query: string,
  limit: number = 5,
) => {
  try {
    // Validate user query
    if (!query.trim()) {
      throw new Error("Search query cannot be empty");
    }

    // Convert user query into a vector embedding
    const queryVector = await generateEmbedding(query, "RETRIEVAL_QUERY");

    // Search Qdrant for similar document vectors chunks
    const searchResults = await qdrantClient.query(COLLECTION_NAME, {
      query: queryVector,
      limit,
      with_payload: true,
      with_vector: false,
    });

    // Validate Qdrant payload and Return retrieved text(relevant chunks) along with source metadata and similarity score
    return searchResults.points.flatMap((result) => {
      const payload = result.payload;

      if (
        typeof payload?.text !== "string" ||
        typeof payload?.source !== "string" ||
        typeof payload?.title !== "string" ||
        typeof payload?.section !== "string" ||
        typeof payload?.position !== "number" ||
        typeof payload?.documentId !== "string"
      ) {
        return [];
      }

      return [
        {
          score: result.score,
          text: payload.text,
          source: payload.source,
          title: payload.title,
          section: payload.section,
          position: payload.position,
          documentId: payload.documentId,
        },
      ];
    });
  } catch (error) {
    console.error("Document retrieval error:", error);
    throw error;
  }
};
