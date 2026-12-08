# EV Stay Finder — Search Console & Audit Metrics

<!-- METRICS_SNAPSHOT: {"syncedAt":"2026-12-08T11:52:43.817Z","mode":"FALLBACK_LOCAL_AUDIT","clicks":null,"impressions":null,"ctrPct":null,"avgPosition":null} -->

- **Last Sync:** 2026-12-08T11:52:43.817Z
- **Mode:** `FALLBACK_LOCAL_AUDIT`
- **Target Domain:** `https://evstayfinder.vercel.app`

## Fallback Status (`FALLBACK_LOCAL_AUDIT`)

- **Why GSC live fetch was skipped:**
  - .env.local file not found
  - GSC_SITE_URL missing in .env.local
  - GSC_KEY_FILE missing in .env.local
- **Next Action:** Note: `.secrets/gsc-key.json` exists locally—create `.env.local` with `GSC_SITE_URL` and `GSC_KEY_FILE=.secrets/gsc-key.json` to enable `LIVE_GSC`.

## Daily Delta (vs. Previous Sync)

- **Previous Sync:** 2026-12-08T11:52:27.318Z (FALLBACK_LOCAL_AUDIT)
- **Delta:** Live GSC clicks/impressions/CTR/position deltas unavailable in `FALLBACK_LOCAL_AUDIT`; tracking local compliance findings (2 open findings).

## Local Inventory & Route / Sitemap / Robots / Copy Compliance Audit

- **Content Inventory:** 20 cities | 3 local blog markdown files (+ Wisp CMS posts) | 3 hotel markdown files (18 cities with 0 hotel records)
- **Estimated Sitemap URLs (static + city/prefix):** 84 (+ Wisp CMS blog posts)
- **Open Compliance Findings (2):**

| Severity | Area | Finding |
| --- | --- | --- |
| HIGH | Content Integrity / Hotels | 3 hotel record(s) in src/content/hotel/ are off-niche sample posts (coffee shops, festival, digital marketing). |
| HIGH | Monetization / Affiliate Links | 3 hotel record(s) use placeholder affiliateLink https://payglance310.vercel.app/. |
