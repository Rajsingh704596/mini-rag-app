import { Router } from "express";
import { retrieveChunksController } from "../controllers/retrieval.controller.js";

const router = Router();

// routes for semantic document retrieval
router.post("/search", retrieveChunksController);

export default router;
