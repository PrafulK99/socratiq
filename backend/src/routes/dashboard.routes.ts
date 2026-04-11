import express from "express";
import { studentDashboardHandler, instructorDashboardHandler } from "../controllers/dashboard.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = express.Router();

router.get("/student", requireAuth, studentDashboardHandler);
router.get("/instructor", requireAuth, instructorDashboardHandler);

export default router;
