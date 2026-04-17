import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router = Router();

// GET /leaderboard
router.get("/", async (req, res) => {
  try {
    const period = req.query.period || "weekly";

    // For demo, return top users by total earnings
    const users = await db.select().from(usersTable)
      .where(eq(usersTable.status, "active"))
      .orderBy(desc(usersTable.totalEarned))
      .limit(20);

    const entries = users.map((u, i) => ({
      rank: i + 1,
      userId: u.id,
      username: u.username,
      avatar: u.avatar,
      country: u.country,
      totalEarned: Number(u.totalEarned),
      coinBalance: Number(u.coinBalance),
      level: u.level,
    }));

    res.json(entries);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
