// token-based chunking service
import { getEncoding } from "js-tiktoken";

const encoder = getEncoding("cl100k_base");

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 120;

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

export const splitTextIntoChunks = (
  text: string,
  documentMetadata: Omit<ChunkMetadata, "position">,
): TextChunk[] => {
  if (!text.trim()) {
    throw new Error("Text cannot be empty");
  }

  const tokens = encoder.encode(text);
  const chunks: TextChunk[] = [];

  const step = CHUNK_SIZE - CHUNK_OVERLAP;

  for (let i = 0; i < tokens.length; i += step) {
    const chunkTokens = tokens.slice(i, i + CHUNK_SIZE);

    const content = encoder.decode(chunkTokens);

    chunks.push({
      content,
      tokenCount: chunkTokens.length,
      metadata: {
        ...documentMetadata,
        position: chunks.length,
      },
    });

    if (i + CHUNK_SIZE >= tokens.length) {
      break;
    }
  }

  return chunks;
};
