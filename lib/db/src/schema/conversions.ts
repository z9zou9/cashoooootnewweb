import { pgTable, serial, integer, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const conversionStatusEnum = pgEnum("conversion_status", ["pending", "approved", "reversed", "chargeback"]);

export const conversionsTable = pgTable("conversions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  offerwallId: integer("offerwall_id").notNull(),
  offerId: text("offer_id"),
  coinsAwarded: numeric("coins_awarded", { precision: 18, scale: 4 }).notNull(),
  usdValue: numeric("usd_value", { precision: 18, scale: 6 }).notNull(),
  status: conversionStatusEnum("status").notNull().default("pending"),
  rawPayload: text("raw_payload"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertConversionSchema = createInsertSchema(conversionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertConversion = z.infer<typeof insertConversionSchema>;
export type Conversion = typeof conversionsTable.$inferSelect;
