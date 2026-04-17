import { pgTable, serial, text, boolean, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const integrationTypeEnum = pgEnum("integration_type", ["iframe", "api", "postback", "manual"]);

export const offerwallsTable = pgTable("offerwalls", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logo: text("logo"),
  description: text("description"),
  integrationType: integrationTypeEnum("integration_type").notNull().default("iframe"),
  iframeUrl: text("iframe_url"),
  apiKey: text("api_key"),
  secretKey: text("secret_key"),
  wallId: text("wall_id"),
  postbackUrl: text("postback_url"),
  status: boolean("status").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  category: text("category"),
  displayPriority: integer("display_priority").notNull().default(0),
  geoTargeting: text("geo_targeting").notNull().default("[]"),
  deviceTargeting: text("device_targeting").notNull().default("[]"),
  adminNotes: text("admin_notes"),
  totalConversions: integer("total_conversions").notNull().default(0),
  totalRevenue: numeric("total_revenue", { precision: 18, scale: 6 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertOfferwallSchema = createInsertSchema(offerwallsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOfferwall = z.infer<typeof insertOfferwallSchema>;
export type Offerwall = typeof offerwallsTable.$inferSelect;
