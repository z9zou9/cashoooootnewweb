import { Router } from "express";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

// GET /dashboard/summary
router.get("/summary", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 86400000);

    const allTx = await db.select().from(transactionsTable)
      .where(eq(transactionsTable.userId, user.id));

    const todayEarned = allTx
      .filter(t => new Date(t.createdAt) >= today && ["earn","bonus","referral"].includes(t.type))
      .reduce((s, t) => s + Number(t.coinAmount), 0);

    const weekEarned = allTx
      .filter(t => new Date(t.createdAt) >= weekAgo && ["earn","bonus","referral"].includes(t.type))
      .reduce((s, t) => s + Number(t.coinAmount), 0);

    // Leaderboard rank
    const allUsers = await db.select().from(usersTable)
      .where(eq(usersTable.status, "active"));
    const sorted = allUsers.sort((a, b) => Number(b.totalEarned) - Number(a.totalEarned));
    const rank = sorted.findIndex(u => u.id === user.id) + 1;

    const canCheckinToday = !user.lastCheckinAt || 
      new Date(user.lastCheckinAt).toDateString() !== today.toDateString();

    const totalWithdrawn = allTx
      .filter(t => t.type === "withdrawal" && t.status === "completed")
      .reduce((s, t) => s + Math.abs(Number(t.amount)), 0);

    res.json({
      coinBalance: Number(user.coinBalance),
      usdBalance: Number(user.usdBalance),
      pendingEarnings: Number(user.pendingEarnings),
      totalEarned: Number(user.totalEarned),
      totalWithdrawn,
      streak: user.streak,
      level: user.level,
      xp: user.xp,
      xpToNext: (user.level * 500) - user.xp,
      rank: rank || allUsers.length,
      referralCount: 0,
      todayEarned,
      weekEarned,
      canCheckinToday,
      badgeCount: 0,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /dashboard/activity
router.get("/activity", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const txRows = await db.select().from(transactionsTable)
      .where(eq(transactionsTable.userId, user.id))
      .orderBy(desc(transactionsTable.createdAt))
      .limit(20);

    res.json(txRows.map(t => ({
      id: t.id,
      type: t.type,
      description: t.description,
      amount: Number(t.amount),
      coinAmount: Number(t.coinAmount),
      createdAt: t.createdAt,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
