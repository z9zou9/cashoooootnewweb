import { pgTable, serial, integer, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionTypeEnum = pgEnum("transaction_type", ["earn", "withdrawal", "bonus", "referral", "adjustment"]);
export const transactionStatusEnum = pgEnum("transaction_status", ["pending", "completed", "rejected"]);

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: transactionTypeEnum("type").notNull(),
  amount: numeric("amount", { precision: 18, scale: 6 }).notNull(),
  coinAmount: numeric("coin_amount", { precision: 18, scale: 4 }).notNull(),
  description: text("description").notNull(),
  status: transactionStatusEnum("status").notNull().default("completed"),
  source: text("source"),
  offerwallId: integer("offerwall_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
