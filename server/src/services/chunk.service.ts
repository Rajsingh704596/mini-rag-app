import { getEncoding } from "js-tiktoken";
import { countGeminiTokens } from "./embedding.service.js";
import { env } from "../config/env.js";

const CHUNK_SIZE = env.CHUNK_SIZE;
const CHUNK_OVERLAP = env.CHUNK_OVERLAP;

const encoding = getEncoding("cl100k_base");

export interface ChunkMetadata {
  source: string;
  title: string;
  section: string;
  position: number;
}

export interface TextChunk {
  content: string;
  tokenCount: number;
  metadata: ChunkMetadata;
}

// Splits text using token positions and retains the configured overlap.
export const splitTextIntoChunks = async (
  text: string,
  documentMetadata: Omit<ChunkMetadata, "position">,
): Promise<TextChunk[]> => {
  if (!text.trim()) {
    throw new Error("Text cannot be empty");
  }

  const tokens = encoding.encode(text);
  const chunks: TextChunk[] = [];

  let start = 0;

  while (start < tokens.length) {
    let end = Math.min(start + CHUNK_SIZE, tokens.length);

    let content = encoding.decode(tokens.slice(start, end));
    let tokenCount = await countGeminiTokens(content);

    // Reduce the chunk if Gemini's token count exceeds the limit.
    while (tokenCount > CHUNK_SIZE && end > start + 1) {
      end -= 10;
      content = encoding.decode(tokens.slice(start, end));
      tokenCount = await countGeminiTokens(content);
    }

    if (tokenCount > CHUNK_SIZE) {
      throw new Error("Unable to create a chunk within Gemini's token limit");
    }

    chunks.push({
      content,
      tokenCount,
      metadata: {
        ...documentMetadata,
        position: chunks.length,
      },
    });

    if (end >= tokens.length) {
      break;
    }

    start = end - CHUNK_OVERLAP;
  }

  return chunks;
};
