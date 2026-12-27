# Forma Architecture — Performance & SEO Report (Phase 3, Prompt 03)
Date: 2026-12-27

## Implemented
- `APP_MODE=portfolio` (default): site-wide `noindex, nofollow`, robots
  disallows all crawling, concept disclosure retained. `APP_MODE=business`
  enables indexing + sitemap (explicit opt-in only).
- Canonical URL, Twitter card, Open Graph image (Casa Oliva), WebSite
  structured data (no fake Organization/ratings/reviews).
- Sitemap generated from published database projects + active services.
- AVIF + WebP image formats via Next.js Image; hero: only first slide
  `priority`, other slides load on rotation; responsive `sizes` throughout.
- Fonts: next/font self-hosted, latin subset, swap, single display weight.
- ISR 60s on public content pages; private/admin/API responses no-store.
- Dashboard aggregation queries parallelised; pagination on list APIs.

## Measurements
- Production build passes; public routes prerendered/ISR.
- Lighthouse field/lab scores: NOT yet measured in this environment
  (no Lighthouse runner available locally). Measure on the production
  deployment in Prompt 05 and record real scores here — targets:
  Performance 90+, Accessibility 95+, Best Practices 95+, LCP ≤2.5s,
  CLS ≤0.1, INP ≤200ms. Do not claim scores until measured.
