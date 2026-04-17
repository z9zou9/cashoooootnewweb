import { Router } from "express";
import { db, withdrawalsTable, usersTable, transactionsTable, conversionsTable, offerwallsTable } from "@workspace/db";
import { eq, desc, inArray } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth.js";
import { getClientIp, getUserAgent } from "../lib/client-meta.js";
import { computeWithdrawalRisk } from "../lib/withdrawal-risk.js";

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

function stripIpFromUserView(w: any) {
  // Hide IPs/UA from users — admins see them via admin endpoints
  const { requestIp: _ip, requestUserAgent: _ua, ...rest } = w;
  return rest;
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
      withdrawals: paginated.map(w => stripIpFromUserView(formatWithdrawal(w, user.username))),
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
      requestIp: getClientIp(req),
      requestUserAgent: getUserAgent(req),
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

    res.status(201).json(stripIpFromUserView(formatWithdrawal(rows[0], user.username)));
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

    const withRisk = await Promise.all(
      paginated.map(async (r) => {
        const base = formatWithdrawal(r.withdrawal, r.username || "");
        const risk = await computeWithdrawalRisk(r.withdrawal.id);
        return {
          ...base,
          risk: risk
            ? { score: risk.score, points: risk.points, flagCount: risk.flags.length }
            : null,
        };
      }),
    );

    res.json({
      withdrawals: withRisk,
      total,
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /withdrawals/admin/grouped — group withdrawals by payoutAccount
router.get("/admin/grouped", requireAdmin, async (req, res) => {
  try {
    const status = req.query.status as string | undefined;

    const rows = await db.select({
      withdrawal: withdrawalsTable,
      username: usersTable.username,
    })
    .from(withdrawalsTable)
    .leftJoin(usersTable, eq(withdrawalsTable.userId, usersTable.id))
    .orderBy(desc(withdrawalsTable.createdAt));

    const filtered = status ? rows.filter(r => r.withdrawal.status === status) : rows;

    const groups = new Map<string, any>();
    for (const r of filtered) {
      const key = r.withdrawal.payoutAccount;
      let g = groups.get(key);
      if (!g) {
        g = {
          payoutAccount: key,
          payoutMethod: r.withdrawal.payoutMethod,
          users: new Map<number, any>(),
          withdrawalCount: 0,
          totalCoins: 0,
          totalUsd: 0,
          pendingCount: 0,
          approvedCount: 0,
          rejectedCount: 0,
          latestAt: r.withdrawal.createdAt,
        };
        groups.set(key, g);
      }
      g.withdrawalCount += 1;
      g.totalCoins += Number(r.withdrawal.coinAmount);
      g.totalUsd += Number(r.withdrawal.amount);
      if (r.withdrawal.status === "pending") g.pendingCount += 1;
      else if (r.withdrawal.status === "approved") g.approvedCount += 1;
      else if (r.withdrawal.status === "rejected") g.rejectedCount += 1;
      if (new Date(r.withdrawal.createdAt) > new Date(g.latestAt)) g.latestAt = r.withdrawal.createdAt;

      let u = g.users.get(r.withdrawal.userId);
      if (!u) {
        u = {
          userId: r.withdrawal.userId,
          username: r.username || "",
          withdrawalCount: 0,
          totalCoins: 0,
        };
        g.users.set(r.withdrawal.userId, u);
      }
      u.withdrawalCount += 1;
      u.totalCoins += Number(r.withdrawal.coinAmount);
    }

    const result = Array.from(groups.values())
      .map(g => ({
        payoutAccount: g.payoutAccount,
        payoutMethod: g.payoutMethod,
        accountCount: g.users.size,
        withdrawalCount: g.withdrawalCount,
        totalCoins: g.totalCoins,
        totalUsd: g.totalUsd,
        pendingCount: g.pendingCount,
        approvedCount: g.approvedCount,
        rejectedCount: g.rejectedCount,
        latestAt: g.latestAt,
        users: Array.from(g.users.values()),
      }))
      .sort((a, b) => {
        if (b.accountCount !== a.accountCount) return b.accountCount - a.accountCount;
        return new Date(b.latestAt).getTime() - new Date(a.latestAt).getTime();
      });

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /withdrawals/admin/by-account?account=xxx — full detail for one wallet
router.get("/admin/by-account", requireAdmin, async (req, res) => {
  try {
    const account = req.query.account as string | undefined;
    if (!account) {
      res.status(400).json({ error: "Missing account query param" });
      return;
    }

    const wRows = await db.select({
      withdrawal: withdrawalsTable,
      user: usersTable,
    })
    .from(withdrawalsTable)
    .leftJoin(usersTable, eq(withdrawalsTable.userId, usersTable.id))
    .where(eq(withdrawalsTable.payoutAccount, account))
    .orderBy(desc(withdrawalsTable.createdAt));

    if (wRows.length === 0) {
      res.status(404).json({ error: "Account not found" });
      return;
    }

    const userIds = Array.from(new Set(wRows.map(r => r.withdrawal.userId)));

    const cRows = userIds.length === 0 ? [] : await db.select({
      conversion: conversionsTable,
      offerwallName: offerwallsTable.name,
    })
    .from(conversionsTable)
    .leftJoin(offerwallsTable, eq(conversionsTable.offerwallId, offerwallsTable.id))
    .where(inArray(conversionsTable.userId, userIds))
    .orderBy(desc(conversionsTable.createdAt));

    const conversionsByUser = new Map<number, any[]>();
    for (const c of cRows) {
      const arr = conversionsByUser.get(c.conversion.userId) || [];
      arr.push({
        id: c.conversion.id,
        offerwallName: c.offerwallName || "",
        offerId: c.conversion.offerId,
        coinsAwarded: Number(c.conversion.coinsAwarded),
        usdValue: Number(c.conversion.usdValue),
        status: c.conversion.status,
        startedAt: c.conversion.createdAt,
        endedAt: c.conversion.updatedAt,
      });
      conversionsByUser.set(c.conversion.userId, arr);
    }

    const usersMap = new Map<number, any>();
    for (const r of wRows) {
      if (!r.user) continue;
      let u = usersMap.get(r.user.id);
      if (!u) {
        u = {
          userId: r.user.id,
          username: r.user.username,
          email: r.user.email,
          status: r.user.status,
          createdAt: r.user.createdAt,
          totalCoins: 0,
          totalUsd: 0,
          withdrawals: [] as any[],
          conversions: conversionsByUser.get(r.user.id) || [],
        };
        usersMap.set(r.user.id, u);
      }
      u.totalCoins += Number(r.withdrawal.coinAmount);
      u.totalUsd += Number(r.withdrawal.amount);
      u.withdrawals.push({
        id: r.withdrawal.id,
        amount: Number(r.withdrawal.amount),
        coinAmount: Number(r.withdrawal.coinAmount),
        payoutMethod: r.withdrawal.payoutMethod,
        status: r.withdrawal.status,
        createdAt: r.withdrawal.createdAt,
        updatedAt: r.withdrawal.updatedAt,
        adminNote: r.withdrawal.adminNote,
        userNote: r.withdrawal.userNote,
      });
    }

    const users = Array.from(usersMap.values());
    const totalCoins = users.reduce((s, u) => s + u.totalCoins, 0);
    const totalUsd = users.reduce((s, u) => s + u.totalUsd, 0);
    const withdrawalCount = wRows.length;

    res.json({
      payoutAccount: account,
      payoutMethod: wRows[0].withdrawal.payoutMethod,
      accountCount: users.length,
      withdrawalCount,
      totalCoins,
      totalUsd,
      users,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /withdrawals/admin/:id/risk — full fraud-risk diagnostic for one withdrawal
router.get("/admin/:id/risk", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const report = await computeWithdrawalRisk(id);
    if (!report) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(report);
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
