# EV Stay Finder — 1-Month Adaptive Growth, Feature & Monetization Plan

- **Cycle Window:** `2026-12-12` to `2027-01-11` (30 Days)
- **Post-AI Strategic Rule (Core Filter):** Static API directories lose to AI chatbots and Booking.com checkboxes. Every sprint must advance at least **two** of these 3 pillars:
  1. **SEO / AEO Discovery:** Win low-competition corridors, National Park gateways, and chain/adapter queries.
  2. **Product Utility & Hard-Constraint UX:** Give EV drivers interactive tools, port wait-risk tiers, and front-desk verification helpers that OTA checkboxes hide.
  3. **Zero-Gate Monetization + OTA Funnel:** Monetize *both* OTA room bookings (**Trip.com** now; **Booking.com** at `1,000/mo`) *and* loyalty/direct bookers (Hilton/Marriott/Hyatt members who still need **$100–$400+ EV charging adapters & portable EVSEs** via Amazon Associates / EV partner links with zero `1,000`-visitor gate).

- **Starting Baseline (`Dec 12, 2026`, `office/metrics.md`):**
  - `14d` GSC Impressions: `108` | Clicks: `0` | CTR: `0.00%` | Avg Position: `22.41`
  - Active Inventory: `40` U.S. cities, `470` DOE/NREL AFDC hotels, `3` EV corridors (`/corridors/*`), `7` AEO/SEO guides (`/blog/*`), `/charge-calculator`, `128+` sitemap URLs.

---

## 1. Realistic 30-Day Goal & Milestones (Honest, Measurable)

| Metric | Baseline (`Dec 12`) | Week 2 Gate (`Dec 26`) | 30-Day Target (`Jan 11`) | Notes |
| --- | ---: | ---: | ---: | --- |
| **28d GSC Impressions** | `108` (14d) | `400+` | `1,500–2,500+` | Requires Track A + Track B + `/charge-calculator` indexed cleanly |
| **Indexed Pages w/ Impressions** | `5` pages | `15+` pages | `30+` pages | Gateway cities, corridors, brand guides, calculator |
| **28d Organic Clicks (Google/AI)** | `0` | `5–15+` | `30–75+` | Driven by `pos 1–10` guides, gateways & `> 2%` CTR fixes |
| **Avg CTR on Page-1 Queries** | `0.00%` | `1.5%+` | `2.5%–3.5%` | Query-matched titles/meta + clear utility hooks |
| **Monthly Unique Visitors (Total)** | `< 50` | `80–150` | `250–500` *(Booking.com gate: `1,000/mo`)* | Tracked in Vercel Analytics; unlocks Booking.com at `1,000/mo` |
| **Tool + Outbound Monetization Actions** | `0` recent | `15+` events | `50+` events | `hotel_affiliate_click` + `adapter_affiliate_click` + `charge_calculator_update` + `plugshare_check_click` |

---

## 2. Current Issues & Adaptive Balance Strategy

| Current Issue / Bottleneck | Why It Hurts Today | How Our Adaptive Builds Solve It |
| --- | --- | --- |
| **1. `0` Clicks & Heavy `.vercel.app` Competition** | Generic city hotel terms sit at `pos 49` under Booking.com & Expedia. | **Track A** (National Park gateways & corridors) vs. **Track B** (brand + adapter guides & interactive calculator); **Build #3** doubles down strictly on the winner. |
| **2. Cards Lack Photos, Prices & Quick "Who Wins" Clarity** | Hotels show `name + street + plug`, while Booking.com shows prices & photos. | Highlight **"Safest Overnight Bets (4+ Ports)"**, verified hotel chain badges, and curate real photo/amenity CSV enrichments on top-visited properties (`Build #2`, `Build #5`). |
| **3. Trip.com-Only Monetization + Loyalty Leakage** | Booking.com requires `1,000/mo` uniques, and Hilton/Marriott loyalty travelers book directly on chain sites instead of Trip.com. | **Monetize loyalty bookers too:** Add verified **EV Adapter & Portable Charger recommendations** (NACS-to-J1772 AC adapters, J1772 extensions, UL-certified mobile EVSEs via Amazon Associates / EV partners) inside `/charge-calculator` & guides (`Build #2`). |
| **4. Passive Directory vs. Shareable Utility** | Static directories rarely earn organic bookmarks or links in the AI era. | Add deeper workflow utilities inside **Open Growth Surfaces**: **Front-Desk EV Call Script generator**, **Calculator → Pre-Filtered City Finder links**, and **Corridor Stop Spacing helper** (`Builds #1–#4`). |

---

## 3. Synced 30-Day Roadmap: Balanced SEO + Feature + Monetization Builds

Every `/standup` sprint picks up to **3 tasks** combining **SEO/GSC** AND **Product Features / Monetization** strictly inside `AGENTS.md` Open Growth Surfaces (`npm run lint`, `npm run build`, temporary port `3100` strict QA `STATUS: PASS`).

### Build #1 — Homepage Tool Funnel, Early GSC Index Audit & CTR Polish *(Target: Dec 13–18)*
- **Trigger:** Run `npm run gsc:sync` 4–6 days after `d694681`.
- **Balanced Scope (`<= 3` tasks — SEO + UX Feature):**
  1. **Feature / UX (`/` & `/corridors`):** Add a crisp **"Quick EV Tools & Low-Wait Hub"** strip on `app/page.js` highlighting `/charge-calculator` (with interactive preview CTA) and top `"4+ Port Low-Wait"` destinations so `/` feels like a true utility, not just city cards.
  2. **SEO / CTR:** Inspect early indexed URLs in `office/metrics.md`; sharpen `<title>` & `<meta description>` on any page receiving impressions with `0%` CTR to highlight plug clarity + port counts.
  3. **Crawl Hygiene:** Verify GSC URL inspection results and fix any sitemap/canonical edge if reported.

### Build #2 — City Decision Engine ("Safest Bets") + EV Adapter Monetization *(Target: Dec 19–24)*
- **Trigger:** Week 2 check-in or early `city_plug_filter` / `charge_calculator_update` usage in Vercel Analytics.
- **Balanced Scope (`<= 3` tasks — Feature + Monetization + SEO):**
  1. **Feature (`CityDirectoryExplorer.jsx`):** Add a **"Safest Overnight EV Bets in `<City>`"** spotlight bar (top `1–3` verified `4+ Port` properties) + verified hotel chain links detected strictly from property titles (`Hilton`, `Marriott`, `Hyatt` → matching brand guides).
  2. **New Revenue Stream (`Amazon / EV Gear` — Zero Traffic Gate):** Add an honest **"Recommended Hotel EV Adapters & Portable Chargers"** module (UL-certified `NACS-to-J1772`, `J1772-to-NACS`, portable L1/L2 EVSE, backed by Amazon Associates / partner tag or clear non-fabricated hardware specs + `@vercel/analytics` `adapter_affiliate_click` tracking) on `/charge-calculator` and `/blog/tesla-nacs-vs-j1772-hotel-ev-charging-adapters`.
  3. **SEO / UX (`/all-cities`):** Add state/region jump navigation (`West`, `Mountain`, `South & Gulf`, `Northeast`) so users and crawlers navigate 40+ cities cleanly.

### Build #3 — Data-Backed A/B Winner Feature & Content Expansion *(Target: Dec 26–Jan 2)*
- **Trigger:** `14-day` Track A vs. Track B benchmark read via `/pulse` around **Dec 26**.
- **Adaptive Branch (choose based on `office/metrics.md` + Vercel Analytics):**
  - **Path A (If `/corridors/*` + 6 gateways outperform):**
    1. **SEO Inventory:** Run `node scripts/import-hotels.ts --discover` and add `8–10` verified National Park & interstate gateways (`>= 4` AFDC hotels each) + `2` new corridors (*Southwest Route 66 / Grand Canyon* & *Texas Triangle*).
    2. **Feature (`app/corridors/[slug]/page.jsx`):** Build a client-side **"Route Stop & EV Range Matcher"** (enter vehicle highway range + winter/mountain buffer → highlights recommended overnight stop intervals along the corridor).
  - **Path B (If Brand/Adapter Guides + `/charge-calculator` outperform):**
    1. **SEO / AEO Content:** Fact-check and publish `2–3` high-intent brand/problem guides (`IHG & Holiday Inn EV Charging`, `Best Western EV Charging`, `Free Hotel EV Charging vs. Paid Valet & Resort Fees`).
    2. **Feature (`OvernightChargeCalculator.jsx`):** Add one-tap **EV Model Presets** (`Tesla Model Y/3`, `Rivian R1S/R1T`, `Hyundai Ioniq 5 / Kia EV6`, `Ford Mach-E / Lightning`) + a **"Copy Front-Desk EV Verification Call Script"** button tailored to the selected hotel plug type.
  - **Balanced Hybrid (If Track A & B tie):** Ship `4` gateways + `2` guides + the Front-Desk Call Script feature in one capped 3-task sprint.

### Build #4 — Striking-Distance (`Pos 6–20`) Strike & Calculator-to-City Deep Handoff *(Target: Jan 3–7)*
- **Trigger:** `/pulse` spots `>= 3` queries in pos `6–20` OR calculator engagement without proportional city clicks.
- **Balanced Scope (`<= 3` tasks — Feature + SEO):**
  1. **Feature / Funnel Handoff:** Support URL query pre-selection in `CityDirectoryExplorer.jsx` (`?plug=tesla`, `?plug=j1772`, `?plug=multi`) so `/charge-calculator` and `/blog/*` guides can link directly into pre-filtered city views (`"See 4+ Port J1772 Hotels in Moab →"`).
  2. **SEO / AEO:** Rewrite H1 intros, FAQ `<details>`, and `FAQPage` JSON-LD on top striking-distance URLs to mirror exact observed GSC query wording.
  3. **Internal Link Mesh:** Add `"Nearby EV Road-Trip Stops"` sibling links across regional gateways (`Austin ↔ San Antonio`, `Moab ↔ Salt Lake City`, `Monterey ↔ Santa Barbara`).

### Build #5 — Conversion Optimization & Top-Hotel CSV Enrichment *(Target: Jan 8–11)*
- **Trigger:** Week 4 telemetry review (`hotel_affiliate_click`, `adapter_affiliate_click`, `plugshare_check_click`).
- **Balanced Scope (`<= 3` tasks — Data + Conversion UX):**
  1. **Data Enrichment (`data/inbox/*.csv` + `npm run import:csv`):** Audit the top `10–15` most-clicked hotels in Vercel Analytics and enrich verified property photos / pet-friendly / fee notes where confirmed—never inventing fields.
  2. **Conversion UX:** Improve mobile hotel card action hierarchy (`Check Rates` primary CTA, `PlugShare`, `Google Maps`) and tighten affiliate placement inside guides (`"Check Verified City Hotels"` callout boxes).
  3. **30-Day Retrospective:** Log full Day 1 vs. Day 30 score in `office/standup-log.md` and plan Month 2.

### Build #6 — Milestone Unlock (`>= 1,000` Monthly Unique Visitors)
- **Trigger:** Vercel Analytics crosses `1,000` unique visitors in a rolling 30-day window (anytime this hits, immediately prioritize!).
- **Actions (Uses `"CRITICAL PRODUCT OVERRIDE"` only if `src/lib/*` / link builder changes):**
  1. Re-apply for **Booking.com** in Travelpayouts (`Programs catalog`).
  2. Launch **dual booking buttons (`Booking.com` + `Trip.com`)** across hotel cards.
  3. Upgrade domain (`evstayfinder.vercel.app` → custom `.com` with `301` redirect + GSC re-verification).

---

## 4. Adaptive Trigger Rules (Used Automatically by `/pulse` & `/standup`)

1. **Always evaluate BOTH Growth Lenses before recommending `HOLD` vs `RUN /standup`:**
   - **SEO / GSC Lens:** Indexing coverage, impressions, striking-distance queries (`pos 6–20`), CTR leaks (`>= 100` impr, `< 2%` CTR), cannibalization.
   - **Product Feature & Monetization Lens:** Tool usability gaps, high-friction hotel card UX (`Check Rates` vs. missing info), pre-1k monetization unlocks (Amazon / EV gear links), and readiness for the active `Build #1–#6` milestone.
2. **HOLD vs. RUN Gate:**
   - Recommend **`HOLD`** ONLY if the most recent sprint shipped `< 5` days ago AND there are zero urgent GSC issues AND no high-leverage non-conflicting feature/monetization build (`Build #1–#6`) is ready to execute cleanly.
   - Recommend **`RUN /standup` (specifying exact `Build #`)** whenever either:
     - GSC shows striking-distance / CTR / indexing action (`5–14+` days post-deploy), **OR**
     - A clear **feature or monetization gap** from `Builds #1–#6` (e.g., `"Safest Overnight Bets"`, Amazon/EV gear module, Front-Desk Call Script, or Route Matcher) can ship safely inside Open Growth Surfaces without overwriting pages still settling in GSC.
3. **Rule Zero:** Stay inside `AGENTS.md` Open Growth Surfaces (unless `"CRITICAL PRODUCT OVERRIDE"` is provided), obey `.agents/rules/COPY_AND_DATA_STANDARDS.md`, and pass `npm run lint`, `npm run build`, and `node scripts/qa-smoke.ts --strict` on temporary port `3100` (`STATUS: PASS` in `office/qa-reports.md`).
