//Configures the backend API
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export { API_BASE_URL };

//Backend response TypeScript structure
export interface RAGResponse {
  success: boolean;
  data: {
    query: string;
    answer: string;
    sources: {
      citation: string;
      title: string;
      source: string;
      section: string;
      position: number;
      score: number;
      rerankScore: number;
      text: string;
    }[];
    totalRetrieved: number;
    totalReranked: number;
    processingTimeMs: number;
  };
}

// RAG API function for send user query to backend
export const sendRAGQuery = async (query: string): Promise<RAGResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/rag/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.message || "Failed to get an answer from the server",
    );
  }

  return response.json() as Promise<RAGResponse>;
};
