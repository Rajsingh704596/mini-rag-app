// Cohere client configuration for document reranking.

import { CohereClient } from "cohere-ai";
import { env } from "./env.js";

export const cohereClient = new CohereClient({
  token: env.COHERE_API_KEY,
});
