// Displays a user query and its generated RAG answer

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
        <p>{answer}</p>
      </div>
    </div>
  );
};

export default ChatMessage;
