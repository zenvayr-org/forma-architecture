# Forma Architecture — QA Report (Phase 3, Prompt 01)
Date: 2026-12-27 · Environment: local production build + Neon dev database

## Automated tests
| Suite | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| Pricing unit tests (`npm test`) | 7 | 7 | 0 | 0 |
| API integration tests (`npm run test:integration`) | 10 | 10 | 0 | 0 |
| TypeScript (`npm run typecheck`) | — | pass | 0 | — |
| ESLint (`npm run lint`) | — | 0 errors, 0 warnings | — | — |
| Production build (`npm run build`) | — | pass | — | — |

Integration coverage: public projects/services/categories, unknown project
404, reference estimate math ($300k/$105k/$405k), included-service
no-double-charge, unknown service 422, invalid contact 422, six admin APIs
return 401 unauthenticated, all 10 public routes render 200, custom 404.

## Manually verified earlier (Phase 2, same codebase)
- Auth: wrong password rejected, correct login, session role, protected APIs.
- CMS: draft hidden publicly, publish validation, soft-delete/restore.
- Quote: transactional inquiry+quotation, idempotent duplicate, PDF 401
  without token, email outbox queued (not sent).
- Admin: dashboard metrics from live data, CSV export, activity log.
- Public UI (Phase 1 browser tests): hero slider, gallery filters/search,
  project detail + lightbox, services, quote flow end-to-end, admin demo.

## Issues found and fixed in this prompt
- 12 ESLint warnings (unused imports/directives, unused vars) → 0.
- Added repeatable integration test suite + npm scripts.

## Remaining limitations / awaiting verification
- Cloudinary signed uploads: code complete, returns 503 until API key/secret
  are configured (not yet verified against live Cloudinary).
- Resend email delivery: outbox queues; sending unverified until API key.
- Upstash rate limiting: in-memory fallback locally; distributed limits
  unverified until configured.
- Cross-browser: Chromium verified via browser tests; Firefox/WebKit not
  available in this environment — not tested.
- Mobile visual verification: responsive CSS in place; device screenshots
  pending Prompt 02.
- Playwright not installed (browser automation used instead); integration
  tests cover API + route rendering deterministically.
