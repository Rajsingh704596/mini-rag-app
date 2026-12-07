# Mini RAG Assistant

A full-stack Retrieval-Augmented Generation (RAG) application that allows users to upload or provide text documents, retrieve relevant information using semantic search, rerank retrieved passages, and generate grounded answers using Google Gemini.

The application displays generated answers with inline citations, relevant source documents, token usage, estimated LLM costs, and processing time. It also handles queries when the uploaded documents do not contain relevant information.

---

## Table of Contents

- [Live Application](#live-application)
- [Project Overview](#project-overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [RAG Workflow](#rag-workflow)
- [Chunking Configuration](#chunking-configuration)
- [Embedding Configuration](#embedding-configuration)
- [Vector Database Configuration](#vector-database-configuration)
- [Retrieval and Reranking](#retrieval-and-reranking)
- [No-Answer Handling](#no-answer-handling)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Local Setup](#local-setup)
- [Evaluation](#evaluation)
- [Token Usage and Cost Tracking](#token-usage-and-cost-tracking)
- [Error Handling](#error-handling)
- [Limitations and Remarks](#limitations-and-remarks)
- [Deployment](#deployment)
- [Author](#author)

---

## Live Application

- **Frontend:** https://mini-rag-app-rouge.vercel.app/
- **Backend:** https://mini-rag-app-hwtv.onrender.com
- **Backend Health/Test Endpoint:** https://mini-rag-app-hwtv.onrender.com/api/gemini/test
- **GitHub Repository:** https://github.com/Rajsingh704596/mini-rag-app
- **Resume:** https://drive.google.com/file/d/1DKjADeEiErmdBGyZRsh6JhNvujxL7XvX/view?usp=drivesdk

---

## Project Overview

Mini RAG Assistant demonstrates an end-to-end RAG pipeline.

Instead of relying only on an LLM's pretrained knowledge, the application retrieves relevant information from user-provided documents and uses that information as context for generating answers.

The project includes document ingestion, token-aware chunking, embedding generation, vector storage, semantic retrieval, reranking, relevance filtering, grounded answer generation, and a React-based user interface.

The application is designed to avoid unsupported answers. When retrieved context does not meet the configured relevance threshold, it returns a no-answer response instead of generating an answer from unrelated documents.

## Features

- Upload `.txt` documents or provide text directly.
- Token-aware document chunking.
- Overlapping chunks to preserve contextual continuity.
- Gemini embedding generation.
- Qdrant Cloud vector storage.
- Semantic similarity search.
- Top-K document retrieval.
- Cohere reranking.
- Relevance threshold filtering after reranking.
- Grounded answer generation using Gemini.
- Inline citations in generated answers.
- Source cards with retrieval and reranking relevance scores.
- Hide source section when no relevant sources are available.
- Markdown rendering for answers and source content.
- Token usage tracking.
- Estimated LLM cost calculation.
- Processing time monitoring.
- No-answer fallback when relevant context is unavailable.
- Retry handling for eligible temporary Gemini API failures.
- Request timeout handling.
- Five-case evaluation dataset and evaluation script.
- Backend request logging and centralized error handling.
- Centralized environment configuration.

---

## Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express API]

    C --> D[Document Ingestion]
    D --> E[Token-aware Chunking]
    E --> F[Gemini Embeddings]
    F --> G[Qdrant Cloud]

    B --> H[RAG Query API]
    H --> I[Query Embedding]
    I --> J[Qdrant Retrieval]
    J --> K[Top 5 Candidates]
    K --> L[Cohere Reranker]
    L --> M[Relevance Threshold Filtering]

    M --> N{Relevant Chunks Available?}
    N -->|Yes| O[Top Relevant Chunks]
    O --> P[Gemini Answer Generation]
    P --> Q[Grounded Answer and Citations]

    N -->|No| R[No-Answer Response]

    Q --> S[Frontend]
    R --> S
    S --> T[Answer, Sources, Usage and Performance]
```

---

## Technology Stack

### Frontend

| Technology     | Purpose                           |
| -------------- | --------------------------------- |
| React          | User interface                    |
| TypeScript     | Type safety                       |
| Vite           | Development server and build tool |
| CSS            | Responsive styling                |
| React Markdown | Markdown rendering                |

### Backend

| Technology | Purpose                          |
| ---------- | -------------------------------- |
| Node.js    | Runtime                          |
| Express    | REST API                         |
| TypeScript | Type safety                      |
| tsx        | TypeScript development execution |
| dotenv     | Environment configuration        |

### AI and Retrieval

| Component         | Provider / Model                      |
| ----------------- | ------------------------------------- |
| Embedding model   | Google Gemini `gemini-embedding-001`  |
| Answer generation | Google Gemini `gemini-3.5-flash-lite` |
| Vector database   | Qdrant Cloud                          |
| Reranker          | Cohere `rerank-v3.5`                  |
| Tokenizer         | `js-tiktoken` with `cl100k_base`      |

---

## RAG Workflow

### 1. Document Ingestion

Users can provide documents through text input or `.txt` file upload.

The backend validates the submitted content and prepares it for processing.

### 2. Text Chunking

Documents are divided into smaller chunks before embedding generation.

The chunking process uses a configurable token limit and overlap to preserve contextual continuity between consecutive chunks.

### 3. Embedding Generation

Each chunk is converted into a numerical vector using the Gemini embedding model.

Document embeddings use the `RETRIEVAL_DOCUMENT` task type.

### 4. Vector Storage

The generated vectors and associated metadata are stored in Qdrant Cloud.

Each chunk is stored as an individual vector point.

### 5. Query Processing

When a user submits a question:

1. The query is converted into an embedding using `RETRIEVAL_QUERY`.
2. Qdrant performs semantic similarity search.
3. The top 5 candidate chunks are retrieved.
4. Cohere reranks the retrieved passages.
5. The reranked chunks are filtered using a relevance threshold.
6. Up to 3 relevant chunks are selected as context.
7. Gemini generates an answer using only the selected context.
8. The response is returned with citations, sources, usage metrics, and processing time.

If no chunks meet the relevance threshold, the application skips Gemini answer generation and returns a no-answer response.

---

## Chunking Configuration

The application uses token-aware chunking implemented with `js-tiktoken`.

| Parameter          |         Value |
| ------------------ | ------------: |
| Chunk size         |  1,000 tokens |
| Chunk overlap      |    120 tokens |
| Overlap percentage |           12% |
| Tokenizer          | `cl100k_base` |

### Chunking Strategy

- Documents are split into chunks using the configured token limit.
- Consecutive chunks overlap to preserve contextual continuity.
- Chunk token counts are checked against the configured limit.
- If a chunk exceeds the limit, its end position is reduced until it satisfies the configured limit.

**Remark:** The configured chunk size and overlap are initially measured using `cl100k_base`. Different tokenizers can produce different token counts, so token counts may vary across models.

---

## Embedding Configuration

| Parameter          | Value                  |
| ------------------ | ---------------------- |
| Provider           | Google Gemini          |
| Model              | `gemini-embedding-001` |
| Vector dimensions  | 3072                   |
| Document task type | `RETRIEVAL_DOCUMENT`   |
| Query task type    | `RETRIEVAL_QUERY`      |

The application generates document embeddings during ingestion and query embeddings during retrieval.

Using appropriate task configurations helps align document and query representations for semantic search.

---

## Vector Database Configuration

**Provider:** Qdrant Cloud

**Collection name:** `mini_rag_documents`

| Configuration     | Value                               |
| ----------------- | ----------------------------------- |
| Collection        | `mini_rag_documents`                |
| Vector dimensions | 3072                                |
| Distance metric   | Cosine                              |
| Embedding model   | `gemini-embedding-001`              |
| Storage strategy  | One vector point per document chunk |
| Upsert behavior   | Qdrant upsert with `wait: true`     |

### Payload Metadata Schema

Each stored point contains the chunk text and associated metadata.

| Field        | Description                   |
| ------------ | ----------------------------- |
| `documentId` | Document identifier           |
| `text`       | Chunk content                 |
| `source`     | Source filename or identifier |
| `title`      | Document title                |
| `section`    | Document section              |
| `position`   | Chunk position                |
| `tokenCount` | Estimated token count         |
| `createdAt`  | Creation timestamp            |

### Payload Indexes

The following payload indexes are configured:

| Field        | Index Type |
| ------------ | ---------- |
| `documentId` | Keyword    |
| `position`   | Integer    |
| `source`     | Keyword    |
| `createdAt`  | Integer    |

### Upsert Strategy

Each document is divided into chunks. Each chunk receives its own embedding and is stored as an individual Qdrant point with its associated metadata.

The ingestion operation uses `wait: true` so that Qdrant waits for the upsert operation to complete before returning.

---

## Retrieval and Reranking

### Retrieval Configuration

| Parameter         | Value                          |
| ----------------- | ------------------------------ |
| Retrieval method  | Dense vector similarity search |
| Vector database   | Qdrant Cloud                   |
| Similarity metric | Cosine                         |
| Initial Top-K     | 5                              |

### Reranking Configuration

| Parameter                      | Value         |
| ------------------------------ | ------------- |
| Reranker provider              | Cohere        |
| Reranker model                 | `rerank-v3.5` |
| Final context size             | Up to 3       |
| Minimum rerank relevance score | 0.30          |

### Retrieval Pipeline

```text
User Query
    |
    v
Query Embedding
    |
    v
Qdrant Semantic Search
    |
    v
Top 5 Retrieved Chunks
    |
    v
Cohere Reranking
    |
    v
Relevance Threshold Filtering
    |
    v
Up to 3 Relevant Chunks
    |
    v
Gemini Answer Generation
    |
    v
Grounded Answer with Citations
```

### Relevance Filtering

After Cohere reranks the retrieved chunks, the application checks their reranking relevance scores.

Only chunks with a rerank score greater than or equal to `0.30` are retained as answer context.

This threshold is an initial configurable heuristic. It helps prevent unrelated retrieved passages from being used to generate an answer.

---

## No-Answer Handling

The application includes a no-answer mechanism to avoid generating responses from irrelevant document context.

The behavior is:

1. Retrieve candidate chunks from Qdrant.
2. Rerank candidates using Cohere.
3. Filter the results using the minimum relevance score of `0.30`.
4. If relevant chunks are available, send them to Gemini for answer generation.
5. If no relevant chunks remain, skip Gemini generation and return a fallback response.

Example fallback response:

```text
I could not find the answer to your question in the provided documents.
```

### No-Answer UI Behavior

When no relevant chunks are available:

- The fallback answer is displayed.
- The Sources section is hidden.
- Gemini prompt, completion, and total generation tokens are reported as zero.
- Estimated Gemini answer-generation cost is reported as zero.
- Processing time still includes retrieval and reranking operations.

This behavior avoids displaying irrelevant source cards and prevents unnecessary Gemini answer-generation calls.

---

## Project Structure

```text
mini-rag-assistant/
│
├── client/
│   ├── dist/                  # Generated production build
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── DocumentUpload.tsx
│   │   │   └── SourceCard.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   ├── App.css
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── dist/                  # Generated compiled JavaScript
│   ├── evaluation/
│   │   ├── evaluate.ts
│   │   ├── gold-set.json
│   │   └── tsconfig.json
│   ├── src/
│   │   ├── config/
│   │   │   ├── cohere.ts
│   │   │   ├── env.ts
│   │   │   ├── gemini.ts
│   │   │   └── qdrant.ts
│   │   ├── controllers/
│   │   │   ├── document.controller.ts
│   │   │   ├── rag.controller.ts
│   │   │   ├── rerank.controller.ts
│   │   │   └── retrieval.controller.ts
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── requestLogger.ts
│   │   ├── routes/
│   │   │   ├── chunk.routes.ts
│   │   │   ├── document.routes.ts
│   │   │   ├── embedding.routes.ts
│   │   │   ├── gemini.routes.ts
│   │   │   ├── qdrant.routes.ts
│   │   │   ├── rag.routes.ts
│   │   │   ├── rerank.routes.ts
│   │   │   └── retrieval.routes.ts
│   │   ├── services/
│   │   │   ├── answer.service.ts
│   │   │   ├── chunk.service.ts
│   │   │   ├── cost.service.ts
│   │   │   ├── document.service.ts
│   │   │   ├── embedding.service.ts
│   │   │   ├── qdrant.service.ts
│   │   │   ├── rag.service.ts
│   │   │   ├── rerank.service.ts
│   │   │   └── retrieval.service.ts
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

`dist/` directories contain generated build output and are not the primary source-code directories.

---

## API Endpoints

The backend exposes the following route groups:

| Route            | Purpose                      |
| ---------------- | ---------------------------- |
| `/api/gemini`    | Gemini-related operations    |
| `/api/embedding` | Embedding operations         |
| `/api/qdrant`    | Qdrant operations            |
| `/api/chunk`     | Text chunking operations     |
| `/api/documents` | Document ingestion           |
| `/api/retrieval` | Document retrieval           |
| `/api/rerank`    | Retrieved document reranking |
| `/api/rag`       | End-to-end RAG query         |

### Document Ingestion

**Endpoint:** `POST /api/documents/ingest`

Example request:

```json
{
  "text": "Your document content goes here.",
  "title": "Sample Document",
  "source": "sample.txt",
  "section": "Introduction"
}
```

The ingestion pipeline chunks the document, generates embeddings, and stores the resulting vectors with metadata in Qdrant.

### RAG Query

**Endpoint:** `POST /api/rag/query`

Example request:

```json
{
  "query": "What is Retrieval Augmented Generation?"
}
```

The response contains the generated or fallback answer, relevant source information, token usage, estimated cost, and processing time.

---

## Environment Variables

Create environment files using the provided examples.

### Backend

Create `server/.env` using `server/.env.example`.

The backend configuration includes:

```env
PORT=5000

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

QDRANT_URL=your_qdrant_cluster_url
QDRANT_API_KEY=your_qdrant_api_key
QDRANT_COLLECTION_NAME=mini_rag_documents

COHERE_API_KEY=your_cohere_api_key
COHERE_RERANK_MODEL=rerank-v3.5

GEMINI_INPUT_PRICE_PER_MILLION=your_input_price
GEMINI_OUTPUT_PRICE_PER_MILLION=your_output_price

CHUNK_SIZE=1000
CHUNK_OVERLAP=120
```

Use the actual model names and pricing values from your `server/.env.example` and provider configuration.

### Frontend

Create `client/.env` using `client/.env.example`.

For local development:

```env
VITE_API_BASE_URL=http://localhost:5000
```

For production, configure the frontend API base URL to point to the deployed backend.

### Required Services

- Google Gemini API
- Qdrant Cloud
- Cohere API

**Security:** Never commit actual `.env` files or API keys to GitHub. Only commit `.env.example` files containing placeholders.

---

## Local Setup

### Prerequisites

- Node.js
- npm
- Google Gemini API key
- Qdrant Cloud credentials
- Cohere API key

### 1. Clone the Repository

```bash
git clone https://github.com/Rajsingh704596/mini-rag-app.git
cd mini-rag-assistant
```

### 2. Configure Backend

```bash
cd server
npm install
```

Create `server/.env` using `server/.env.example` and configure the required API keys.

### 3. Start Backend Development Server

```bash
npm run dev
```

The backend runs on the configured port, defaulting to `5000`.

### 4. Configure Frontend

Open a new terminal from the project root:

```bash
cd client
npm install
```

Create `client/.env` using `client/.env.example`.

```env
VITE_API_BASE_URL=http://localhost:5000
```

### 5. Start Frontend Development Server

```bash
npm run dev
```

Open the local Vite URL displayed in the terminal.

### Production Build

**Backend:**

```bash
cd server
npm run build
npm start
```

**Frontend:**

```bash
cd client
npm run build
npm run preview
```

---

## Evaluation

A small gold dataset containing five question-answer test cases is included in the project.

### Evaluation Dataset

```text
server/
└── evaluation/
    ├── evaluate.ts
    ├── gold-set.json
    └── tsconfig.json
```

### Test Coverage

The evaluation dataset covers:

1. Basic understanding of RAG.
2. Retrieval of project-specific information.
3. Chunking concepts.
4. Embeddings and semantic search.
5. Reranking.

### Evaluation Method

Each test case includes a question, expected answer, and expected source.

The evaluation script checks:

- Whether the expected source was retrieved.
- Whether a non-empty answer was returned.

A test case passes when both conditions are satisfied.

### Evaluation Results

| Metric                 | Result |
| ---------------------- | -----: |
| Total test cases       |      5 |
| Passed                 |      5 |
| Failed                 |      0 |
| Errors                 |      0 |
| Source hit rate        |   100% |
| Answer completion rate |   100% |
| Overall success rate   |   100% |

### Running Evaluation

Make sure:

1. The backend is running.
2. The required evaluation documents have been ingested into Qdrant.
3. The evaluation script is configured to use the correct API URL.

Run:

```bash
cd server
npx tsx evaluation/evaluate.ts
```

### Evaluation Limitations

The current evaluation verifies source matching and answer completion. It does not perform semantic correctness evaluation of generated answers.

Therefore, the reported 100% success rate means that all five test cases retrieved their expected source and returned a non-empty answer. It does not guarantee that every generated answer is semantically perfect.

---

## Token Usage and Cost Tracking

The application captures Gemini token usage from the model response metadata.

### Tracked Metrics

- Model name
- Prompt tokens
- Completion tokens
- Total tokens
- Estimated input cost
- Estimated output cost
- Estimated total cost
- Processing time

### Cost Calculation

```text
Input Cost =
(Prompt Tokens / 1,000,000) × Input Price

Output Cost =
(Completion Tokens / 1,000,000) × Output Price

Estimated Total Cost =
Input Cost + Output Cost
```

Pricing rates are configurable through environment variables.

### No-Answer Cost Behavior

When no relevant chunks are available after reranking and relevance filtering:

- Gemini answer generation is skipped.
- Prompt tokens are reported as `0`.
- Completion tokens are reported as `0`.
- Total generation tokens are reported as `0`.
- Estimated Gemini answer-generation cost is reported as `$0`.

Processing time still includes query embedding, vector retrieval, and reranking.

### Cost Limitations

The current cost estimate covers Gemini answer-generation tokens only.

It excludes:

- Embedding generation costs.
- Cohere reranking costs.
- Hosting and infrastructure costs.

The estimated cost depends on the pricing values configured by the application operator.

---

## Error Handling

The backend includes:

- Input validation.
- Centralized Express error handling.
- 404 handling for unknown routes.
- Request logging.
- Gemini request timeout.
- Retry handling for eligible transient errors.
- Graceful fallback when relevant document context is unavailable.

The Gemini answer-generation service retries eligible temporary failures, such as rate-limit and service-unavailable errors, with a delay between attempts. Daily quota exhaustion is not treated as a retryable error.

The frontend displays loading and error states during query processing and document ingestion.

---

## Limitations and Remarks

- The application currently supports text input and `.txt` file uploads.
- PDF and DOCX document parsing are not currently implemented.
- Retrieval quality depends on the quality of ingested documents.
- Chunk token counts can vary between tokenizers.
- The reranking relevance threshold of `0.30` is an initial heuristic and may require tuning against a larger evaluation dataset.
- The evaluation dataset contains only five test cases.
- Evaluation does not currently verify semantic answer correctness.
- Cost tracking currently covers Gemini answer-generation tokens only.
- Processing time includes retrieval and reranking even when Gemini answer generation is skipped.
- Production deployment may require additional authentication, rate limiting, monitoring, and security controls.

### Potential Improvements

- Add PDF and DOCX document parsing.
- Expand the evaluation dataset.
- Evaluate answer quality using semantic metrics or human review.
- Tune retrieval and reranking thresholds using a larger test set.
- Track embedding and reranking costs.
- Add document deletion and management.
- Add authentication and rate limiting.
- Improve observability and production monitoring.

---

## Deployment

| Component       | Platform     |
| --------------- | ------------ |
| Frontend        | Vercel       |
| Backend         | Render       |
| Vector Database | Qdrant Cloud |

### Current Deployment

- **Frontend:** https://mini-rag-app-rouge.vercel.app/
- **Backend:** https://mini-rag-app-hwtv.onrender.com
- **Vector Database:** Qdrant Cloud

### Deployment Configuration

**Frontend — Vercel**

- Root directory: `client`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL`

**Backend — Render**

- Root directory: `server`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Configure all required backend environment variables in the Render dashboard.

### Deployment Checklist

- [✓] Deploy the frontend.
- [✓] Deploy the backend.
- [✓] Configure production environment variables.
- [✓] Configure the frontend API base URL.
- [✓] Verify backend test endpoint.
- [✓] Verify Qdrant connectivity.
- [✓] Test document ingestion.
- [✓] Test the RAG query flow.
- [✓] Verify citations and source rendering.
- [✓] Verify no-answer behavior.
- [✓] Verify token usage and processing time.
- [✓] Perform final production regression testing.

---

## Author

**AI Engineer Assessment – Mini RAG Assistant**

Built using React, TypeScript, Node.js, Express, Google Gemini, Qdrant Cloud, and Cohere.

**GitHub:** https://github.com/Rajsingh704596/mini-rag-app

**Resume:** https://drive.google.com/file/d/1DKjADeEiErmdBGyZRsh6JhNvujxL7XvX/view?usp=drivesdk
