import express from "express";
import { healthHandler } from "../controllers/health.controller";

const router = express.Router();

router.get("/", healthHandler);

export default router;
