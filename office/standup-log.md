# EV Stay Finder — Standup Debate Log

> Keep each standup entry concise (**max 15 lines** per standup). Append newest entries at the top.

---

## 2026-12-08 — Sprint #2 (Holiday/Vacation Scale & Rapid Ranking Plan)
- **Mode:** `LIVE_GSC` (`0` clicks | `120` 14d impr | `22.41` avg pos | `20` cities, `284` hotels, `0` compliance findings)
- **Log Analyst:** `/` gets 61 impr at pos 6.7–10.5 on hotel-brand EV queries; `/tesla-charger-hotels-in-austin` is pos 2.0; `beaverton hotels with ev charging` hits `/tesla-charger-hotels-in-portland` at pos 11.0; `/tesla-charger-hotels-in-new-orleans` gets 33 impr at pos 25.5.
- **SEO Expert:** Don't dilute authority with thin 2-hotel state pages; expand into 12–14 high-density winter/holiday vacation cities (each with 7–20 verified EV hotels, totaling ~100+ hotels) + add `ev-hotel-chains` / `winter-vacation` guides linking straight into those cities.
- **Scraper:** NLR AFDC has 2,836 US hotel chargers; adding 12–14 uncovered vacation hubs (`Santa Barbara`, `Palm Springs`, `Key West`, `Naples`, `Tampa`, `Sedona`, `Vail`, `Savannah`, `Washington DC`, `Charleston`, `Asheville`, `Houston`, `San Antonio`) adds ~110–130 real hotels with zero fabricated data.
- **Researcher:** December–Spring Break demand spikes on warm-sun escapes (FL/AZ/SoCal/GA/SC) and ski corridors (Vail/Reno/Asheville); long-tail `"tesla charger hotels in <city>"` and `"best hotel chains for ev charging"` rank fastest via low-competition city + guide clusters.
- **Entrepreneur:** Batch 2 focuses strictly on high-intent vacation cities (~100+ affiliate-linked hotels) + 2 conversion-focused seasonal/brand guides + striking-distance CTR wins on `/` & Portland/Austin/New Orleans.
- **QA Checker:** Phase 2 requires `npm run import:hotels`, `npm run build`, and `node scripts/qa-smoke.ts --strict` on `:3100` -> `STATUS: PASS`.
- **Agreed Batch (Max 3):** 1) Expand `data/cities.json` (+12–14 winter/vacation cities across states, generating city cover images & importing ~100+ hotels); 2) Publish 2 high-intent guides in `data/guides.json` targeting GSC striking-distance queries & winter EV road trips; 3) Optimize title/CTA/internal links on `/` + top GSC cities (`Austin`, `Portland`, `New Orleans`).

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
