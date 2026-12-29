import type { NextFunction, Request, Response } from "express";
import { timingSafeEqual } from "node:crypto";
import { env } from "./env.js";

export function requireAdmin(request: Request, response: Response, next: NextFunction): void {
  const authorization = request.header("authorization");
  const match = /^Bearer ([^\s]+)$/.exec(authorization ?? "");

  if (!match?.[1]) {
    response.status(401).json({ error: "Não autorizado." });
    return;
  }

  const provided = Buffer.from(match[1], "utf8");
  const expected = Buffer.from(env.ADMIN_API_KEY, "utf8");
  const authorized = provided.length === expected.length
    && timingSafeEqual(provided, expected);

  if (!authorized) {
    response.status(401).json({ error: "Não autorizado." });
    return;
  }

  next();
}
