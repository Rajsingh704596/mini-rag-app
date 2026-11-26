import express from "express";
import cors from "cors";
import geminiRoutes from "./routes/gemini.routes.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

app.use("/api/gemini", geminiRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart RAG Assistant API is running!",
  });
});

export default app;
