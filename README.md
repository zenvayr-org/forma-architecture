# Forma Architecture — Concept Portfolio Website by ZENVAYR

Premium architecture-company website demonstrating ZENVAYR's full-stack
capabilities: cinematic homepage, interactive project gallery, service pages,
smart quotation calculator with PDF generation, and a business admin dashboard.

> **Concept demonstration.** Forma, its projects, customers, prices and contact
> details are fictional. Forms are simulated; no email is delivered.

## Technology stack
Next.js (App Router) · React · TypeScript (strict) · Tailwind CSS ·
Framer Motion · GSAP ScrollTrigger · Lenis · Lucide · React Hook Form · Zod.
Images hosted on Cloudinary (`forma/…`), originals in `public/images/`.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm run build      # production build
node --experimental-strip-types --test tests/pricing.test.mjs
```

## Public routes
`/` · `/projects` (filters/search/grid-list/URL params) · `/projects/[slug]`
(gallery lightbox, materials, related/next) · `/services` · `/services/[slug]` ·
`/studio` · `/contact` (validated mock form) · `/quote` (9-step calculator,
`?project=` / `?service=` prefill, uploads, live estimate, PDF) ·
`/privacy` · `/terms` · designed 404 · `/sitemap.xml` · `/robots.txt`

## Admin routes (demo)
`/admin/login` → **Use demo access** (no password; simulated auth only) ·
`/admin/dashboard` (metrics, charts, date ranges) · `/admin/projects`
(+ `/new`, `/[id]/edit`) · `/admin/inquiries` (+ detail, CSV export) ·
`/admin/quotes` (+ detail, adjustments, PDF) · `/admin/services` ·
`/admin/pricing` (live sample; affects public calculator) · `/admin/settings`

## Mock data behaviour
Shared fictional dataset in `src/lib/demo-store.ts`, persisted browser-locally
(`forma-demo-state-v1`). Quote/contact submissions appear in admin; admin
pricing changes affect new public estimates; publishing a project adds it to
the public gallery. Saved quotations keep their pricing snapshot.
**Reset demo data** is in the admin sidebar. This is not a real database.

## Project structure
`src/app` routes · `src/components/{layout,home,projects,services,quote,contact,admin,ui,animations}` ·
`src/data` typed mock content · `src/lib` pricing/PDF/demo-store ·
`src/services` data-access + mock API services · `tests/` pricing tests.

## Phase 2 backend integration
Replace mock services with Next.js Route Handlers + Neon PostgreSQL + Prisma,
Auth.js (real admin auth), Cloudinary uploads, Resend email:
`GET /api/pricing`, `POST /api/quotes`, `POST /api/uploads`, `POST /api/contact`,
plus CRUD for projects/inquiries/quotes/services/settings. Server must
recalculate prices authoritatively.

## Known limitations
Frontend-only demo: simulated login/submissions, browser-local data,
illustrative USD pricing, PDF generated client-side, new admin projects have
no statically generated detail page until Phase 2.

## Testing
TypeScript, ESLint and production build pass; 7 pricing-engine tests pass;
desktop browser interaction tests passed for homepage, projects, services,
contact and the full quotation flow including PDF download.

---

## Phase 2 backend (complete, not yet deployed)

Neon PostgreSQL + Prisma, Auth.js (Argon2id, SUPER_ADMIN/ADMIN/EDITOR),
CMS APIs, server quotation engine with pricing snapshots, email outbox
(Resend-ready), token-protected PDF, admin dashboard on live data.

### Local setup
1. Copy `.env.example` to `.env.local` and fill values (never commit secrets).
2. `npm install`
3. Apply migrations: `npx prisma migrate deploy` (uses `DIRECT_URL`).
4. Seed concept content: `npx prisma db seed`.
5. Bootstrap first admin: set `ADMIN_EMAIL` + `ADMIN_INITIAL_PASSWORD`
   (12+ chars) then `npx tsx scripts/bootstrap-admin.ts`; remove the
   password from `.env.local` afterwards.
6. `npm run dev`

### Production notes (Phase 3)
- Use the **pooled** Neon URL for `DATABASE_URL` on Vercel.
- Set `AUTH_URL`/`NEXT_PUBLIC_SITE_URL` to the production domain.
- Add Cloudinary API key/secret to enable signed uploads (disabled safely
  with a 503 until configured); customer attachments stay private.
- Add `RESEND_API_KEY` + verified `EMAIL_FROM` domain to send queued
  outbox emails; until then they remain PENDING (never claimed sent).
- Add Upstash Redis env vars for production rate limiting.
- Pricing is illustrative demonstration data, not verified market pricing.
