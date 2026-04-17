import { Router } from "express";
import { db, usersTable, badgesTable, userBadgesTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

const STREAK_REWARDS = [
  { day: 1, coins: 50 },
  { day: 2, coins: 75 },
  { day: 3, coins: 100 },
  { day: 4, coins: 125 },
  { day: 5, coins: 150 },
  { day: 6, coins: 200 },
  { day: 7, coins: 350 },
];

// GET /gamification/streak
router.get("/streak", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let canCheckinToday = true;
    if (user.lastCheckinAt) {
      const lastCheckin = new Date(user.lastCheckinAt);
      const lastCheckinDay = new Date(lastCheckin.getFullYear(), lastCheckin.getMonth(), lastCheckin.getDate());
      canCheckinToday = lastCheckinDay.getTime() < today.getTime();
    }

    const streakDay = (user.streak % 7) || 7;
    const rewards = STREAK_REWARDS.map((r, i) => ({
      day: r.day,
      coins: r.coins,
      claimed: i < streakDay - (canCheckinToday ? 1 : 0),
    }));

    res.json({
      currentStreak: user.streak,
      longestStreak: user.longestStreak,
      lastCheckinAt: user.lastCheckinAt,
      canCheckinToday,
      streakRewards: rewards,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /gamification/checkin
router.post("/checkin", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (user.lastCheckinAt) {
      const lastCheckin = new Date(user.lastCheckinAt);
      const lastCheckinDay = new Date(lastCheckin.getFullYear(), lastCheckin.getMonth(), lastCheckin.getDate());
      if (lastCheckinDay.getTime() >= today.getTime()) {
        res.status(400).json({ error: "Already checked in today" });
        return;
      }
    }

    // Check if streak continues (checked in yesterday)
    let newStreak = 1;
    if (user.lastCheckinAt) {
      const yesterday = new Date(today.getTime() - 86400000);
      const lastCheckin = new Date(user.lastCheckinAt);
      const lastDay = new Date(lastCheckin.getFullYear(), lastCheckin.getMonth(), lastCheckin.getDate());
      if (lastDay.getTime() === yesterday.getTime()) {
        newStreak = user.streak + 1;
      }
    }

    const streakDay = ((newStreak - 1) % 7);
    const coinsEarned = STREAK_REWARDS[streakDay]?.coins || 50;
    const newBalance = Number(user.coinBalance) + coinsEarned;
    const newLongest = Math.max(user.longestStreak, newStreak);

    // Add XP
    const xpGain = 10 + (streakDay * 5);
    const newXp = user.xp + xpGain;
    const newLevel = Math.floor(newXp / 500) + 1;

    await db.update(usersTable).set({
      coinBalance: String(newBalance),
      streak: newStreak,
      longestStreak: newLongest,
      lastCheckinAt: now,
      xp: newXp,
      level: newLevel,
      totalEarned: String(Number(user.totalEarned) + coinsEarned),
      updatedAt: now,
    }).where(eq(usersTable.id, user.id));

    await db.insert(transactionsTable).values({
      userId: user.id,
      type: "bonus",
      amount: String(coinsEarned * 0.001),
      coinAmount: String(coinsEarned),
      description: `Daily check-in bonus (Day ${newStreak})`,
      status: "completed",
      source: "streak",
    });

    res.json({
      success: true,
      coinsEarned,
      newStreak,
      message: `Day ${newStreak} streak! You earned ${coinsEarned} coins.`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /gamification/badges
router.get("/badges", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const allBadges = await db.select().from(badgesTable);
    const userBadges = await db.select().from(userBadgesTable)
      .where(eq(userBadgesTable.userId, user.id));

    const earnedBadgeIds = new Set(userBadges.map(ub => ub.badgeId));

    res.json(allBadges.map(b => ({
      id: b.id,
      name: b.name,
      description: b.description,
      icon: b.icon,
      earned: earnedBadgeIds.has(b.id),
      earnedAt: userBadges.find(ub => ub.badgeId === b.id)?.earnedAt || null,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
