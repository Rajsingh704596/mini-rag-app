//Orchestrates the RAG pipeline from retrieval to answer generation.
// rag pipeline token usage and estimated cost include

import { retrieveRelevantChunks } from "./retrieval.service.js";
import { rerankChunks } from "./rerank.service.js";
import { generateAnswer } from "./answer.service.js";
import { calculateEstimatedCost } from "./cost.service.js";
import { env } from "../config/env.js";

export const runRAGPipeline = async (query: string) => {
  const startTime = performance.now();

  const retrievedChunks = await retrieveRelevantChunks(query);
  const rerankedChunks = await rerankChunks(query, retrievedChunks);
  const result = await generateAnswer(query, rerankedChunks);

  const processingTime = Math.round(performance.now() - startTime);

  return {
    query,
    answer: result.answer,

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

    usage: {
      model: env.GEMINI_MODEL,
      ...result.tokenUsage,
    },

    estimatedCost: calculateEstimatedCost(result.tokenUsage),

    totalRetrieved: retrievedChunks.length,
    totalReranked: rerankedChunks.length,
    processingTimeMs: processingTime,
  };
};
