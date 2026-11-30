import ReactMarkdown from "react-markdown";

// Displays document source details used to generate an answer.

interface SourceCardProps {
  citation: string;
  title: string;
  source: string;
  section: string;
  text: string;
  rerankScore: number;
}

const SourceCard = ({
  citation,
  title,
  source,
  section,
  text,
  rerankScore,
}: SourceCardProps) => {
  return (
    <div className="source-card">
      <strong>
        {citation} {title}
      </strong>

      <p>Source: {source}</p>
      <p>Section: {section}</p>

      <div className="source-content">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>

      <small>Relevance: {(rerankScore * 100).toFixed(1)}%</small>
    </div>
  );
};

export default SourceCard;
