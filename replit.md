# MasterCashu - Premium Reward Platform

## Overview

MasterCashu is a full-stack, production-style reward platform where users earn coins by completing offerwalls, surveys, tasks, referrals, and daily engagement. The platform features a premium dark UI with glassmorphism effects, smooth animations, and a comprehensive admin panel.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion
- **Backend**: Express 5 (Node.js)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Routing**: Wouter

## Artifacts

- **mastercashu** (web, `/`) — Main frontend React app
- **api-server** (api, `/api`) — Express backend

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Auth

- Session-based auth with token stored in localStorage (`mastercashu_token`)
- Token sent as `Authorization: Bearer <token>` header
- Admin credentials: `admin@mastercashu.com` / `admin123`
- Demo user: `cryptoking@test.com` / `pass123`

## Features Built

### Public Pages
- Landing page with hero, stats, how-it-works, leaderboard preview
- Login / Register
- Public Leaderboard

### User Dashboard
- Wallet summary (coins, USD, pending, totals)
- Recent activity feed
- Streak & gamification widgets
- Earn page (offerwalls browsing)
- Withdraw / Transactions / Referrals
- Profile / Notifications / Support

### Admin Panel
- Overview dashboard with KPI cards and charts
- User management (view, edit, ban/suspend)
- Offerwall provider management (full CRUD)
- Withdrawal reviews (approve/reject)
- Conversion logs
- Promo code management
- Notifications system

## Admin Withdrawals — Grouped Wallet Review
- `/admin/withdrawals` defaults to **Grouped** view: cards group withdrawals by `payoutAccount` (wallet). Multi-account wallets are highlighted yellow with a coral "N Accounts" badge — surfaces multi-accounting fraud at a glance.
- Click "Review accounts & offers" → opens dialog with all users sharing that wallet, each expandable to show their withdrawals + every offer/conversion they completed (Started/Ended timestamps + duration).
- Toggle to **Flat** view restores the legacy per-row table.
- Endpoints: `GET /withdrawals/admin/grouped`, `GET /withdrawals/admin/by-account?account=...` (both require admin). Conversion lookup uses `inArray(userIds)` — DB-side filter, not in-memory.
- Auth wiring: `setAuthTokenGetter` is registered at module load in `hooks/use-auth.tsx` so every API request automatically includes `Authorization: Bearer <localStorage.mastercashu_token>`.

## Database Schema

Tables: users, sessions, transactions, offerwalls, withdrawals, referrals, conversions, badges, user_badges, promo_codes, promo_code_usages, notifications

## Demo Data

- Admin: admin@mastercashu.com / admin123
- 8 demo users with varied balances and stats
- 8 offerwall providers
- Sample transactions, withdrawals, conversions, badges, promo codes
- Promo codes: WELCOME500, BONUS1000, EARNER250
