import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

export class ApiError extends Error {
  public statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = "ApiError";
  }
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  let statusCode = 500;
  let message = "Something went wrong, please try again.";

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if ((err as NodeJS.ErrnoException & { code?: number }).code === 11000) {
    statusCode = 400;
    message = "A record with this value already exists.";
  } else if (err.name === "ValidatorError") {
    statusCode = 400;
    message = err.message;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format.";
  }

  if (env.isDev) console.error("error:", err);
  res.status(statusCode).json({ success: false, message });
}