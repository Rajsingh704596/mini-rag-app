import { Router } from "express";
import {
  testQdrantConnection,
  createDocumentCollection,
  createPayloadIndexes,
} from "../services/qdrant.service";

const router = Router();

// get req for Qdrant connection test
router.get("/test", async (req, res) => {
  try {
    const result = await testQdrantConnection();

    return res.status(200).json({
      success: true,
      message: "Qdrant connected successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Qdrant connection failed",
    });
  }
});

// post req for collection create in Qdrant
router.post("/collection", async (req, res) => {
  try {
    const result = await createDocumentCollection();

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create Qdrant collection",
    });
  }
});

export default router;

// post req for payload index create
router.post("/indexes", async (req, res) => {
  try {
    const result = await createPayloadIndexes();

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create payload indexes",
    });
  }
});
