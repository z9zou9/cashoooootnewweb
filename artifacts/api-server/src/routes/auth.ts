import { Router } from "express";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, generateReferralCode, createSession, requireAuth, validateSession } from "../lib/auth.js";
import { getClientIp, getUserAgent } from "../lib/client-meta.js";
import crypto from "crypto";

const router = Router();

// POST /auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, referralCode } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const existing = await db.select().from(usersTable)
      .where(eq(usersTable.email, email)).limit(1);
    if (existing.length) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }

    const existingUsername = await db.select().from(usersTable)
      .where(eq(usersTable.username, username)).limit(1);
    if (existingUsername.length) {
      res.status(400).json({ error: "Username already taken" });
      return;
    }

    let referredById: number | undefined;
    if (referralCode) {
      const referrer = await db.select().from(usersTable)
        .where(eq(usersTable.referralCode, referralCode)).limit(1);
      if (referrer.length) {
        referredById = referrer[0].id;
      }
    }

    const ip = getClientIp(req);
    const ua = getUserAgent(req);

    const newUsers = await db.insert(usersTable).values({
      username,
      email,
      passwordHash: hashPassword(password),
      referralCode: generateReferralCode(),
      referredById,
      registrationIp: ip,
      lastLoginIp: ip,
      lastLoginUserAgent: ua,
      lastLoginAt: new Date(),
    }).returning();

    const user = newUsers[0];
    const token = await createSession(user.id);

    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({
      user: {
        ...safeUser,
        coinBalance: Number(safeUser.coinBalance),
        usdBalance: Number(safeUser.usdBalance),
      },
      token
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Missing credentials" });
      return;
    }

    const users = await db.select().from(usersTable)
      .where(eq(usersTable.email, email)).limit(1);

    if (!users.length || users[0].passwordHash !== hashPassword(password)) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const user = users[0];
    if (user.status === "banned") {
      res.status(403).json({ error: "Account banned" });
      return;
    }

    await db.update(usersTable)
      .set({
        lastLoginAt: new Date(),
        lastLoginIp: getClientIp(req),
        lastLoginUserAgent: getUserAgent(req),
      })
      .where(eq(usersTable.id, user.id));

    const token = await createSession(user.id);
    const { passwordHash: _, ...safeUser } = user;
    res.json({
      user: {
        ...safeUser,
        coinBalance: Number(safeUser.coinBalance),
        usdBalance: Number(safeUser.usdBalance),
      },
      token
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /auth/logout
router.post("/logout", requireAuth, async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "") ||
                  (req as any).cookies?.token;
    if (token) {
      await db.delete(sessionsTable).where(eq(sessionsTable.token, token));
    }
    res.json({ success: true, message: "Logged out" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /auth/me
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { passwordHash: _, ...safeUser } = user;
    res.json({
      ...safeUser,
      coinBalance: Number(safeUser.coinBalance),
      usdBalance: Number(safeUser.usdBalance),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
