import { env } from "../config/env.js";
import { qdrantClient } from "../config/qdrant.js";

// Qdrant cloude connection test
export const testQdrantConnection = async () => {
  try {
    const response = await qdrantClient.getCollections(); // existing collection get from qdrant cloud

    return {
      connected: true,
      collections: response.collections,
    };
  } catch (error) {
    console.error("Qdrant connection error:", error);
    throw error;
  }
};

// Qdrant collection create
const COLLECTION_NAME = env.QDRANT_COLLECTION_NAME;

export const createDocumentCollection = async () => {
  try {
    const collectionExists =
      await qdrantClient.collectionExists(COLLECTION_NAME);

    if (collectionExists.exists) {
      return {
        created: false,
        message: "Collection already exists",
      };
    }

    await qdrantClient.createCollection(COLLECTION_NAME, {
      vectors: {
        size: 3072,
        distance: "Cosine",
      },
    });

    return {
      created: true,
      message: "Collection created successfully",
    };
  } catch (error) {
    console.error("Qdrant collection creation error:", error);
    throw error;
  }
};

// Qdrant Payload Indexes implement for fast filtering on metadata
export const createPayloadIndexes = async () => {
  try {
    // index field
    const fields = ["documentId", "position", "source", "createdAt"] as const;

    for (const field of fields) {
      await qdrantClient.createPayloadIndex(COLLECTION_NAME, {
        field_name: field,
        field_schema:
          field === "position" || field === "createdAt" ? "integer" : "keyword",
      });
    }

    return {
      success: true,
      message: "Payload indexes created successfully",
    };
  } catch (error) {
    console.error("Payload index creation error:", error);
    throw error;
  }
};
