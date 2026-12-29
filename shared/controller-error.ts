import type { Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

const duplicateLinkConstraints = new Set([
  "news_link_unique_idx",
  "videos_link_unique_idx",
  "podcasts_link_unique_idx",
  "galerias_link_unique_idx",
]);

function isDuplicateLinkError(
  error: unknown,
): error is Error & { code: string; constraint: string } {
  return error instanceof Error
    && "code" in error
    && error.code === "23505"
    && "constraint" in error
    && typeof error.constraint === "string"
    && duplicateLinkConstraints.has(error.constraint);
}

export function sendControllerError(response: Response, error: unknown): void {
  if (error instanceof ZodError) {
    response.status(400).json({ error: error.flatten() });
    return;
  }

  if (isDuplicateLinkError(error)) {
    response.status(409).json({ error: "Já existe uma publicação com este link." });
    return;
  }

  const status = error instanceof Error && "status" in error
    ? Number((error as Error & { status: number }).status)
    : 500;
  const message = error instanceof Error ? error.message : String(error);
  response.status(status).json({ error: message });
}
