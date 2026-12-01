// Validate required string environment variables
const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value.trim();
};

// Validate required numeric environment variables
const requiredNumberEnv = (name: string): number => {
  const value = process.env[name];

  if (value === undefined || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  const numberValue = Number(value);

  if (!Number.isFinite(numberValue) || numberValue < 0) {
    throw new Error(`Invalid numeric environment variable: ${name}`);
  }

  return numberValue;
};

// Validate server port
const port = process.env.PORT ? Number(process.env.PORT) : 5000;

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error("Invalid PORT environment variable");
}

// Centralized environment configuration
export const env = {
  // Server
  PORT: port,

  // Gemini
  GEMINI_API_KEY: requiredEnv("GEMINI_API_KEY"),
  GEMINI_MODEL: requiredEnv("GEMINI_MODEL"),
  GEMINI_EMBEDDING_MODEL: requiredEnv("GEMINI_EMBEDDING_MODEL"),

  // Qdrant
  QDRANT_URL: requiredEnv("QDRANT_URL"),
  QDRANT_API_KEY: requiredEnv("QDRANT_API_KEY"),
  QDRANT_COLLECTION_NAME: requiredEnv("QDRANT_COLLECTION_NAME"),

  // Cohere
  COHERE_API_KEY: requiredEnv("COHERE_API_KEY"),
  COHERE_RERANK_MODEL: requiredEnv("COHERE_RERANK_MODEL"),

  // Gemini pricing (USD per 1 million tokens)
  GEMINI_INPUT_PRICE_PER_MILLION: requiredNumberEnv(
    "GEMINI_INPUT_PRICE_PER_MILLION",
  ),
  GEMINI_OUTPUT_PRICE_PER_MILLION: requiredNumberEnv(
    "GEMINI_OUTPUT_PRICE_PER_MILLION",
  ),

  // Chunking configuration
  CHUNK_SIZE: requiredNumberEnv("CHUNK_SIZE"),
  CHUNK_OVERLAP: requiredNumberEnv("CHUNK_OVERLAP"),
};

// Validate chunking configuration
if (env.CHUNK_OVERLAP >= env.CHUNK_SIZE) {
  throw new Error("CHUNK_OVERLAP must be smaller than CHUNK_SIZE");
}
