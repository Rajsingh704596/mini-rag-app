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
    usage: {
      model: string;
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
    };
    estimatedCost: {
      inputCostUsd: number;
      outputCostUsd: number;
      totalCostUsd: number;
      currency: string;
      estimated: boolean;
    };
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

// Document Ingest response types from backend
export interface IngestResponse {
  success: boolean;
  data: {
    documentId: string;
    totalChunks: number;
    message: string;
  };
}

//Document Ingest input types (object structure)
export interface IngestDocumentInput {
  text: string;
  source: string;
  title: string;
  section: string;
}

// Ingestion API function call for send document text and metadata to backend
export const ingestDocument = async (
  document: IngestDocumentInput,
): Promise<IngestResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/documents/ingest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(document),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || "Failed to ingest document");
  }

  return response.json() as Promise<IngestResponse>;
};
