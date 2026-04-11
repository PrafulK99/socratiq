import type { Request, Response, NextFunction } from "express";

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const message = err.message || "Unexpected error";
  return res.status(500).json({ error: message });
}
