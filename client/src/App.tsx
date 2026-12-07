// Main application component for the Mini RAG Assistant.

import { useState } from "react";
import ChatInput from "./components/ChatInput";
import ChatMessage from "./components/ChatMessage";
import SourceCard from "./components/SourceCard";
import { sendRAGQuery } from "./services/api";
import type { RAGResponse } from "./services/api";
import DocumentUpload from "./components/DocumentUpload";

function App() {
  const [result, setResult] = useState<RAGResponse["data"] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleQuerySubmit = async (query: string) => {
    try {
      setIsLoading(true);
      setError("");
      setResult(null);

      const response = await sendRAGQuery(query);

      setResult(response.data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>Mini RAG Assistant</h1>
        <p>Ask questions based on your documents.</p>
      </header>

      {/*Document ingest */}
      <DocumentUpload />

      <section className="chat-container">
        <ChatInput onSubmit={handleQuerySubmit} isLoading={isLoading} />

        {isLoading && <p>Searching documents and generating answer...</p>}

        {error && <p role="alert">{error}</p>}

        {result && (
          <>
            <ChatMessage query={result.query} answer={result.answer} />

            {/* Source section  */}
            {result.sources.length > 0 && (
              <section className="sources-section">
                <h2>Sources</h2>

                {result.sources.map((source) => (
                  <SourceCard
                    key={`${source.source}-${source.position}`}
                    {...source}
                  />
                ))}
              </section>
            )}

            {/* Usage Metrics */}
            <section className="usage-section">
              <h2>Usage & Performance</h2>

              <div className="usage-item">
                <strong>Model</strong>
                <span>{result.usage.model}</span>
              </div>

              <div className="usage-item">
                <strong>Prompt tokens</strong>
                <span>{result.usage.promptTokens}</span>
              </div>

              <div className="usage-item">
                <strong>Completion tokens</strong>
                <span>{result.usage.completionTokens}</span>
              </div>

              <div className="usage-item">
                <strong>Total tokens</strong>
                <span>{result.usage.totalTokens}</span>
              </div>

              <div className="usage-divider" />

              <div className="usage-item">
                <strong>Estimated input cost</strong>
                <span>${result.estimatedCost.inputCostUsd.toFixed(8)}</span>
              </div>

              <div className="usage-item">
                <strong>Estimated output cost</strong>
                <span>${result.estimatedCost.outputCostUsd.toFixed(8)}</span>
              </div>

              <div className="usage-item usage-total">
                <strong>Estimated total cost</strong>
                <span>
                  ${result.estimatedCost.totalCostUsd.toFixed(8)}{" "}
                  {result.estimatedCost.currency}
                </span>
              </div>

              <div className="usage-divider" />

              <div className="usage-item">
                <strong>Processing time</strong>
                <span>{result.processingTimeMs} ms</span>
              </div>

              <small>
                {result.estimatedCost.estimated
                  ? "Estimated cost based on configured Gemini token rates. Embedding and Cohere reranking costs are excluded."
                  : "Cost estimate is not available."}
              </small>
            </section>
          </>
        )}
      </section>
    </main>
  );
}

export default App;
