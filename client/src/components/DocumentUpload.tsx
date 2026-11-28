//component for document text and file ingestion controls

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { ingestDocument } from "../services/api";

const DocumentUpload = () => {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = async (event: SyntheticEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
      setError("Please select a .txt file.");
      event.currentTarget.value = "";
      return;
    }

    try {
      const content = await file.text();
      setText(content);
      setTitle(file.name.replace(/\.txt$/i, ""));
      setSource(file.name);
      setError("");
      setMessage("");
    } catch {
      setError("Unable to read the selected file.");
    }
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!text.trim() || !title.trim() || !source.trim()) {
      setError("Please provide document text, title, and source.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      setMessage("");

      const response = await ingestDocument({
        text,
        title: title.trim(),
        source: source.trim(),
        section: "General",
      });

      setMessage(
        `${response.data.message} Total chunks: ${response.data.totalChunks}`,
      );
      setText("");
      setTitle("");
      setSource("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Document ingestion failed.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="upload-section">
      <h2>Add a document</h2>
      <p>
        Upload a text file or paste content to add it to your knowledge base.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="document-file">Choose a .txt file</label>
        <input
          id="document-file"
          type="file"
          accept=".txt,text/plain"
          onChange={handleFileChange}
          disabled={isLoading}
        />

        <label htmlFor="document-title">Document title</label>
        <input
          id="document-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Introduction to RAG"
          disabled={isLoading}
        />

        <label htmlFor="document-source">Source</label>
        <input
          id="document-source"
          type="text"
          value={source}
          onChange={(event) => setSource(event.target.value)}
          placeholder="e.g. rag-notes.txt"
          disabled={isLoading}
        />

        <label htmlFor="document-text">Document content</label>
        <textarea
          id="document-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Paste your document content here..."
          rows={8}
          disabled={isLoading}
        />

        <button type="submit" disabled={isLoading || !text.trim()}>
          {isLoading ? "Adding document..." : "Add to knowledge base"}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
};

export default DocumentUpload;
