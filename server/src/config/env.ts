// check api key is exist or not
const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value.trim();
};

// centralized env config
export const env = {
  PORT: Number(process.env.PORT) || 5000,

  GEMINI_API_KEY: requiredEnv("GEMINI_API_KEY"),

  QDRANT_URL: requiredEnv("QDRANT_URL"),
  QDRANT_API_KEY: requiredEnv("QDRANT_API_KEY"),

  COHERE_API_KEY: requiredEnv("COHERE_API_KEY"),
};
