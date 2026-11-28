//Orchestrates the RAG pipeline from retrieval to answer generation.

import { retrieveRelevantChunks } from "./retrieval.service.js";
import { rerankChunks } from "./rerank.service.js";
import { generateAnswer } from "./answer.service.js";

export const runRAGPipeline = async (query: string) => {
  const startTime = performance.now();

  // Retrieve top 5 relevant chunks from Qdrant.
  const retrievedChunks = await retrieveRelevantChunks(query);

  // Rerank retrieved chunks and select the top 3.
  const rerankedChunks = await rerankChunks(query, retrievedChunks);

  // Generate a grounded answer using the reranked context.
  const answer = await generateAnswer(query, rerankedChunks);

  const processingTime = Math.round(performance.now() - startTime);

  return {
    query,
    answer,
    sources: rerankedChunks.map((chunk, index) => ({
      citation: `[${index + 1}]`,
      title: chunk.title,
      source: chunk.source,
      section: chunk.section,
      position: chunk.position,
      score: chunk.score,
      rerankScore: chunk.rerankScore,
      text: chunk.text,
    })),
    totalRetrieved: retrievedChunks.length,
    totalReranked: rerankedChunks.length,
    processingTimeMs: processingTime,
  };
};
