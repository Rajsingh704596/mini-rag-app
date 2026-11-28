// input form for submitting user questions

import { useState } from "react";
import type { SyntheticEvent } from "react";

interface ChatInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
}

const ChatInput = ({ onSubmit, isLoading }: ChatInputProps) => {
  const [query, setQuery] = useState("");

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery || isLoading) {
      return;
    }

    onSubmit(trimmedQuery);
    setQuery("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Ask something about your documents..."
        disabled={isLoading}
      />

      <button type="submit" disabled={isLoading || !query.trim()}>
        {isLoading ? "Thinking..." : "Send"}
      </button>
    </form>
  );
};

export default ChatInput;
