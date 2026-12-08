# EV Stay Finder — Growth Backlog

## Active Sprint (Hard Cap: Max 3 Tasks)

_No active standup tasks. Run `/standup` to debate and select up to 3 tasks._

---

## Completed Archive (`Pending Observation` Hypotheses)

- [2026-12-08] **Fix Crawl Surfaces, AI Discovery (`llms.txt`), Sitemap Bloat & Empty `/tags` Route** | URL(s): `/robots.txt`, `/llms.txt`, `/sitemap.xml`, `/tags` | Hypothesis: Excluding `0`-hotel city/prefix permutations from `/sitemap.xml`, fixing `robots.txt` comment syntax, adding `llms.txt`, and setting `/tags` to `noindex, follow` eliminates crawl-budget waste. | Status: Pending Observation (check in 14–28d)
- [2026-12-08] **Harden Dynamic City Pages & Eliminate Unverified Claims / Broken JSON-LD** | URL(s): `/`, `/<city>`, `/tesla-charger-hotels-in-<city>`, `/hotels-with-ev-charging-in-<city>`, `/pet-friendly-ev-hotels-in-<city>` | Hypothesis: Awaiting `params`, setting `noindex, follow` on `0`-hotel city/prefix routes, removing blanket unverified badges, removing dead `/search` `SearchAction`, and fixing `HomeLatestBlogs` JSON-LD improves indexation quality and eliminates schema errors. | Status: Pending Observation (check in 14–28d)
- [2026-12-08] **Fix Blog, About & Contact SEO Metadata, `<h1>`, Image Props & Placeholder Copy** | URL(s): `/blog`, `/blog?tag=*`, `/blog/[slug]`, `/about`, `/contact` | Hypothesis: Restoring `/blog` `<h1>`, adding `noindex, follow` on `?tag=*`, fixing `<Image>` props on `/blog/[slug]`, adding canonicals on `/about` & `/contact`, and removing placeholder phone/address/broken OG image brings all routes to `0 FAIL / 0 WARN` under `--strict` QA and improves trust/CTR. | Status: Pending Observation (check in 14–28d)

---

## Candidate Backlog
- Wire `hotel_affiliate_click` and `city_card_click` funnel events via `@vercel/analytics` (`track()`) per `.agents/rules/ANALYTICS_FUNNEL_EVENTS.md`.
- Expand `data/cities.json` with high-demand EV highway corridor hubs (e.g., Sacramento, Santa Barbara, Palm Springs, Tampa, Savannah, Charlotte, Asheville, Sedona) and run `npm run import:hotels`.
- Grant Read access in Google Search Console to `.secrets/gsc-key.json` `client_email` so `npm run gsc:sync` switches from `FALLBACK_LOCAL_AUDIT` to `LIVE_GSC`.
