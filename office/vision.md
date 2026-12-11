# EV Stay Finder — Growth Vision & Guardrails

## 1. Niche & Product
- **Product:** EV Stay Finder (`https://evstayfinder.vercel.app`) — a curated U.S. directory, corridor planner, and charging calculator helping electric vehicle and Tesla drivers discover hotels with verified EV charging across major U.S. cities.
- **Content Engine:** Automated NLR/AFDC + CSV directory (`data/cities.json`, `data/hotels.json`, `470` verified hotels across `40` cities), `data/corridors.json` (`3` U.S. EV corridors), `/charge-calculator`, Travelpayouts/Trip.com affiliate links, and Wisp CMS + `data/guides.json` (`/blog`, `/blog/[slug]`).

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
3. **Conversion (North Star):** Dual monetization so traffic isn't wasted during Booking.com's `1,000/mo` gate:
   - **Hotel OTA Bookings:** `hotel_affiliate_click` (`@vercel/analytics` -> Travelpayouts / Trip.com today; **dual Booking.com + Trip.com buttons** once monthly uniques hit `1,000`).
   - **EV Adapter & Portable Charger Gear (Zero Traffic Gate):** `adapter_affiliate_click` on `/charge-calculator` and adapter/chain guides (`Amazon Associates` / EV adapter partners) so loyalty travelers booking directly on Hilton/Marriott/Hyatt still convert.
   - **Display Ads:** Deferred until `10k+` monthly sessions (Mediavine Journey) to protect UX and affiliate conversion.

## 4. Operating Workflow & Active Strategy
- **Cadence:** Run `/pulse` (read-only check-in) and `/standup` → `approve` right here in chat, synced directly with `office/one-month-plan.md` (`Build #1`–`#6`).
- **Controlled A/B Test (Pending 14–28d Evaluation):** Track **Track A (Road-trip Corridors & 6 National Park Gateways)** vs. **Track B (Marriott, Hyatt & NACS/J1772 AEO Guides + `/charge-calculator`)** side-by-side in `office/backlog.md` and scale the winner in `Build #3`.

## 5. Product Wishlist (Requires `"CRITICAL PRODUCT OVERRIDE"` — Do Not Touch in Standard Standups)
- Add verified pet-friendly hotel enrichment (via CSV or partner API) so `/pet-friendly-ev-hotels-in-<city>` pages unlock real listings.
- Add Booking.com / Expedia dual booking buttons alongside Trip.com once Travelpayouts Partner programs approve.
- Upgrade affiliate links from search deep links to exact property URLs + real hotel photos if a Partner Demand API is connected.

## 6. Non-Negotiable Guardrails
- Obey `.agents/rules/COPY_AND_DATA_STANDARDS.md` (zero fabricated specs, `null` for unverified data, `noindex` on thin/filtered/empty pages).
- Obey `AGENTS.md` Directory Firewall (never edit Protected Core Product files without `"CRITICAL PRODUCT OVERRIDE"`).
- Require `STATUS: PASS` in `office/qa-reports.md` before any commit or push.
