# Forma Architecture — Deployment
- GitHub: https://github.com/zenvayr-org/forma-architecture
- Production: https://forma-architecture-sage.vercel.app
- Admin: https://forma-architecture-sage.vercel.app/admin/login
- Mode: APP_MODE=portfolio (noindex, customer email disabled)
- Database: Neon PostgreSQL (pooled DATABASE_URL on Vercel, DIRECT_URL for migrations)
- Env vars (names only): DATABASE_URL, DIRECT_URL, AUTH_SECRET, AUTH_URL,
  NEXT_PUBLIC_SITE_URL, APP_MODE, ADMIN_NOTIFICATION_EMAIL, EMAIL_FROM,
  CLOUDINARY_CLOUD_NAME (+ API key/secret when uploads enabled),
  RESEND_API_KEY (business mode), UPSTASH_REDIS_REST_URL/TOKEN (optional)
- Migrations: `npx prisma migrate deploy` (non-destructive, controlled)
- Admin bootstrap: `npx tsx scripts/bootstrap-admin.ts` with ADMIN_EMAIL +
  ADMIN_INITIAL_PASSWORD, then remove password and rotate after first login
- Rollback: promote previous deployment in Vercel dashboard; migrations are
  additive — check schema compatibility before rolling back code
- Future updates: push to GitHub main, deploy via Vercel, verify /api/health
