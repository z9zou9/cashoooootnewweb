import { Router } from "express";
import { db, referralsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

// GET /referrals
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const domain = process.env.REPLIT_DOMAINS?.split(",")[0] || "localhost:80";
    const referralLink = `https://${domain}/register?ref=${user.referralCode}`;

    const refRows = await db.select({
      referral: referralsTable,
      referred: usersTable,
    })
    .from(referralsTable)
    .leftJoin(usersTable, eq(referralsTable.referredId, usersTable.id))
    .where(eq(referralsTable.referrerId, user.id));

    const totalEarnings = refRows.reduce((s, r) => s + Number(r.referral.earnings), 0);

    res.json({
      referralCode: user.referralCode,
      referralLink,
      totalReferrals: refRows.length,
      totalEarnings,
      commissionRate: 0.05, // 5%
      referrals: refRows.map(r => ({
        id: r.referred?.id || 0,
        username: r.referred?.username || "Unknown",
        joinedAt: r.referral.createdAt,
        earnings: Number(r.referral.earnings),
        status: r.referred?.status || "active",
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
