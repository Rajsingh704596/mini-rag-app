// document ingestion

import { randomUUID } from "node:crypto";
import { generateEmbedding } from "./embedding.service.js";
import { splitTextIntoChunks } from "./chunk.service.js";
import { qdrantClient } from "../config/qdrant.js";
import { env } from "../config/env.js";

const COLLECTION_NAME = env.QDRANT_COLLECTION_NAME;

interface IngestDocumentInput {
  text: string;
  source: string;
  title: string;
  section: string;
}

export const ingestDocument = async ({
  text,
  source,
  title,
  section,
}: IngestDocumentInput) => {
  if (!text.trim()) {
    throw new Error("Document text cannot be empty");
  }

  const documentId = randomUUID();

  // Step 1: Split document into chunks with metadata
  const chunks = await splitTextIntoChunks(text, {
    source,
    title,
    section,
  });

  // Step 2: Generate embedding for each chunk
  const points = await Promise.all(
    chunks.map(async (chunk) => {
      const vector = await generateEmbedding(
        chunk.content,
        "RETRIEVAL_DOCUMENT",
      );

      return {
        id: randomUUID(),
        vector,
        payload: {
          documentId,
          text: chunk.content,
          source: chunk.metadata.source,
          title: chunk.metadata.title,
          section: chunk.metadata.section,
          position: chunk.metadata.position,
          tokenCount: chunk.tokenCount,
          createdAt: Math.floor(Date.now() / 1000),
        },
      };
    }),
  );

  // Step 3: Store vectors and metadata in Qdrant vector db
  await qdrantClient.upsert(COLLECTION_NAME, {
    wait: true,
    points,
  });

  return {
    documentId,
    totalChunks: chunks.length,
    message: "Document ingested successfully",
  };
};
