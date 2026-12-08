# EV Stay Finder — Standup Debate Log

> Keep each standup entry concise (**max 15 lines** per standup). Append newest entries at the top.

---

## 2026-12-08
- **Mode:** `FALLBACK_LOCAL_AUDIT` (`.env.local` missing `GSC_SITE_URL` / `GSC_KEY_FILE`; 16 local findings open)
- **Log Analyst:** No live GSC deltas yet; 18/20 cities have 0 hotels and 6 baseline `qa:smoke` SEO warnings block strict pass.
- **SEO Expert:** Crawl budget & strict SEO parity first—fix `robots.txt` (`//`), add `llms.txt`, `noindex` empty city/prefix & `?tag=` routes, fix `/tags`, `/blog` `<h1>`, and `/about`+`/contact` canonicals.
- **Scraper:** 3 `src/content/hotel/` files are off-niche test entries (`payglance310.vercel.app`); Notion cleanup is needed upstream, while `app/[slug]/page.jsx` must stop hardcoding `Free Wifi`/`Pet Friendly` badges.
- **Researcher:** Cleaning index bloat and adding `llms.txt` ensures real EV city & blog guides (`find-hotels-with-working-ev-chargers-2025`, chain rankings) earn authority before scaling new city pages.
- **Entrepreneur:** Defer `@vercel/analytics` `track()` instrumentation and Notion-side hotel replacement to Sprint #2; prioritize trust, zero fake claims, and strict indexability across all public routes in Sprint #1.
- **QA Checker:** Phase 2 requires `npm run lint`, `npm run content && npx next build`, and `node scripts/qa-smoke.ts --strict` on `:3100` with 0 failures/warnings.
- **Agreed Batch (Max 3):** 1) Crawl/sitemap/robots/`llms.txt`/`tags` hygiene; 2) Dynamic `[slug]` + Home/LatestBlogs data & JSON-LD accuracy; 3) Blog/About/Contact metadata, `<h1>`, image & placeholder cleanup.

---

## Template (`YYYY-MM-DD`)
- **Mode:** `LIVE_GSC` | `FALLBACK_LOCAL_AUDIT`
- **Log Analyst:** Key metric delta or top local audit gap.
- **SEO Expert:** Crawl, canonical, metadata, JSON-LD, or `noindex` priority.
- **Scraper:** Content/data integrity finding (`src/content/`, Wisp, images, `affiliateLink`).
- **Researcher:** Highest-intent query or corridor/content opportunity.
- **Entrepreneur:** Conversion priority & 3-task selection rationale.
- **QA Checker:** Required verification gates (`lint`, `build`, `qa:smoke` on `:3100`).
- **Agreed Batch (Max 3):** 1) ... 2) ... 3) ...
