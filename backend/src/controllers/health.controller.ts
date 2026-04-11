import type { Request, Response, NextFunction } from "express";
import { getHealthStatus } from "../services/health.service";

export async function healthHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const deep = req.query.deep === "1" || req.query.deep === "true";
    const status = await getHealthStatus({ deep });
    return res.status(status.ok ? 200 : 503).json(status);
  } catch (error) {
    return next(error);
  }
}
