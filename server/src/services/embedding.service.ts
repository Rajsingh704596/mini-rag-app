import { genAI } from "../config/gemini.js";

// same embedding model use for document store and user search query
export const generateEmbedding = async (
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
): Promise<number[]> => {
  try {
    // convert text to numerical vector
    const response = await genAI.models.embedContent({
      model: "gemini-embedding-001",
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
