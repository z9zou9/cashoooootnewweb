import { Router } from "express";
import { db, conversionsTable, usersTable, offerwallsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

// GET /conversions/live — recent approved conversions across all users for the
// public live feed. Respects each user's `hideFromLiveFeed` privacy flag by
// anonymising their username while still showing the offer name and network.
router.get("/live", requireAuth, async (req, res) => {
  try {
    const raw = Number(req.query.limit);
    const limit = Number.isFinite(raw) ? Math.max(1, Math.min(raw, 50)) : 20;

    const rows = await db
      .select({
        id: conversionsTable.id,
        coinsAwarded: conversionsTable.coinsAwarded,
        usdValue: conversionsTable.usdValue,
        createdAt: conversionsTable.createdAt,
        username: usersTable.username,
        avatar: usersTable.avatar,
        country: usersTable.country,
        hideFromLiveFeed: usersTable.hideFromLiveFeed,
        offerwallName: offerwallsTable.name,
        offerwallLogo: offerwallsTable.logo,
        offerId: conversionsTable.offerId,
      })
      .from(conversionsTable)
      .leftJoin(usersTable, eq(conversionsTable.userId, usersTable.id))
      .leftJoin(offerwallsTable, eq(conversionsTable.offerwallId, offerwallsTable.id))
      .where(eq(conversionsTable.status, "approved"))
      .orderBy(desc(conversionsTable.createdAt))
      .limit(limit);

    const items = rows.map((r) => {
      const isPrivate = !!r.hideFromLiveFeed;
      return {
        id: r.id,
        username: isPrivate ? "Anonymous" : r.username || "Anonymous",
        avatar: isPrivate ? null : r.avatar,
        country: isPrivate ? null : r.country,
        isPrivate,
        offerwallName: r.offerwallName || "Unknown",
        offerwallLogo: r.offerwallLogo,
        offerId: r.offerId,
        coinsAwarded: Number(r.coinsAwarded),
        usdValue: Number(r.usdValue),
        createdAt: r.createdAt,
      };
    });

    res.json(items);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
