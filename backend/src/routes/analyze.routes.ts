import express from "express";
import { analyzeHandler } from "../controllers/analyze.controller";

const router = express.Router();

router.post("/", analyzeHandler);

export default router;
