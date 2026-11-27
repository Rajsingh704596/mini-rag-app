import { Router } from "express";
import { ingestDocumentController } from "../controllers/document.controller.js";

const router = Router();

// post endpoint
router.post("/ingest", ingestDocumentController);

export default router;
