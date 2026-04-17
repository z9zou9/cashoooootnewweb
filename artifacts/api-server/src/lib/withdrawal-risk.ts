import { db, usersTable, withdrawalsTable, conversionsTable } from "@workspace/db";
import { and, eq, ne, desc, or, inArray } from "drizzle-orm";

export type RiskFlag = {
  code: string;
  label: string;
  severity: "low" | "medium" | "high";
  detail?: string;
};

export type RiskReport = {
  score: "low" | "medium" | "high";
  points: number;
  flags: RiskFlag[];
  ip: string | null;
  userAgent: string | null;
  registrationIp: string | null;
  lastLoginIp: string | null;
  accountAgeHours: number;
  matchingAccounts: Array<{
    userId: number;
    username: string;
    email: string;
    matchedOn: string[];
  }>;
  payoutAccountChanged: boolean;
  previousPayoutAccount: string | null;
  earningsLast24h: number;
  earningsLast7d: number;
};

const SEVERITY_POINTS: Record<RiskFlag["severity"], number> = {
  low: 1,
  medium: 2,
  high: 3,
};

function scoreFromPoints(points: number): RiskReport["score"] {
  if (points >= 5) return "high";
  if (points >= 2) return "medium";
  return "low";
}

export async function computeWithdrawalRisk(withdrawalId: number): Promise<RiskReport | null> {
  const wRows = await db
    .select()
    .from(withdrawalsTable)
    .where(eq(withdrawalsTable.id, withdrawalId))
    .limit(1);
  if (!wRows.length) return null;
  const w = wRows[0];

  const uRows = await db.select().from(usersTable).where(eq(usersTable.id, w.userId)).limit(1);
  if (!uRows.length) return null;
  const user = uRows[0];

  const flags: RiskFlag[] = [];

  // Collect distinct IPs to check for collisions
  const ips = Array.from(
    new Set(
      [w.requestIp, user.lastLoginIp, user.registrationIp].filter(
        (v): v is string => typeof v === "string" && v.length > 0,
      ),
    ),
  );

  // Find other users with overlapping IPs
  const matchingMap = new Map<
    number,
    { userId: number; username: string; email: string; matchedOn: Set<string> }
  >();

  if (ips.length > 0) {
    const otherUsers = await db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        registrationIp: usersTable.registrationIp,
        lastLoginIp: usersTable.lastLoginIp,
      })
      .from(usersTable)
      .where(
        and(
          ne(usersTable.id, user.id),
          or(
            inArray(usersTable.registrationIp, ips),
            inArray(usersTable.lastLoginIp, ips),
          ),
        ),
      );

    for (const o of otherUsers) {
      const matched = new Set<string>();
      if (o.registrationIp && ips.includes(o.registrationIp)) matched.add("registration_ip");
      if (o.lastLoginIp && ips.includes(o.lastLoginIp)) matched.add("login_ip");
      matchingMap.set(o.id, {
        userId: o.id,
        username: o.username,
        email: o.email,
        matchedOn: matched,
      });
    }

    // Other users who submitted withdrawals from any of these IPs
    const otherWds = await db
      .select({
        userId: withdrawalsTable.userId,
        username: usersTable.username,
        email: usersTable.email,
        requestIp: withdrawalsTable.requestIp,
      })
      .from(withdrawalsTable)
      .leftJoin(usersTable, eq(withdrawalsTable.userId, usersTable.id))
      .where(
        and(
          ne(withdrawalsTable.userId, user.id),
          inArray(withdrawalsTable.requestIp, ips),
        ),
      );

    for (const o of otherWds) {
      if (!o.username || !o.email) continue;
      const existing = matchingMap.get(o.userId);
      if (existing) {
        existing.matchedOn.add("withdrawal_ip");
      } else {
        matchingMap.set(o.userId, {
          userId: o.userId,
          username: o.username,
          email: o.email,
          matchedOn: new Set(["withdrawal_ip"]),
        });
      }
    }
  }

  const matchingAccounts = Array.from(matchingMap.values()).map((m) => ({
    userId: m.userId,
    username: m.username,
    email: m.email,
    matchedOn: Array.from(m.matchedOn),
  }));

  if (matchingAccounts.length > 0) {
    const withdrawalIpMatches = matchingAccounts.filter((m) =>
      m.matchedOn.includes("withdrawal_ip"),
    ).length;
    if (withdrawalIpMatches > 0) {
      flags.push({
        code: "shared_withdrawal_ip",
        label: `${withdrawalIpMatches} other account${withdrawalIpMatches === 1 ? "" : "s"} withdrew from this IP`,
        severity: "high",
      });
    }
    const loginOnly = matchingAccounts.length - withdrawalIpMatches;
    if (loginOnly > 0) {
      flags.push({
        code: "shared_login_ip",
        label: `${loginOnly} other account${loginOnly === 1 ? "" : "s"} share this IP`,
        severity: "medium",
      });
    }
  }

  // Payout account changed vs the immediately previous withdrawal
  const priorWds = await db
    .select({
      payoutAccount: withdrawalsTable.payoutAccount,
      createdAt: withdrawalsTable.createdAt,
    })
    .from(withdrawalsTable)
    .where(and(eq(withdrawalsTable.userId, user.id), ne(withdrawalsTable.id, w.id)))
    .orderBy(desc(withdrawalsTable.createdAt))
    .limit(1);

  const immediatePrevious = priorWds[0]?.payoutAccount ?? null;
  const payoutAccountChanged =
    immediatePrevious !== null && immediatePrevious !== w.payoutAccount;
  const previousPayoutAccount = payoutAccountChanged ? immediatePrevious : null;

  if (payoutAccountChanged) {
    flags.push({
      code: "payout_changed",
      label: "Payout address changed from previous withdrawals",
      severity: "high",
      detail: previousPayoutAccount ?? undefined,
    });
  }

  // Account age
  const accountAgeMs = Date.now() - new Date(user.createdAt).getTime();
  const accountAgeHours = accountAgeMs / (1000 * 60 * 60);
  if (accountAgeHours < 48) {
    flags.push({
      code: "new_account",
      label: `Account is only ${Math.max(1, Math.round(accountAgeHours))}h old`,
      severity: "medium",
    });
  }

  // Earnings velocity from approved conversions
  const cRows = await db
    .select({
      coinsAwarded: conversionsTable.coinsAwarded,
      usdValue: conversionsTable.usdValue,
      createdAt: conversionsTable.createdAt,
    })
    .from(conversionsTable)
    .where(and(eq(conversionsTable.userId, user.id), eq(conversionsTable.status, "approved")));

  const now = Date.now();
  let earnings24h = 0;
  let earnings7d = 0;
  for (const c of cRows) {
    const ms = new Date(c.createdAt).getTime();
    const usd = Number(c.usdValue);
    if (now - ms <= 24 * 60 * 60 * 1000) earnings24h += usd;
    if (now - ms <= 7 * 24 * 60 * 60 * 1000) earnings7d += usd;
  }

  const usdAmount = Number(w.amount);
  if (earnings24h > 0 && usdAmount >= 10 && earnings24h >= usdAmount * 0.8 && accountAgeHours < 72) {
    flags.push({
      code: "fast_earnings",
      label: `Earned $${earnings24h.toFixed(2)} in 24h on a young account`,
      severity: "medium",
    });
  }

  // Multiple pending withdrawals from this user
  const pendingRows = await db
    .select({ id: withdrawalsTable.id })
    .from(withdrawalsTable)
    .where(and(eq(withdrawalsTable.userId, user.id), eq(withdrawalsTable.status, "pending")));
  if (pendingRows.length > 2) {
    flags.push({
      code: "multiple_pending",
      label: `${pendingRows.length} pending withdrawals from this user`,
      severity: "low",
    });
  }

  // Missing IP at request time
  if (!w.requestIp) {
    flags.push({
      code: "missing_ip",
      label: "Request IP was not captured",
      severity: "low",
    });
  }

  const points = flags.reduce((sum, f) => sum + SEVERITY_POINTS[f.severity], 0);

  return {
    score: scoreFromPoints(points),
    points,
    flags,
    ip: w.requestIp,
    userAgent: w.requestUserAgent,
    registrationIp: user.registrationIp,
    lastLoginIp: user.lastLoginIp,
    accountAgeHours,
    matchingAccounts,
    payoutAccountChanged,
    previousPayoutAccount,
    earningsLast24h: earnings24h,
    earningsLast7d: earnings7d,
  };
}
