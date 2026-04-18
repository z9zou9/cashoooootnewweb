import { Router } from "express";
import { db, usersTable, transactionsTable, withdrawalsTable, conversionsTable, offerwallsTable, notificationsTable, promoCodesTable, promoCodeUsagesTable } from "@workspace/db";
import { eq, desc, count, gte, sql } from "drizzle-orm";
import { requireAdmin, requireAuth } from "../lib/auth.js";
import { notifyConversionApproved, notifyUser, notifyAll } from "../lib/notify.js";

const router = Router();

// GET /admin/stats
router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const allUsers = await db.select().from(usersTable);
    const allWithdrawals = await db.select().from(withdrawalsTable);
    const allConversions = await db.select().from(conversionsTable);
    const allOfferwalls = await db.select().from(offerwallsTable);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const totalUsers = allUsers.length;
    const activeUsers = allUsers.filter(u => u.status === "active").length;
    const newUsersToday = allUsers.filter(u => new Date(u.createdAt) >= today).length;
    
    const allTx = await db.select().from(transactionsTable);
    const totalRevenue = allTx
      .filter(t => t.type === "earn" && t.status === "completed")
      .reduce((s, t) => s + Number(t.amount), 0);
    const revenueToday = allTx
      .filter(t => t.type === "earn" && t.status === "completed" && new Date(t.createdAt) >= today)
      .reduce((s, t) => s + Number(t.amount), 0);

    const pendingWithdrawals = allWithdrawals.filter(w => w.status === "pending").length;
    const pendingWithdrawalsAmount = allWithdrawals
      .filter(w => w.status === "pending")
      .reduce((s, w) => s + Number(w.amount), 0);
    const approvedWithdrawalsTotal = allWithdrawals
      .filter(w => w.status === "approved")
      .reduce((s, w) => s + Number(w.amount), 0);

    const totalConversions = allConversions.length;
    const approvedConversions = allConversions.filter(c => c.status === "approved").length;
    const conversionRate = totalConversions > 0 ? (approvedConversions / totalConversions) * 100 : 0;
    const activeOfferwalls = allOfferwalls.filter(o => o.status).length;

    res.json({
      totalUsers,
      activeUsers,
      newUsersToday,
      totalRevenue,
      revenueToday,
      pendingWithdrawals,
      pendingWithdrawalsAmount,
      approvedWithdrawalsTotal,
      totalConversions,
      conversionRate: Math.round(conversionRate * 10) / 10,
      fraudAlerts: 0,
      activeOfferwalls,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/revenue-chart
router.get("/revenue-chart", requireAdmin, async (req, res) => {
  try {
    const period = req.query.period || "30d";
    const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
    const now = new Date();

    const points = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextDate = new Date(date.getTime() + 86400000);
      
      const allTx = await db.select().from(transactionsTable);
      const dayRevenue = allTx
        .filter(t => {
          const d = new Date(t.createdAt);
          return d >= date && d < nextDate && t.type === "earn" && t.status === "completed";
        })
        .reduce((s, t) => s + Number(t.amount), 0);

      points.push({
        date: date.toISOString().split("T")[0],
        value: Math.round(dayRevenue * 100) / 100,
      });
    }

    res.json(points);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/user-growth
router.get("/user-growth", requireAdmin, async (req, res) => {
  try {
    const period = req.query.period || "30d";
    const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
    const now = new Date();

    const allUsers = await db.select().from(usersTable);
    const points = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextDate = new Date(date.getTime() + 86400000);

      const newUsers = allUsers.filter(u => {
        const d = new Date(u.createdAt);
        return d >= date && d < nextDate;
      }).length;

      points.push({
        date: date.toISOString().split("T")[0],
        value: newUsers,
      });
    }

    res.json(points);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/conversions
router.get("/conversions", requireAdmin, async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = 20;
    const status = req.query.status as string | undefined;

    const all = await db.select({
      conversion: conversionsTable,
      username: usersTable.username,
      offerwallName: offerwallsTable.name,
    })
    .from(conversionsTable)
    .leftJoin(usersTable, eq(conversionsTable.userId, usersTable.id))
    .leftJoin(offerwallsTable, eq(conversionsTable.offerwallId, offerwallsTable.id))
    .orderBy(desc(conversionsTable.createdAt));

    const filtered = status ? all.filter(r => r.conversion.status === status) : all;
    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    res.json({
      conversions: paginated.map(r => ({
        ...r.conversion,
        username: r.username || "",
        offerwallName: r.offerwallName || "",
        coinsAwarded: Number(r.conversion.coinsAwarded),
        usdValue: Number(r.conversion.usdValue),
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

// POST /admin/notifications
// Fail-closed targeting: caller MUST set exactly one of:
//   - targetAll: true                 → personal copy to every user
//   - targetUserIds: [int, ...]        → personal copy to listed users
//   - targetGlobal: true              → single row visible to everyone
router.post("/notifications", requireAdmin, async (req, res) => {
  try {
    const { title, message, type, targetAll, targetUserIds, targetGlobal } =
      req.body ?? {};

    const t = typeof title === "string" ? title.trim() : "";
    const m = typeof message === "string" ? message.trim() : "";
    if (!t || !m) {
      res.status(400).json({ error: "Title and message are required" });
      return;
    }
    if (t.length > 200 || m.length > 2000) {
      res.status(400).json({ error: "Title or message too long" });
      return;
    }
    const allowedTypes = new Set(["info", "success", "warning", "announcement"]);
    const normalizedType = (typeof type === "string" && allowedTypes.has(type)
      ? type
      : "info") as "info" | "success" | "warning" | "announcement";

    const wantAll = targetAll === true;
    const wantGlobal = targetGlobal === true;
    const hasUserIdsField = targetUserIds !== undefined;
    const wantUsers = hasUserIdsField;

    const targetingFlags = [wantAll, wantGlobal, wantUsers].filter(Boolean).length;
    if (targetingFlags === 0) {
      res.status(400).json({
        error:
          "Specify exactly one of targetAll, targetGlobal, or targetUserIds",
      });
      return;
    }
    if (targetingFlags > 1) {
      res.status(400).json({
        error:
          "Only one of targetAll, targetGlobal, or targetUserIds may be set",
      });
      return;
    }

    let recipientCount = 0;

    if (wantAll) {
      const users = await db.select({ id: usersTable.id }).from(usersTable);
      if (users.length > 0) {
        await db.insert(notificationsTable).values(
          users.map((u) => ({
            userId: u.id,
            title: t,
            message: m,
            type: normalizedType,
          })),
        );
      }
      recipientCount = users.length;
    } else if (wantUsers) {
      if (!Array.isArray(targetUserIds) || targetUserIds.length === 0) {
        res.status(400).json({ error: "targetUserIds must be a non-empty array" });
        return;
      }
      const ids: number[] = [];
      for (const v of targetUserIds) {
        if (typeof v !== "number" || !Number.isInteger(v) || v <= 0) {
          res
            .status(400)
            .json({ error: "targetUserIds must contain positive integers only" });
          return;
        }
        ids.push(v);
      }
      await db.insert(notificationsTable).values(
        ids.map((userId) => ({
          userId,
          title: t,
          message: m,
          type: normalizedType,
        })),
      );
      recipientCount = ids.length;
    } else {
      // Explicit global broadcast (single row, userId=null)
      await notifyAll(t, m, normalizedType);
      recipientCount = -1;
    }

    res
      .status(201)
      .json({ success: true, message: "Notification sent", recipientCount });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /admin/conversions — admin records a conversion for a user
// Credits the user's wallet, logs an "earn" transaction, and fires an
// auto-notification to the user.
router.post("/conversions", requireAdmin, async (req, res) => {
  try {
    const { userId, offerwallId, coinsAwarded, usdValue, offerId } = req.body ?? {};

    const uid = Number(userId);
    const owid = Number(offerwallId);
    const coins = Number(coinsAwarded);
    const usd = Number(usdValue);

    if (!Number.isInteger(uid) || uid <= 0) {
      res.status(400).json({ error: "Invalid userId" });
      return;
    }
    if (!Number.isInteger(owid) || owid <= 0) {
      res.status(400).json({ error: "Invalid offerwallId" });
      return;
    }
    if (!Number.isFinite(coins) || coins <= 0) {
      res.status(400).json({ error: "coinsAwarded must be a positive number" });
      return;
    }
    if (!Number.isFinite(usd) || usd < 0) {
      res.status(400).json({ error: "usdValue must be a non-negative number" });
      return;
    }

    const [user] = await db
      .select({ id: usersTable.id, username: usersTable.username })
      .from(usersTable)
      .where(eq(usersTable.id, uid))
      .limit(1);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const [offerwall] = await db
      .select({ id: offerwallsTable.id, name: offerwallsTable.name })
      .from(offerwallsTable)
      .where(eq(offerwallsTable.id, owid))
      .limit(1);
    if (!offerwall) {
      res.status(404).json({ error: "Offerwall not found" });
      return;
    }

    const coinsStr = coins.toFixed(4);
    const usdStr = usd.toFixed(6);
    const offerIdStr =
      typeof offerId === "string" && offerId.length > 0 ? offerId.slice(0, 200) : null;

    // Wrap the financial writes (conversion + wallet credit + transaction) in
    // a single DB transaction so a partial failure cannot leave money credited
    // without a matching conversion row, or vice-versa.
    const conv = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(conversionsTable)
        .values({
          userId: uid,
          offerwallId: owid,
          offerId: offerIdStr,
          coinsAwarded: coinsStr,
          usdValue: usdStr,
          status: "approved",
        })
        .returning();

      await tx
        .update(usersTable)
        .set({
          coinBalance: sql`${usersTable.coinBalance} + ${coinsStr}`,
          usdBalance: sql`${usersTable.usdBalance} + ${usdStr}`,
          updatedAt: new Date(),
        })
        .where(eq(usersTable.id, uid));

      await tx.insert(transactionsTable).values({
        userId: uid,
        type: "earn",
        amount: usdStr,
        coinAmount: coinsStr,
        description: `Offer completed: ${offerwall.name}`,
        status: "completed",
        source: offerwall.name,
        offerwallId: owid,
      });

      return inserted;
    });

    // Notification is best-effort: a failed insert here must NOT roll back the
    // financial credit (which would risk double-crediting on retry).
    try {
      await notifyConversionApproved(uid, offerwall.name, coins);
    } catch (notifyErr) {
      req.log.error(
        { err: notifyErr, conversionId: conv?.id, userId: uid },
        "Failed to send conversion notification (financial writes already committed)",
      );
    }

    res.status(201).json({ success: true, conversion: conv });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/users/search?q=&limit=
// Lightweight user search for the notifications composer.
router.get("/users/search", requireAdmin, async (req, res) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const limitRaw = Number(req.query.limit ?? 20);
    const limit = Number.isFinite(limitRaw)
      ? Math.min(50, Math.max(1, Math.floor(limitRaw)))
      : 20;

    const rows = await db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
      })
      .from(usersTable)
      .where(
        q.length > 0
          ? sql`(${usersTable.username} ILIKE ${"%" + q + "%"} OR ${usersTable.email} ILIKE ${"%" + q + "%"})`
          : sql`true`,
      )
      .orderBy(desc(usersTable.createdAt))
      .limit(limit);

    res.json({ users: rows });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Suppress unused-import lint while keeping import grouped logically
void notifyUser;

// GET /admin/promo-codes
router.get("/promo-codes", requireAdmin, async (req, res) => {
  try {
    const rows = await db.select().from(promoCodesTable)
      .orderBy(desc(promoCodesTable.createdAt));
    res.json(rows.map(p => ({
      ...p,
      rewardCoins: Number(p.rewardCoins),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /admin/promo-codes
router.post("/promo-codes", requireAdmin, async (req, res) => {
  try {
    const { code, rewardCoins, rewardType, maxUses, expiresAt } = req.body;

    if (!code || !rewardCoins || !maxUses) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const rows = await db.insert(promoCodesTable).values({
      code: code.toUpperCase(),
      rewardCoins: String(rewardCoins),
      rewardType: rewardType || "coins",
      maxUses,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    }).returning();

    res.status(201).json({ ...rows[0], rewardCoins: Number(rows[0].rewardCoins) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
