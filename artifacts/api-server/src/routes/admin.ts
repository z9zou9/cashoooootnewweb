import { Router } from "express";
import { db, usersTable, transactionsTable, withdrawalsTable, conversionsTable, offerwallsTable, notificationsTable, promoCodesTable, promoCodeUsagesTable } from "@workspace/db";
import { eq, desc, count, gte } from "drizzle-orm";
import { requireAdmin, requireAuth } from "../lib/auth.js";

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
router.post("/notifications", requireAdmin, async (req, res) => {
  try {
    const { title, message, type, targetAll, targetUserIds } = req.body;

    if (!title || !message) {
      res.status(400).json({ error: "Missing title or message" });
      return;
    }

    if (targetAll) {
      const users = await db.select({ id: usersTable.id }).from(usersTable);
      for (const u of users) {
        await db.insert(notificationsTable).values({
          userId: u.id,
          title,
          message,
          type: type || "info",
        });
      }
    } else if (targetUserIds?.length) {
      for (const userId of targetUserIds) {
        await db.insert(notificationsTable).values({
          userId,
          title,
          message,
          type: type || "info",
        });
      }
    } else {
      // Global notification
      await db.insert(notificationsTable).values({
        userId: null,
        title,
        message,
        type: type || "info",
      });
    }

    res.status(201).json({ success: true, message: "Notification sent" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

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
