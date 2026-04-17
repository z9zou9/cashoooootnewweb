import { Router } from "express";
import { db, withdrawalsTable, usersTable, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth.js";

const router = Router();

const COIN_TO_USD = 0.001;
const MIN_WITHDRAWAL_USD = 5;

function formatWithdrawal(w: any, username?: string) {
  return {
    ...w,
    amount: Number(w.amount),
    coinAmount: Number(w.coinAmount),
    username: username || "",
  };
}

// GET /withdrawals (user's own)
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const page = Number(req.query.page) || 1;
    const limit = 20;
    const status = req.query.status as string | undefined;

    const all = await db.select().from(withdrawalsTable)
      .where(eq(withdrawalsTable.userId, user.id))
      .orderBy(desc(withdrawalsTable.createdAt));

    const filtered = status ? all.filter(w => w.status === status) : all;
    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    res.json({
      withdrawals: paginated.map(w => formatWithdrawal(w, user.username)),
      total,
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /withdrawals (create)
router.post("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { amount, payoutMethod, payoutAccount, userNote } = req.body;

    if (!amount || !payoutMethod || !payoutAccount) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const usdAmount = Number(amount);
    if (usdAmount < MIN_WITHDRAWAL_USD) {
      res.status(400).json({ error: `Minimum withdrawal is $${MIN_WITHDRAWAL_USD}` });
      return;
    }

    const coinAmount = usdAmount / COIN_TO_USD;
    if (Number(user.coinBalance) < coinAmount) {
      res.status(400).json({ error: "Insufficient balance" });
      return;
    }

    // Deduct coins
    await db.update(usersTable)
      .set({
        coinBalance: String(Number(user.coinBalance) - coinAmount),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id));

    const rows = await db.insert(withdrawalsTable).values({
      userId: user.id,
      amount: String(usdAmount),
      coinAmount: String(coinAmount),
      payoutMethod,
      payoutAccount,
      userNote,
    }).returning();

    // Record transaction
    await db.insert(transactionsTable).values({
      userId: user.id,
      type: "withdrawal",
      amount: String(-usdAmount),
      coinAmount: String(-coinAmount),
      description: `Withdrawal via ${payoutMethod}`,
      status: "pending",
    });

    res.status(201).json(formatWithdrawal(rows[0], user.username));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /withdrawals/admin
router.get("/admin", requireAdmin, async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = 20;
    const status = req.query.status as string | undefined;

    const all = await db.select({
      withdrawal: withdrawalsTable,
      username: usersTable.username,
    })
    .from(withdrawalsTable)
    .leftJoin(usersTable, eq(withdrawalsTable.userId, usersTable.id))
    .orderBy(desc(withdrawalsTable.createdAt));

    const filtered = status ? all.filter(r => r.withdrawal.status === status) : all;
    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    res.json({
      withdrawals: paginated.map(r => formatWithdrawal(r.withdrawal, r.username || "")),
      total,
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /withdrawals/:id/review
router.patch("/:id/review", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, adminNote } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      res.status(400).json({ error: "Invalid status" });
      return;
    }

    const wds = await db.select().from(withdrawalsTable)
      .where(eq(withdrawalsTable.id, id)).limit(1);
    if (!wds.length) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const wd = wds[0];

    // If rejected, refund the coins
    if (status === "rejected" && wd.status === "pending") {
      await db.update(usersTable)
        .set({
          coinBalance: String(Number((await db.select().from(usersTable).where(eq(usersTable.id, wd.userId)).limit(1))[0]?.coinBalance || 0) + Number(wd.coinAmount)),
          updatedAt: new Date(),
        })
        .where(eq(usersTable.id, wd.userId));
    }

    const updated = await db.update(withdrawalsTable)
      .set({ status, adminNote, updatedAt: new Date() })
      .where(eq(withdrawalsTable.id, id))
      .returning();

    const userRows = await db.select().from(usersTable)
      .where(eq(usersTable.id, wd.userId)).limit(1);

    res.json(formatWithdrawal(updated[0], userRows[0]?.username || ""));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
