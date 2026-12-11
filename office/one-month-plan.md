# EV Stay Finder — 1-Month Adaptive Growth & Execution Plan

- **Cycle Window:** `2026-12-12` to `2027-01-11` (30 Days)
- **Starting Baseline (`office/metrics.md`):**
  - `14d` GSC Impressions: `108` | Clicks: `0` | CTR: `0.00%` | Avg Position: `22.41`
  - Active Inventory: `40` U.S. cities, `470` DOE/NREL AFDC hotels, `3` EV corridors (`/corridors/*`), `7` AEO/SEO guides (`/blog/*`), `1` utility tool (`/charge-calculator`), `128+` sitemap URLs.
  - Affiliate Stack: **Trip.com** active via Travelpayouts (`marker=651007`, `trs=440664`); **Booking.com** locked behind **1,000 unique monthly visitors** gate.

---

## 1. Realistic 30-Day Goal & Milestones (Honest, Measurable)

> SEO on a `.vercel.app` subdomain starting from `0` clicks cannot realistically jump straight to `1,000` organic clicks in Week 1. Instead, this 30-day cycle sets honest progressive indexing, engagement, and click targets that put the site on a compounding path toward the `1,000 unique monthly visitors` Booking.com gate.

| Metric | Baseline (`Dec 12`) | Week 2 Gate (`Dec 26`) | 30-Day Target (`Jan 11`) | Notes |
| --- | ---: | ---: | ---: | --- |
| **28d GSC Impressions** | `108` (14d) | `400+` | `1,500–2,500+` | Requires Track A + Track B + `/charge-calculator` indexed cleanly |
| **Indexed Pages w/ Impressions** | `5` pages | `15+` pages | `30+` pages | Gateway cities, corridors, brand guides, calculator |
| **28d Organic Clicks (Google/AI)** | `0` | `5–15+` | `30–75+` | Driven by `pos 1–10` guides, gateways & `> 2%` CTR fixes |
| **Avg CTR on Page-1 Queries** | `0.00%` | `1.5%+` | `2.5%–3.5%` | Focus on exact query-matched `<title>` / meta descriptions |
| **Monthly Unique Visitors (Total)** | ~`< 50` | `80–150` | `250–500` *(stretch: `1,000`)* | Tracked in Vercel Analytics; unlocks Booking.com once `1,000/mo` |
| **Affiliate + Tool Actions** | `0` recent | `10+` events | `40+` `hotel_affiliate_click` / tool events | Tracked via `@vercel/analytics` (`hotel_affiliate_click`, `plugshare_check_click`, `charge_calculator_update`) |

---

## 2. Current Issues & Adaptive Balance Strategy

| Current Issue / Bottleneck | Why It Hurts Today | How Our 6-Build Plan Adapts |
| --- | --- | --- |
| **1. `0` Clicks & Heavy `.vercel.app` Competition** | Head terms (`"las vegas ev hotels"`) sit at `pos 49`; Booking.com / Expedia dominate generic hotel SERPs. | **Balance:** Pair **Track A** (low-competition National Park & highway corridors) with **Track B** (brand + adapter questions Booking.com ignores) + **Build #3 doubles down strictly on whichever track wins GSC impressions/clicks by Day 14**. |
| **2. Cards Lack Photos, Prices & Star Ratings** | Hotels show `name + address + plug + Check Rates`; travelers ready to buy still want photos/prices before trusting a click. | **No fake data:** Surface `Low Wait Risk (4+ Ports)`, `AFDC verifiedAt`, `1-click PlugShare check`, and **curated photo/amenity CSV enrichment** (`Build #2` / `Build #5`) for highest-traffic hotels via `data/inbox/*.csv`. |
| **3. Trip.com-Only Conversion Drag** | U.S. domestic travelers prefer Booking.com/Expedia (`Booking.com` locked until `1,000/mo` uniques). | Treat **`1,000` monthly uniques** as the sole growth unlock: build **utility + linkable EV tools** (`/charge-calculator`, corridor planners) alongside high-intent city pages, and keep dual `Booking.com + Trip.com` ready behind `"CRITICAL PRODUCT OVERRIDE"` as soon as `1,000/mo` hits. |
| **4. Indexing Lag on New Pages** | `128+` sitemap URLs won't rank if Google hasn't crawled new routes (`/corridors/*`, `/charge-calculator`, `/moab`). | **Build #1** forces GSC sitemap verification + manual URL Inspection on top priority routes and tightens internal linking from `/` cleanly before adding bulk new pages. |

---

## 3. Synced 30-Day Roadmap: 5 Core Builds (+ Optional Gatekeeper Build #6)

Every build runs through **`/pulse` → `/standup` → `approve` → strict port `3100` QA (`STATUS: PASS`) → `origin/main`**, capped at **3 tasks per sprint** inside `AGENTS.md` Open Growth Surfaces.

### Build #1 — Indexing, Homepage Utility Strip & Early CTR Audit *(Target: Dec 13–18)*
- **Trigger:** Run `npm run gsc:sync` 4–6 days after `d694681`; check index coverage & early impressions.
- **Scope (`<= 3` tasks):**
  1. Add a clean **"Quick EV Tools & Low-Wait Picks"** callout link to `/charge-calculator` right on `/` (`app/page.js`) and `/corridors` (`app/corridors/page.jsx`) so crawlers and visitors discover the calculator in 1 click from the homepage.
  2. Audit any indexed URL in `office/metrics.md` with impressions and `0%` CTR and sharpen its `<title>` + `<meta description>` to include port counts / plug clarity (`"4+ Ports • Tesla & J1772"`).
  3. Run `/pulse` sanity + fix any sitemap/canonical/structured-data edge discovered in live GSC URL Inspection.

### Build #2 — City Page "Best-For" Decision Picks & Brand/Chain Clues *(Target: Dec 19–24)*
- **Trigger:** Early Vercel Analytics events show visitors hitting city pages (`/[slug]`).
- **Scope (`<= 3` tasks):**
  1. Add a **"Safest Overnight EV Bets in `<City>`"** spotlight strip at the top of `component/CityDirectoryExplorer.jsx` highlighting the top `1–3` hotels with the highest verified port count (`>= 4` ports) so drivers don't have to scan 20 identical cards.
  2. Detect verified hotel chain affiliation strictly from existing hotel `title` strings (e.g., `Hilton / Hampton / DoubleTree`, `Marriott / Courtyard / Residence Inn`, `Hyatt`, `IHG / Holiday Inn`, `Best Western`) with deep links directly to the matching brand guide (`/blog/hilton-...`, `/blog/marriott-...`, `/blog/hyatt-...`) — zero invented chain claims!
  3. Add quick state/region jump links on `/all-cities` (`West`, `Mountain`, `South & Gulf`, `Northeast`) for crawl flow & user scanning.

### Build #3 — Data-Backed A/B Winner Scale-Up *(Target: Dec 26–Jan 2)*
- **Trigger:** `14-day` Track A vs. Track B benchmark read via `/pulse` around **Dec 26**.
- **Adaptive Branch (choose based strictly on `office/metrics.md` winners):**
  - **Path A (If `/corridors/*` + 6 gateways outperform on impressions/clicks):**
    1. Run `node scripts/import-hotels.ts --discover` and add **`8–10` verified National Park & Interstate gateways** (`>= 4` AFDC hotels each, zero `< 3`-hotel thin pages).
    2. Launch `2` new road-trip corridors in `data/corridors.json` (e.g., *Southwest & Grand Canyon / Route 66* and *Texas Triangle EV Corridor*) wired into `/corridors` and `/sitemap.xml`.
  - **Path B (If Marriott / Hyatt / NACS guides + `/charge-calculator` outperform):**
    1. Verify facts via web search and publish `2–3` high-demand brand/vehicle guides (`IHG & Holiday Inn EV Charging Hotels`, `Best Western & Budget Road-Trip EV Hotels`, `Free Hotel EV Charging vs. Paid Valet`).
    2. Expand `/charge-calculator` with printable/shareable **"Pre-Booking Hotel Front-Desk Script"** + vehicle preset chips (`Tesla Model Y/3`, `Rivian R1`, `Hyundai/Kia E-GMP`, `Ford Mustang Mach-E / Lightning`).
  - **Balanced Tie-Breaker (If both perform evenly):** Add `4` high-intent gateways + `2` brand guides in one capped 3-task sprint.

### Build #4 — Striking-Distance (`Pos 6–20`) Strike & Cannibalization Cleanup *(Target: Jan 3–7)*
- **Trigger:** `/pulse` identifies `>= 3` queries ranking in positions `6–20` or any page getting `>= 100` impressions with `< 2.0%` CTR.
- **Scope (`<= 3` tasks):**
  1. Rewrite H1 intros, FAQ `<details>`, and `FAQPage` JSON-LD on top striking-distance pages to mirror exact observed GSC wording.
  2. Add contextual city-to-city internal links ("Nearby Road-Trip Stops") across sibling gateway hubs (`Austin <-> San Antonio`, `Moab <-> Salt Lake City`, `Monterey <-> Santa Barbara`).
  3. Prune/adjust any low-performing thin keyword overlap if multi-page cannibalization appears in `office/metrics.md`.

### Build #5 — Outbound Funnel Conversion & Top-Hotel CSV Visual Enrichment *(Target: Jan 8–11)*
- **Trigger:** Vercel Analytics shows steady `city_plug_filter` / `hotel_affiliate_click` data after 3 weeks.
- **Scope (`<= 3` tasks):**
  1. Audit top `10–15` highest-traffic hotels in Vercel Analytics (`hotel_affiliate_click` & top city views) and enrich verified notes/pet-friendly/photo metadata via clean `data/inbox/*.csv` (`npm run import:csv`) where verifiable—no invented claims.
  2. Optimize above-the-fold CTA clarity on mobile cards (clear separation of `Check Rates` primary CTA vs `PlugShare` / `Map` secondary actions) and refine calculator → city CTA handoff (`"Find 4+ Port Hotels in Your Destination"`).
  3. Full 30-day review in `office/standup-log.md` comparing Day 1 vs. Day 30 metrics.

### Build #6 — Conditional Milestone Gate (`>= 1,000` Monthly Unique Visitors)
- **Trigger:** Vercel Analytics monthly uniques cross `1,000` (or approach it cleanly right after Month 1).
- **Actions (Requires `"CRITICAL PRODUCT OVERRIDE"` only if `src/lib/*` / affiliate builder changes):**
  1. Re-apply for **Booking.com** inside Travelpayouts `Programs catalog`.
  2. Wire **dual booking buttons (`Booking.com` + `Trip.com`)** across hotel cards.
  3. Evaluate upgrading domain from `evstayfinder.vercel.app` → custom `.com` (`301` redirect + GSC re-verification).

---

## 4. Adaptive Trigger Rules (Used Automatically by `/pulse` & `/standup`)

1. **Always read this file** alongside `office/metrics.md`, `office/backlog.md`, and `office/vision.md` before proposing any sprint.
2. **HOLD vs. RUN Gate:**
   - If the most recent build shipped `< 5` days ago and `LIVE_GSC` shows `0` new critical compliance issues or CTR leaks, `/pulse` recommends **`HOLD`** (avoid over-churning pages before Google indexes them).
   - Once **5–7+ days** pass or a clear GSC signal fires (`>= 100` impr `< 2%` CTR, new `pos 6–20` query, or `Build #1–#5` window opens), `/pulse` recommends **`RUN /standup`** naming the exact next Build (`#1` through `#6`).
3. **Rule Zero (No Compromise):** Every task proposed from this plan MUST stay inside `AGENTS.md` Open Growth Surfaces (unless `"CRITICAL PRODUCT OVERRIDE"` is given), obey `.agents/rules/COPY_AND_DATA_STANDARDS.md`, and pass `npm run lint`, `npm run build`, and `node scripts/qa-smoke.ts --strict` on temporary port `3100` (`STATUS: PASS` in `office/qa-reports.md`).
