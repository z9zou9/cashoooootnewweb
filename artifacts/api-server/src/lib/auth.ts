import crypto from "crypto";
import { db, sessionsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request, Response, NextFunction } from "express";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "mastercashu_salt").digest("hex");
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function generateReferralCode(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

export async function createSession(userId: number): Promise<string> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  await db.insert(sessionsTable).values({ userId, token, expiresAt });
  return token;
}

export async function validateSession(token: string) {
  const sessions = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.token, token))
    .limit(1);

  if (!sessions.length) return null;
  const session = sessions[0];
  if (session.expiresAt < new Date()) return null;

  const users = await db.select().from(usersTable).where(eq(usersTable.id, session.userId)).limit(1);
  return users[0] || null;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "") || 
                (req as any).cookies?.token;
  
  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const user = await validateSession(token);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (user.status === "banned" || user.status === "suspended") {
    res.status(403).json({ error: "Account suspended" });
    return;
  }

  (req as any).user = user;
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  await requireAuth(req, res, async () => {
    const user = (req as any).user;
    if (user?.role !== "admin") {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  });
}
