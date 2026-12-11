# EV Stay Finder — Growth Vision & Guardrails

## 1. Niche & Product
- **Product:** EV Stay Finder (`https://evstayfinder.vercel.app`) — a curated U.S. directory and travel guide helping electric vehicle and Tesla drivers discover hotels with verified EV charging across major U.S. cities.
- **Content Engine:** Automated NLR/AFDC + CSV directory (`data/cities.json`, `data/hotels.json`, `438` verified hotels across `34` cities) + Travelpayouts/Trip.com affiliate links + Wisp CMS & `data/guides.json` (`/blog`, `/blog/[slug]`).

## 2. Target Organic Search Queries
- **High-Intent City & Charger Stays:**
  - `hotels with EV charging in <city>` (`/hotels-with-ev-charging-in-<city>`)
  - `Tesla charger hotels in <city>` (`/tesla-charger-hotels-in-<city>`)
  - `pet friendly EV hotels in <city>` (`/pet-friendly-ev-hotels-in-<city>` — indexed only once pet-friendly hotels are verified)
  - `EV friendly hotels <city>` (`/<city>`)
- **Informational & Comparison Guides (`/blog/[slug]`):**
  - How to find hotels with working EV chargers
  - Hotel chain EV charging rankings (Hilton, Marriott, Hyatt, etc.)
  - EV road-trip charging etiquette, Level 2 vs. Supercharger stays, NACS/J1772 adapter guides

## 3. Monetization & Conversion Funnel
1. **Organic Entry (100% Search & AI Focus):** Google Search + AI Engines (ChatGPT, Gemini, Perplexity) -> City / Corridor / Guide landing page. *(No manual social/Reddit promo required.)*
2. **Consideration:** User filters by connector (`Tesla/NACS`, `J1772`, `DC Fast`, `4+ Ports`), checks the OpenStreetMap pin map, or reads brand/verification guides.
3. **Conversion (North Star):** Outbound affiliate booking click (`hotel_affiliate_click` via `@vercel/analytics` -> Travelpayouts / Trip.com today; **dual Booking.com + Trip.com buttons** planned once Booking.com review approves). Display ads only after `10k+` monthly sessions; optional EV adapter affiliate links deferred for later.

## 4. Operating Workflow & Active Strategy
- **Cadence:** Run `/pulse` (read-only check-in) and `/standup` → `approve` right here in chat (no extra GitHub Action cron needed).
- **Controlled A/B Test (Next Sprint):** Test **Track A (Road-trip Corridors & National Park Gateways)** vs. **Track B (Brand & Adapter AEO Guides: Marriott, Hyatt, NACS vs. J1772)** side-by-side and track 14–28d GSC + Vercel Analytics outcomes in `office/backlog.md`.

## 5. Product Wishlist (Requires `"CRITICAL PRODUCT OVERRIDE"` — Do Not Touch in Standard Standups)
- Add verified pet-friendly hotel enrichment (via CSV or partner API) so `/pet-friendly-ev-hotels-in-<city>` pages unlock real listings.
- Add Booking.com / Expedia dual booking buttons alongside Trip.com once Travelpayouts Partner programs approve.
- Upgrade affiliate links from search deep links to exact property URLs + real hotel photos if a Partner Demand API is connected.

## 6. Non-Negotiable Guardrails
- Obey `.agents/rules/COPY_AND_DATA_STANDARDS.md` (zero fabricated specs, `null` for unverified data, `noindex` on thin/filtered/empty pages).
- Obey `AGENTS.md` Directory Firewall (never edit Protected Core Product files without `"CRITICAL PRODUCT OVERRIDE"`).
- Require `STATUS: PASS` in `office/qa-reports.md` before any commit or push.
