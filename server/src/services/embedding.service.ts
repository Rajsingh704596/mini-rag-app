import { env } from "../config/env.js";
import { genAI } from "../config/gemini.js";

// same embedding model use for document store and user search query
export const generateEmbedding = async (
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
): Promise<number[]> => {
  try {
    // convert text to numerical vector
    const response = await genAI.models.embedContent({
      model: env.GEMINI_EMBEDDING_MODEL,
      contents: text,
      config: {
        taskType,
      },
    });

    const embedding = response.embeddings?.[0]?.values;

    if (!embedding) {
      throw new Error("Failed to generate embedding");
    }

    return embedding;
  } catch (error) {
    console.error("Embedding error:", error);
    throw error;
  }
};

// Counts text tokens using Gemini's tokenizer.
export const countGeminiTokens = async (text: string): Promise<number> => {
  try {
    const response = await genAI.models.countTokens({
      model: env.GEMINI_EMBEDDING_MODEL,
      contents: text,
    });

    if (typeof response.totalTokens !== "number") {
      throw new Error("Gemini token count is unavailable");
    }

    return response.totalTokens;
  } catch (error) {
    console.error("Token counting error:", error);
    throw error;
  }
};
