# EV Stay Finder — Growth Backlog

## Active Sprint (Hard Cap: Max 3 Tasks)

_No active standup tasks. Run `/standup` to debate and select up to 3 tasks._

---

## Completed Archive (`Pending Observation` Hypotheses)

- [2026-12-11] **Query-Driven AEO/SEO Optimization Around All 190 GSC Query Rows (Hilton EV, Brand/Booking Comparisons, On-Site Verification & Metro Suburbs)** | URL(s): `/`, `/[slug]`, `/denver`, `/new-orleans`, `/boston`, `/las-vegas`, `/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs`, `/blog/how-to-filter-and-verify-hotel-ev-chargers`, `/blog/best-hotel-chains-for-ev-charging-usa`, `/llms.txt` | Hypothesis: Answering exact GSC/AI questions (`Hilton` 40+ queries, parent brands, charger filtering/reserving) with `FAQPage` JSON-LD, comparison tables, and Golden/Covington/Metairie/Norwood metro context lifts pos `42–98` Hilton queries and pos `6–25` brand/city queries onto page 1 and earns AI citations. | Status: Pending Observation (check in 14–28d)
- [2026-12-09] **Add 150 Verified EV Hotels Across 14 Holiday/Vacation Cities (+ Beaverton Alias) & Fix Trip.com Search URL** | URL(s): `/key-west`, `/tampa`, `/naples`, `/santa-barbara`, `/palm-springs`, `/sedona`, `/flagstaff`, `/vail`, `/savannah`, `/houston`, `/san-antonio`, `/washington`, `/asheville`, `/charleston`, `/portland`, `/sitemap.xml` | Hypothesis: Capturing winter sun/ski destinations (`284 -> 434` hotels) and switching Trip.com links to `global-search/searchlist/search?keyword=...` prevents `"0 properties found"` bounces and drives affiliate clicks & bookings. | Status: Pending Observation (check in 14–28d)
- [2026-12-09] **Publish 2 High-Intent Vacation & Hotel-Brand Guides (With Cover Art & City Links)** | URL(s): `/blog/best-hotel-chains-for-ev-charging-usa`, `/blog/winter-ev-road-trip-hotels-sun-and-ski-guide`, `/blog`, `/sitemap.xml` | Hypothesis: Answering GSC pos `6.7–10.5` hotel-brand EV queries and seasonal sun/ski corridors lifts impressions onto page 1 and funnels editorial traffic into city booking CTAs. | Status: Pending Observation (check in 14–28d)
- [2026-12-09] **Optimize Striking-Distance Meta CTR, City Hero Images & Cross-Links** | URL(s): `/`, `/austin`, `/tesla-charger-hotels-in-austin`, `/tesla-charger-hotels-in-portland`, `/tesla-charger-hotels-in-new-orleans` | Hypothesis: Surfacing verified hotel/Tesla counts in city meta descriptions and adding city hero images + `"Explore More EV-Friendly Cities"` links improves `0%` CTR and internal PageRank distribution. | Status: Pending Observation (check in 14–28d)
- [2026-12-08] **Fix Crawl Surfaces, AI Discovery (`llms.txt`), Sitemap Bloat & Empty `/tags` Route** | URL(s): `/robots.txt`, `/llms.txt`, `/sitemap.xml`, `/tags` | Hypothesis: Excluding `0`-hotel city/prefix permutations from `/sitemap.xml`, fixing `robots.txt` comment syntax, adding `llms.txt`, and setting `/tags` to `noindex, follow` eliminates crawl-budget waste. | Status: Pending Observation (check in 14–28d)
- [2026-12-08] **Harden Dynamic City Pages & Eliminate Unverified Claims / Broken JSON-LD** | URL(s): `/`, `/<city>`, `/tesla-charger-hotels-in-<city>`, `/hotels-with-ev-charging-in-<city>`, `/pet-friendly-ev-hotels-in-<city>` | Hypothesis: Awaiting `params`, setting `noindex, follow` on `0`-hotel city/prefix routes, removing blanket unverified badges, removing dead `/search` `SearchAction`, and fixing `HomeLatestBlogs` JSON-LD improves indexation quality and eliminates schema errors. | Status: Pending Observation (check in 14–28d)
- [2026-12-08] **Fix Blog, About & Contact SEO Metadata, `<h1>`, Image Props & Placeholder Copy** | URL(s): `/blog`, `/blog?tag=*`, `/blog/[slug]`, `/about`, `/contact` | Hypothesis: Restoring `/blog` `<h1>`, adding `noindex, follow` on `?tag=*`, fixing `<Image>` props on `/blog/[slug]`, adding canonicals on `/about` & `/contact`, and removing placeholder phone/address/broken OG image brings all routes to `0 FAIL / 0 WARN` under `--strict` QA and improves trust/CTR. | Status: Pending Observation (check in 14–28d)

---

## Candidate Backlog
- Wire `hotel_affiliate_click` and `city_card_click` funnel events via `@vercel/analytics` (`track()`) per `.agents/rules/ANALYTICS_FUNNEL_EVENTS.md`.
- Add `TRAVELPAYOUTS_API_TOKEN` to `.env.local` if you want official `trip.tpx.lt/...` short links with per-hotel `sub_id` tracking via `POST https://api.travelpayouts.com/links/v1/create`.
- Connect a verified hotel media/partner API or add `imageUrl` rows via `data/inbox/*.csv` to display property photos on individual hotel cards.
