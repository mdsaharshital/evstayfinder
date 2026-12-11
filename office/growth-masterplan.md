# EV Stay Finder — Total Site Post-Mortem & Growth Masterplan

**Goal:** Turn EV Stay Finder (`https://evstayfinder.vercel.app`) from a generic pastel directory with `0` GSC clicks / `$0` affiliate revenue into a trusted, fast-ranking U.S. EV travel tool that builds **repeat organic + community crowds** and converts into **hotel affiliate bookings + display ad revenue**.

---

### Agreed Operating Decisions (Locked 2026-12-11)
- **Primary Acquisition:** Purely organic **Google Search + AI Search (ChatGPT, Gemini, Perplexity)** via `/standup` SEO/AEO pages (hands-off, no manual social/Reddit outreach).
- **Controlled A/B Test (Sprint #3):** Run **Track A (Road-trip Corridors & National Park Gateways)** vs. **Track B (Marriott / Hyatt / NACS-vs-J1772 AEO Brand Guides)** in parallel and track 14–28d GSC + Vercel Analytics click performance in `office/backlog.md`.
- **Monetization:** Keep Trip.com active now; add **dual Booking.com + Trip.com buttons** on hotel cards once Booking.com is approved in Travelpayouts (optional EV adapter gear links later; display ads only after `10k+` monthly sessions).
- **Cadence:** Run `/pulse` and `/standup` directly in chat (no scheduled GitHub Action cron).

---

## Part 1: Brutal Multi-Agent Post-Mortem (What Is Broken Today)

### 1. Brand & Trust (`agency-brand-guardian`)
- **Identity Mismatch:** Pastel coral-pink (`#ff8b94`) buttons with black text and cartoon emojis (`🔥`, `🐶`, `🌴`) feel like a lifestyle blog template, not an authoritative EV travel & booking utility. EV road-trippers want reliability signals (clean slate/navy, electric teal/emerald, crisp badges, data provenance).
- **Subdomain Trust Drag:** Running on `.vercel.app` hurts click-through rate (CTR) and AI/Google authority compared to a custom `.com` (`evstayfinder.com` — already referenced in `/contact`).
- **Unfinished Trust Signals:** Footer social icons link to generic `twitter.com` and `facebook.com` homepages; no "Data Verified via U.S. NLR AFDC" methodology badge on the homepage or city cards.

### 2. UX & Product Utility (`agency-ux-architect`)
- **No Search Bar on `/`:** Visitors landing on `/` cannot search by city, state, hotel name, or plug type (`NACS/Tesla`, `J1772`, `DC Fast`). They must scroll 45 repetitive city cards (the same cities appear across 3 grids) or hunt in a hover dropdown.
- **Zero Filtering, Sorting, or Map on City Pages (`app/[slug]/page.jsx`):** Pages with 15–25 hotels render a flat grid with no connector filter (`Tesla/NACS` vs `J1772` vs `DC Fast`), no sort by port count (`6 L2` vs `1 L2`), and no map—even though `data/hotels.json` already stores `latitude` and `longitude` for imported properties.
- **No Hotel Visuals & 2-Step Checkout:** Hotel cards show a dark text header (`NLR AFDC` provides charger specs, not property photos) and send users to a Trip.com search results page rather than letting them compare options, view on map, or open direct property links/alternatives.

### 3. Evidence & Revenue Reality (`testing-reality-checker`)
- **Search Console Reality:** `1,453` historical impressions across `6` pages, **`0` clicks** (`0.00%` CTR). Most rankings sit on pages 2–9 (`pos 15–98`), while AI-style brand/booking queries hit `/` at `pos 3.3–11.0`.
- **Affiliate Conversion Leak:** `65` historical Travelpayouts clicks yielded **`$0`** because prior links pointed to broken Trip.com `/hotels/list` URLs (`0 properties found`, fixed on Dec 9 to `global-search/searchlist/search`).
- **No Funnel Attribution:** `@vercel/analytics` has zero custom outbound events (`hotel_affiliate_click`, `filter_use`, `city_search`), leaving us blind to which cities, cards, and guides drive clicks.

### 4. Traffic & Growth Engine (`marketing-growth-hacker` + `marketing-ai-citation-strategist`)
- **Competing Head-On with Giants:** Ranking for `"las vegas hotels with ev charging"` (`pos 40.5`) against TripAdvisor, Expedia, and Hilton requires domain authority and utility tools, not static card grids.
- **Single-Affiliate Dependency:** Relying solely on Trip.com leaves U.S. travelers who prefer Booking.com, Expedia, Hotels.com, or adapter gear unmonetized.
- **Zero Off-Site Crowd Loops:** No shareable interactive tools (route/corridor planner, plug filter), no Reddit/EV-forum distribution assets, and no email/bookmark retention loop.

---

## Part 2: The Rebuild & Growth Plan (4 Phases Tied to Crowd + Sales)

### Phase 1 — Total Theme, UX & Conversion Overhaul ("Look & Feel Like a Real EV Travel Tool")
1. **Brand & Visual System Reset:**
   - Replace `#ff8b94` pastel pink & emojis with a crisp **EV Hospitality** palette (deep slate `#0F172A`, electric emerald `#10B981`, warm surface neutrals `#F8FAFC`, high-contrast accessible buttons, clean Lucide/Feather icons, light/dark-ready CSS tokens in `app/globals.css`).
   - Add a **"Data Backed by U.S. DOE / NLR AFDC"** trust bar + clear affiliate transparency.
   - Fix footer social links (remove dead generic `twitter.com`/`facebook.com` links until real profiles exist) and add clean hub links (`/all-cities`, `/blog`, `/about`, `/disclaimer`).
2. **Hero Search + Instant Filter Bar (`/` & `/[slug]`):**
   - Put an interactive **Search & Plug Filter Bar** right in the hero on `/` (search city/hotel + filter `All`, `Tesla / NACS`, `J1772`, `DC Fast`) and replace the 3 repetitive 15-card grids with:
     - Top Trending Destinations (with verified hotel & Tesla port counts on every card),
     - Interactive **U.S. Corridor & Vacation Spotlights**,
     - Brand & Verification Guides (`Hilton`, `Marriott`, `Hyatt`, `Charger Checklist`).
3. **City Page Upgrade (`app/[slug]/page.jsx`):**
   - Add **interactive client-side filter chips** (`All`, `Tesla / NACS`, `J1772`, `DC Fast`, `4+ Ports`) + sort by **Most Chargers First**.
   - Add an **interactive Leaflet / OpenStreetMap pin map** (or toggleable List / Map view using existing `lat/lng` in `data/hotels.json`—zero paid Google Maps API key required!).
   - Upgrade hotel cards with: clear port-count badge (`6x Level 2`), connector pills, `"Map"` link, `"Booking Checklist"` quick-tip, and dual/clear booking CTA (`"Check Rates on Trip.com"` + optional Booking.com/Expedia via Travelpayouts once enabled).
4. **Full Funnel Instrumentation (`@vercel/analytics`):**
   - Track `city_search`, `plug_filter_select`, `map_pin_click`, `hotel_affiliate_click` (with `hotelSlug`, `citySlug`, `evNetwork`), and `guide_to_city_click`.

### Phase 2 — Crowd Acquisition (SEO + AEO + Community Distribution)
1. **Win Low-Competition Long-Tail Corridors & Gateways:**
   - Launch dedicated **Interstate & National Park Corridor Hubs** (`/corridors/i-95-ev-hotels`, `/corridors/i-5-ev-hotels`, `/corridors/california-coast`, `/corridors/national-park-ev-stays`) connecting cities along popular road trips.
   - Add missing high-intent EV gateway hubs (`Santa Barbara`, `Monterey`, `Lake Tahoe`, `Moab`, `Gatlinburg`, `Bar Harbor`, `Cape Cod / Hyannis`) via `npm run import:hotels`.
2. **Dominate AI Search Citations (AEO/GEO):**
   - Expand structured `FAQPage` + comparison-table guides for **Marriott EV Charging**, **Hyatt EV Charging**, and **EV Model Adapter Guides** (*Tesla NACS vs J1772 Hotel Adapters*), targeting the exact ChatGPT/Gemini/Perplexity grounding queries already appearing in GSC.
3. **Community & Viral Distribution Loops (Getting the First Real Crowd):**
   - Share genuinely useful, non-spammy EV road-trip tools/data studies on `r/electricvehicles`, `r/TeslaLounge`, `r/Rivian`, `r/roadtrip`, and Facebook EV travel groups (e.g., *"I mapped 438 U.S. hotels with DOE-verified EV chargers by port count—here are the top holiday corridors"*).
   - Add a **Shareable City / Route Link** button + **"Report Outdated Charger"** feedback flow so the community improves data accuracy and returns.

### Phase 3 — Conversion & Monetization Multiplication (Sales + Ads)
1. **Multi-Program Travelpayouts Stack:**
   - Apply inside Travelpayouts (`Programs catalog`) to **Booking.com**, **Expedia**, and **Hotels.com** alongside **Trip.com** so users can compare rates across 2+ trusted U.S. booking sites (Booking.com converts significantly higher than Trip.com for U.S. domestic hotels).
   - Enable `TRAVELPAYOUTS_API_TOKEN` in `.env.local` for official `tpx.lt` links with per-hotel `sub_id` attribution.
2. **High-Intent Gear / Adapter Upsell:**
   - Add an honest **"Don't Get Stuck at a J1772/Tesla-Only Hotel"** adapter guide/callout (NACS-to-J1772 & J1772-to-NACS adapters via Amazon Associates or partner links).
3. **Display Ads (Only After Traffic Threshold):**
   - Do **not** add AdSense early (`< 5,000–10,000` monthly sessions hurts UX & affiliate CTR for pennies). Once organic traffic crosses `10k+` monthly sessions, apply to **Mediavine Journey** (10k sessions) / Raptive / AdSense on `/blog/*` informational guides first while keeping city booking grids ad-light to protect affiliate commissions.

### Phase 4 — Domain & Authority Moat
1. Connect a custom `.com` domain (`evstayfinder.com` or similar) on Vercel with `301` redirect from `evstayfinder.vercel.app` and re-verify in GSC.
2. Submit `/sitemap.xml` and request indexing on top-20 priority URLs in GSC after the redesign ships.
3. Measure weekly via `/pulse` and `/standup` (`LIVE_GSC` clicks + Travelpayouts `sub_id` reports + Vercel Analytics outbound clicks).
