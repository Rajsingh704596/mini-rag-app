// Orchestrates the RAG pipeline from retrieval to answer generation.
// Includes token usage and estimated cost.

import { retrieveRelevantChunks } from "./retrieval.service.js";
import { rerankChunks } from "./rerank.service.js";
import { generateAnswer } from "./answer.service.js";
import { calculateEstimatedCost } from "./cost.service.js";
import { env } from "../config/env.js";

const MIN_RELEVANCE_SCORE = 0.3;

export const runRAGPipeline = async (query: string) => {
  const startTime = performance.now();

  const retrievedChunks = await retrieveRelevantChunks(query);
  const rerankedChunks = await rerankChunks(query, retrievedChunks);

  // Keep only chunks that meet the relevance threshold.
  const relevantChunks = rerankedChunks.filter(
    (chunk) => chunk.rerankScore >= MIN_RELEVANCE_SCORE,
  );

  // Avoid generating an answer when no relevant context is available.
  const result =
    relevantChunks.length > 0
      ? await generateAnswer(query, relevantChunks)
      : {
          answer:
            "I could not find the answer to your question in the provided documents.",
          tokenUsage: {
            promptTokens: 0,
            completionTokens: 0,
            totalTokens: 0,
          },
        };

  const processingTime = Math.round(performance.now() - startTime);

  return {
    query,
    answer: result.answer,

    sources: relevantChunks.map((chunk, index) => ({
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
    totalRelevant: relevantChunks.length,
    processingTimeMs: processingTime,
  };
};
