import type { Request } from "express";

export function getClientIp(req: Request): string | null {
  // Rely on Express's req.ip which is computed from the trust-proxy
  // configuration (set to 1 hop = Replit's edge proxy). This avoids trusting
  // arbitrary client-supplied X-Forwarded-For headers.
  return req.ip ?? req.socket?.remoteAddress ?? null;
}

export function getUserAgent(req: Request): string | null {
  const ua = req.headers["user-agent"];
  if (typeof ua === "string" && ua.length > 0) return ua.slice(0, 500);
  return null;
}
