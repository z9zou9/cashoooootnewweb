import { Router } from "express";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

// GET /wallet
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const txRows = await db.select().from(transactionsTable)
      .where(eq(transactionsTable.userId, user.id));

    const totalEarned = txRows
      .filter(t => ["earn", "bonus", "referral"].includes(t.type) && t.status === "completed")
      .reduce((s, t) => s + Number(t.amount), 0);
    const totalWithdrawn = txRows
      .filter(t => t.type === "withdrawal" && t.status === "completed")
      .reduce((s, t) => s + Number(t.amount), 0);
    const pendingEarnings = Number(user.pendingEarnings);

    res.json({
      coinBalance: Number(user.coinBalance),
      usdBalance: Number(user.usdBalance),
      pendingEarnings,
      totalEarned,
      totalWithdrawn,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /wallet/transactions
router.get("/transactions", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const type = req.query.type as string | undefined;

    const allTx = await db.select().from(transactionsTable)
      .where(eq(transactionsTable.userId, user.id))
      .orderBy(desc(transactionsTable.createdAt));

    const filtered = type ? allTx.filter(t => t.type === type) : allTx;
    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    res.json({
      transactions: paginated.map(t => ({
        ...t,
        amount: Number(t.amount),
        coinAmount: Number(t.coinAmount),
      })),
      total,
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
