import { env } from "../config/env.js";
import { genAI } from "../config/gemini.js";

interface ContextChunk {
  text: string;
  source: string;
  title: string;
  section: string;
  position: number;
  rerankScore: number;
}

export interface AnswerResult {
  answer: string;
  tokenUsage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

const MODEL_NAME = env.GEMINI_MODEL;

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 2000;
const REQUEST_TIMEOUT = 60000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const apiError = error as {
    status?: number;
    message?: string;
    name?: string;
  };

  const message = apiError.message?.toLowerCase() || "";

  if (
    apiError.status === 429 &&
    (message.includes("per day") ||
      message.includes("requests per day") ||
      message.includes("daily"))
  ) {
    return false;
  }

  return (
    apiError.name === "AbortError" ||
    apiError.status === 503 ||
    apiError.status === 429
  );
};

export const generateAnswer = async (
  query: string,
  chunks: ContextChunk[],
): Promise<AnswerResult> => {
  if (!query.trim()) {
    throw new Error("Query cannot be empty");
  }

  if (chunks.length === 0) {
    return {
      answer:
        "I could not find the answer to your question in the provided documents.",
      tokenUsage: {
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
      },
    };
  }

  const context = chunks
    .map(
      (chunk, index) =>
        `[${index + 1}]\n` +
        `Title: ${chunk.title}\n` +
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
- If the context does not contain the answer, clearly say that you could not find it in the provided documents.
- Include inline citation markers such as [1] or [2] for supporting chunks.
- Only cite chunks that support your answer.
- Keep the answer clear and concise.

Context:
${context}

Question:
${query}
`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const abortController = new AbortController();

    const timeoutId = setTimeout(() => {
      abortController.abort();
    }, REQUEST_TIMEOUT);

    try {
      const response = await genAI.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          abortSignal: abortController.signal,
          temperature: 0.2,
          maxOutputTokens: 1024,
        },
      });

      const usage = response.usageMetadata;

      return {
        answer:
          response.text?.trim() ||
          "Unable to generate an answer from the provided documents.",
        tokenUsage: {
          promptTokens: usage?.promptTokenCount ?? 0,
          completionTokens: usage?.candidatesTokenCount ?? 0,
          totalTokens: usage?.totalTokenCount ?? 0,
        },
      };
    } catch (error) {
      if (!isRetryableError(error) || attempt === MAX_RETRIES) {
        throw error;
      }

      const apiError = error as {
        message?: string;
      };

      const retryDelayMatch = apiError.message?.match(
        /retry in (\d+(?:\.\d+)?)\s*s/i,
      );

      const retryAfter = retryDelayMatch
        ? Number(retryDelayMatch[1]) * 1000
        : 0;

      const exponentialDelay = INITIAL_RETRY_DELAY * 2 ** attempt;
      const delay = Math.max(exponentialDelay, retryAfter);

      console.warn(
        `Gemini temporarily unavailable. Retry ${attempt + 1}/${MAX_RETRIES} in ${Math.ceil(delay / 1000)}s.`,
      );

      await wait(delay);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error("Unable to generate an answer after retries.");
};
