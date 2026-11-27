// Retrieves the most Top-5 relevant document chunks from Qdrant using the embedding of the user's query.

import { generateEmbedding } from "./embedding.service.js";
import { qdrantClient } from "../config/qdrant.js";

const COLLECTION_NAME = "mini_rag_documents";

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

    // Return retrieved text(relevant chunks) along with source metadata and similarity score
    return searchResults.points.map((result) => ({
      score: result.score,
      text: result.payload?.text,
      source: result.payload?.source,
      title: result.payload?.title,
      section: result.payload?.section,
      position: result.payload?.position,
      documentId: result.payload?.documentId,
    }));
  } catch (error) {
    console.error("Document retrieval error:", error);
    throw error;
  }
};
