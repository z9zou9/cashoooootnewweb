import { Router } from "express";
import { db, offerwallsTable } from "@workspace/db";
import { eq, desc, asc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth.js";

const router = Router();

function formatOfferwall(o: any) {
  return {
    ...o,
    geoTargeting: JSON.parse(o.geoTargeting || "[]"),
    deviceTargeting: JSON.parse(o.deviceTargeting || "[]"),
    totalRevenue: Number(o.totalRevenue),
  };
}

// Strip credentials and admin-only fields for public consumers.
function formatOfferwallPublic(o: any) {
  const full = formatOfferwall(o);
  const { apiKey, secretKey, wallId, postbackUrl, adminNotes, ...safe } = full;
  return safe;
}

// GET /offerwalls (public active offerwalls)
router.get("/", requireAuth, async (req, res) => {
  try {
    const rows = await db.select().from(offerwallsTable)
      .where(eq(offerwallsTable.status, true))
      .orderBy(desc(offerwallsTable.featured), asc(offerwallsTable.displayPriority));
    res.json(rows.map(formatOfferwallPublic));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /offerwalls/admin (admin - all offerwalls)
router.get("/admin", requireAdmin, async (req, res) => {
  try {
    const rows = await db.select().from(offerwallsTable)
      .orderBy(asc(offerwallsTable.displayPriority));
    res.json(rows.map(formatOfferwall));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /offerwalls/admin (create)
router.post("/admin", requireAdmin, async (req, res) => {
  try {
    const {
      name, logo, description, integrationType, iframeUrl, apiKey, secretKey,
      wallId, postbackUrl, status, featured, category, displayPriority,
      geoTargeting, deviceTargeting, adminNotes
    } = req.body;

    const rows = await db.insert(offerwallsTable).values({
      name,
      logo,
      description,
      integrationType: integrationType || "iframe",
      iframeUrl,
      apiKey,
      secretKey,
      wallId,
      postbackUrl,
      status: status !== undefined ? status : true,
      featured: featured || false,
      category,
      displayPriority: displayPriority || 0,
      geoTargeting: JSON.stringify(geoTargeting || []),
      deviceTargeting: JSON.stringify(deviceTargeting || []),
      adminNotes,
    }).returning();

    res.status(201).json(formatOfferwall(rows[0]));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /offerwalls/:id
router.patch("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updates: any = { updatedAt: new Date() };
    const allowed = ["name","logo","description","integrationType","iframeUrl","apiKey","secretKey","wallId","postbackUrl","status","featured","displayPriority","adminNotes","category"];
    const nullable = new Set(["logo","description","iframeUrl","apiKey","secretKey","wallId","postbackUrl","adminNotes","category"]);
    for (const key of allowed) {
      if (req.body[key] === undefined) continue;
      const value = req.body[key];
      // Allow admins to clear nullable string fields by sending "" or null.
      if (nullable.has(key) && (value === "" || value === null)) {
        updates[key] = null;
      } else {
        updates[key] = value;
      }
    }
    if (req.body.geoTargeting) updates.geoTargeting = JSON.stringify(req.body.geoTargeting);
    if (req.body.deviceTargeting) updates.deviceTargeting = JSON.stringify(req.body.deviceTargeting);

    const rows = await db.update(offerwallsTable)
      .set(updates)
      .where(eq(offerwallsTable.id, id))
      .returning();

    if (!rows.length) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(formatOfferwall(rows[0]));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /offerwalls/:id
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(offerwallsTable).where(eq(offerwallsTable.id, id));
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
