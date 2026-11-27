import { Router } from "express";
import { rerankController } from "../controllers/rerank.controller.js";

const router = Router();

// routes for Cohere document reranking.
router.post("/search", rerankController);

export default router;
