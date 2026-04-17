import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, or, isNull, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

// GET /notifications
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const rows = await db.select().from(notificationsTable)
      .where(or(eq(notificationsTable.userId, user.id), isNull(notificationsTable.userId)))
      .orderBy(desc(notificationsTable.createdAt))
      .limit(50);

    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
