# Forma Architecture — Security & Production Readiness
Date: 2026-12-27

## Environment
Server-only secrets: DATABASE_URL, DIRECT_URL, AUTH_SECRET,
CLOUDINARY_API_SECRET, RESEND_API_KEY, UPSTASH_REDIS_REST_TOKEN.
Only NEXT_PUBLIC_SITE_URL is public. `.env*` git-ignored except
`.env.example` (placeholders). Env validated with Zod (`src/lib/env.ts`).

## Authentication / authorization
Auth.js credentials + Argon2id, 8h JWT, server-side isActive/role recheck,
SUPER_ADMIN/ADMIN/EDITOR permission matrix enforced in every admin route,
last-SUPER_ADMIN protection, login rate limit 5/15min, activity logs.
Demo login bypass removed. Verified: unauthenticated admin APIs → 401.

## Request protection
Security headers incl. CSP, HSTS, frame denial, nosniff, referrer and
permissions policies. Cross-origin mutation requests rejected (403,
verified). Zod validation with length/numeric/enum limits on all inputs.
Server recalculates quotation totals; client totals never trusted.
Rate limits on login/contact/quote (Upstash-ready, in-memory fallback).

## Portfolio mode (APP_MODE=portfolio, default)
Noindex + robots disallow-all, concept disclosure, illustrative pricing
labelled, customer email delivery disabled (outbox queues only), uploads
disabled until Cloudinary configured, real admin stays private (no public
demo credentials), rate limits prevent uncontrolled DB growth.
APP_MODE=business is explicit opt-in requiring real integrations.

## Database safety
Non-destructive migrations only (`prisma migrate deploy`); never reset or
seed fake customers in production. Decimal money, pricing snapshots,
idempotency keys, concurrency-safe reference counters, soft deletes.
Backups: Neon point-in-time restore (branch before risky migrations).

## Monitoring
`GET /api/health` → safe status only (verified ok/portfolio).
Global error boundary + custom 404. Safe API error envelope.

## Remaining / blockers
- Cloudinary API key/secret, Resend key, Upstash: optional in portfolio
  mode, required for business mode.
- Rotate ADMIN_INITIAL_PASSWORD after first production login; remove from env.
