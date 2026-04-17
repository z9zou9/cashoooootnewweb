import { Router } from "express";
import { db, promoCodesTable, promoCodeUsagesTable, usersTable, transactionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

// POST /promo-codes/redeem
router.post("/redeem", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { code } = req.body;

    if (!code) {
      res.status(400).json({ error: "Missing code" });
      return;
    }

    const codes = await db.select().from(promoCodesTable)
      .where(eq(promoCodesTable.code, code.toUpperCase())).limit(1);

    if (!codes.length) {
      res.status(404).json({ error: "Invalid promo code" });
      return;
    }

    const promo = codes[0];

    if (!promo.active) {
      res.status(400).json({ error: "Promo code is no longer active" });
      return;
    }

    if (promo.expiresAt && promo.expiresAt < new Date()) {
      res.status(400).json({ error: "Promo code has expired" });
      return;
    }

    if (promo.usedCount >= promo.maxUses) {
      res.status(400).json({ error: "Promo code has reached its usage limit" });
      return;
    }

    // Check if user already used this code
    const usage = await db.select().from(promoCodeUsagesTable)
      .where(and(
        eq(promoCodeUsagesTable.promoCodeId, promo.id),
        eq(promoCodeUsagesTable.userId, user.id)
      )).limit(1);

    if (usage.length) {
      res.status(400).json({ error: "You have already used this promo code" });
      return;
    }

    const coinsEarned = Number(promo.rewardCoins);

    // Add coins to user
    await db.update(usersTable).set({
      coinBalance: String(Number(user.coinBalance) + coinsEarned),
      totalEarned: String(Number(user.totalEarned) + coinsEarned),
      updatedAt: new Date(),
    }).where(eq(usersTable.id, user.id));

    // Record usage
    await db.insert(promoCodeUsagesTable).values({
      promoCodeId: promo.id,
      userId: user.id,
    });

    // Update promo code usage count
    await db.update(promoCodesTable).set({
      usedCount: promo.usedCount + 1,
    }).where(eq(promoCodesTable.id, promo.id));

    // Record transaction
    await db.insert(transactionsTable).values({
      userId: user.id,
      type: "bonus",
      amount: String(coinsEarned * 0.001),
      coinAmount: String(coinsEarned),
      description: `Promo code: ${code.toUpperCase()}`,
      status: "completed",
      source: "promo",
    });

    res.json({
      success: true,
      coinsEarned,
      message: `Success! You earned ${coinsEarned} coins from promo code ${code.toUpperCase()}.`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
