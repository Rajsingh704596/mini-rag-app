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

            <section className="sources-section">
              <h2>Sources</h2>

              {result.sources.map((source) => (
                <SourceCard
                  key={`${source.source}-${source.position}`}
                  {...source}
                />
              ))}
            </section>

            <p>Processing time: {result.processingTimeMs} ms</p>
          </>
        )}
      </section>
    </main>
  );
}

export default App;
