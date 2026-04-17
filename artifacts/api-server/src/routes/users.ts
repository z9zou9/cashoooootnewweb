import { Router } from "express";
import { db, usersTable, transactionsTable, withdrawalsTable, referralsTable } from "@workspace/db";
import { eq, like, desc, sql } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth.js";

const router = Router();

function safeUser(user: any) {
  const { passwordHash: _, ...safe } = user;
  return {
    ...safe,
    coinBalance: Number(safe.coinBalance),
    usdBalance: Number(safe.usdBalance),
    totalEarned: Number(safe.totalEarned),
    totalWithdrawn: Number(safe.totalWithdrawn),
    pendingEarnings: Number(safe.pendingEarnings),
  };
}

// GET /users (admin)
router.get("/", requireAdmin, async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search as string | undefined;
    const status = req.query.status as string | undefined;

    let query = db.select().from(usersTable);

    // Build query with filters - simplified approach
    const allUsers = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
    
    let filtered = allUsers;
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(u => u.username.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }
    if (status) {
      filtered = filtered.filter(u => u.status === status);
    }

    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + limit);

    res.json({
      users: paginated.map(safeUser),
      total,
      page,
      limit,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /users/profile (must be before /:id)
router.patch("/profile", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { username, country, language, avatar, hideFromLiveFeed } = req.body;

    const updates: any = {};
    if (username) updates.username = username;
    if (country) updates.country = country;
    if (language) updates.language = language;
    if (avatar) updates.avatar = avatar;
    if (typeof hideFromLiveFeed === "boolean") updates.hideFromLiveFeed = hideFromLiveFeed;
    updates.updatedAt = new Date();

    if (username) {
      const existing = await db.select().from(usersTable)
        .where(eq(usersTable.username, username)).limit(1);
      if (existing.length && existing[0].id !== user.id) {
        res.status(400).json({ error: "Username taken" });
        return;
      }
    }

    const updated = await db.update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, user.id))
      .returning();

    res.json(safeUser(updated[0]));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /users/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const requestingUser = (req as any).user;
    const id = Number(req.params.id);
    
    if (requestingUser.role !== "admin" && requestingUser.id !== id) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!users.length) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const user = users[0];
    const txRows = await db.select().from(transactionsTable)
      .where(eq(transactionsTable.userId, id));
    const wdRows = await db.select().from(withdrawalsTable)
      .where(eq(withdrawalsTable.userId, id));
    const refRows = await db.select().from(referralsTable)
      .where(eq(referralsTable.referrerId, id));

    const totalEarned = txRows
      .filter(t => t.type === "earn" || t.type === "bonus" || t.type === "referral")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalWithdrawn = wdRows
      .filter(w => w.status === "approved")
      .reduce((sum, w) => sum + Number(w.amount), 0);
    const referralEarnings = refRows.reduce((sum, r) => sum + Number(r.earnings), 0);

    res.json({
      ...safeUser(user),
      totalEarned,
      totalWithdrawn,
      referralCount: refRows.length,
      referralEarnings,
      streak: user.streak,
      lastLoginAt: user.lastLoginAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /users/:id (admin)
router.patch("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, role, coinBalance, adminNote } = req.body;

    const updates: any = { updatedAt: new Date() };
    if (status) updates.status = status;
    if (role) updates.role = role;
    if (coinBalance !== undefined) updates.coinBalance = coinBalance;
    if (adminNote !== undefined) updates.adminNote = adminNote;

    const updated = await db.update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, id))
      .returning();

    if (!updated.length) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json(safeUser(updated[0]));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
