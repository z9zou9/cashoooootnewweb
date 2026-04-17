import { pgTable, serial, text, integer, boolean, timestamp, numeric, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);
export const userStatusEnum = pgEnum("user_status", ["active", "banned", "suspended"]);

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  avatar: text("avatar"),
  country: text("country"),
  language: text("language").default("en"),
  role: userRoleEnum("role").notNull().default("user"),
  status: userStatusEnum("status").notNull().default("active"),
  referralCode: text("referral_code").notNull().unique(),
  referredById: integer("referred_by_id"),
  coinBalance: numeric("coin_balance", { precision: 18, scale: 4 }).notNull().default("0"),
  usdBalance: numeric("usd_balance", { precision: 18, scale: 6 }).notNull().default("0"),
  totalEarned: numeric("total_earned", { precision: 18, scale: 4 }).notNull().default("0"),
  totalWithdrawn: numeric("total_withdrawn", { precision: 18, scale: 6 }).notNull().default("0"),
  pendingEarnings: numeric("pending_earnings", { precision: 18, scale: 4 }).notNull().default("0"),
  level: integer("level").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastCheckinAt: timestamp("last_checkin_at"),
  adminNote: text("admin_note"),
  lastLoginAt: timestamp("last_login_at"),
  emailVerified: boolean("email_verified").notNull().default(false),
  hideFromLiveFeed: boolean("hide_from_live_feed").notNull().default(false),
  registrationIp: text("registration_ip"),
  lastLoginIp: text("last_login_ip"),
  lastLoginUserAgent: text("last_login_user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
