import express from "express";
import { rewriteContent, generateResumeSummary } from "../controllers/aiController.js";

const router = express.Router();

// Compatibility route
router.post("/rewrite", rewriteContent);

// New advanced route
router.post("/generate", generateResumeSummary);

export default router;
