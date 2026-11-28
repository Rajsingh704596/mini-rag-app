import express from "express";
import cors from "cors";
import geminiRoutes from "./routes/gemini.routes.js";
import embeddingRoutes from "./routes/embedding.routes.js";
import qdrantRoutes from "./routes/qdrant.routes.js";
import chunkRoutes from "./routes/chunk.routes.js";
import documentRoutes from "./routes/document.routes.js";
import retrievalRoutes from "./routes/retrieval.routes.js";
import rerankRoutes from "./routes/rerank.routes.js";
import ragRoutes from "./routes/rag.routes.js";
import requestLogger from "./middleware/requestLogger.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// logger
app.use(requestLogger);

// routes middleware
app.use("/api/gemini", geminiRoutes);
app.use("/api/embedding", embeddingRoutes);
app.use("/api/qdrant", qdrantRoutes);
app.use("/api/chunk", chunkRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/retrieval", retrievalRoutes);
app.use("/api/rerank", rerankRoutes);
app.use("/api/rag", ragRoutes);

// Handle unknown routes (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Handle forwarded errors (500)
app.use(errorHandler);

// app.get("/", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Smart RAG Assistant API is running!",
//   });
// });

export default app;
