// Reranks retrieved document chunks using Cohere  to prioritize the most relevant context for the user's query.

import { cohereClient } from "../config/cohere.js";
import { env } from "../config/env.js";

interface RetrievedChunk {
  score: number;
  text: string;
  source: string;
  title: string;
  section: string;
  position: number;
  documentId: string;
}

export const rerankChunks = async (
  query: string,
  chunks: RetrievedChunk[],
  topN: number = 3,
) => {
  try {
    if (!query.trim()) {
      throw new Error("Reranking query cannot be empty");
    }

    if (chunks.length === 0) {
      return [];
    }

    // Rank retrieved chunks by their relevance to the query.
    const response = await cohereClient.v2.rerank({
      model: env.COHERE_RERANK_MODEL,
      query,
      documents: chunks.map((chunk) => chunk.text),
      topN: Math.min(topN, chunks.length), //relevant 3 chunks return
    });

    return response.results.map((result) => ({
      ...chunks[result.index],
      rerankScore: result.relevanceScore,
    }));
  } catch (error) {
    console.error("Cohere reranking error:", error);
    throw error;
  }
};
