import { Router } from "express";
import { ragController } from "../controllers/rag.controller.js";

const router = Router();

//api routes for the end-to-end RAG pipeline.
router.post("/query", ragController);

export default router;
