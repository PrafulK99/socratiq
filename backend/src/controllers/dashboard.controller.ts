import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { getStudentDashboard, getInstructorDashboard } from "../services/dashboard.service";

export async function studentDashboardHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const dashboard = await getStudentDashboard(req.user.id);
    return res.json(dashboard);
  } catch (error) {
    return next(error);
  }
}

export async function instructorDashboardHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (req.user.role !== "instructor") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const dashboard = await getInstructorDashboard();
    return res.json(dashboard);
  } catch (error) {
    return next(error);
  }
}
