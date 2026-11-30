import ReactMarkdown from "react-markdown";

// Displays a user query and its generated RAG answer.

interface ChatMessageProps {
  query: string;
  answer: string;
}

const ChatMessage = ({ query, answer }: ChatMessageProps) => {
  return (
    <div className="chat-message">
      <div className="user-message">
        <strong>You</strong>
        <p>{query}</p>
      </div>

      <div className="assistant-message">
        <strong>Assistant</strong>

        <div className="answer-content">
          <ReactMarkdown>{answer}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
