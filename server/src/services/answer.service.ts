//  Generates answers using Gemini based on retrieved document context.

import { genAI } from "../config/gemini.js";

interface ContextChunk {
  text: string;
  source: string;
  title: string;
  section: string;
  position: number;
  rerankScore: number;
}

export const generateAnswer = async (query: string, chunks: ContextChunk[]) => {
  if (!query.trim()) {
    throw new Error("Query cannot be empty");
  }

  if (chunks.length === 0) {
    return "I couldn't find relevant information in the provided documents.";
  }

  const context = chunks
    .map(
      (chunk, index) =>
        `[${index + 1}] Title: ${chunk.title}\n` +
        `Section: ${chunk.section}\n` +
        `Source: ${chunk.source}\n` +
        `Content: ${chunk.text}`,
    )
    .join("\n\n");

  const prompt = `
You are a helpful AI assistant answering questions using provided documents.

Instructions:
- Answer using only the provided context.
- Do not invent facts or use outside knowledge.
- If the context does not contain the answer, say you could not find the answer in the provided documents.
- Include citation markers like [1] or [2] for the chunks supporting your answer.
- Keep the answer clear and concise.

Context:
${context}

Question:
${query}
`;

  const response = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text?.trim() || "Unable to generate an answer.";
};
