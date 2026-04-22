import type { Request, Response } from "express";
import { ZodError } from "zod";
import { AiProviderError } from "../services/ai/error.js";

export function errorHandler(err: unknown, _req: Request, res: Response) {
  if (err instanceof AiProviderError) {
    return res.status(err.status).json({
      error: err.message,
      detail: {
        provider: err.provider,
        code: err.code,
        retryable: err.retryable
      }
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      detail: err.flatten()
    });
  }

  if (err instanceof Error) {
    return res.status(500).json({
      error: "Internal server error",
      detail: err.message
    });
  }

  return res.status(500).json({ error: "Unknown server error" });
}
