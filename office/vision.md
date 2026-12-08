# EV Stay Finder — Growth Vision & Guardrails

## 1. Niche & Product
- **Product:** EV Stay Finder (`https://evstayfinder.vercel.app`) — a curated U.S. directory and travel guide helping electric vehicle and Tesla drivers discover hotels with verified EV charging across major U.S. cities.
- **Content Engine:** Automated NLR/AFDC + CSV directory (`data/cities.json`, `data/hotels.json`, `284` verified hotels across `20` cities) + Travelpayouts/Trip.com affiliate links + Wisp CMS (`/blog`, `/blog/[slug]`).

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
1. **Organic Entry:** Google Search / AI Citation -> City landing page (`/<city>` or `/<prefix>-<city>`) or Blog guide (`/blog/[slug]`).
2. **Consideration:** User compares verified EV charger types/ports and hotel locations; blog readers click internal links to city pages.
3. **Conversion (North Star):** Outbound Travelpayouts/Trip.com affiliate booking click (`"Check Rates"` links with `rel="nofollow sponsored noopener noreferrer"`).

## 4. Product Wishlist (Requires `"CRITICAL PRODUCT OVERRIDE"` — Do Not Touch in Standard Standups)
- Build a real `/search` route or interactive map/filter UI across `data/hotels.json`.
- Add verified pet-friendly hotel enrichment (via CSV or partner API) so `/pet-friendly-ev-hotels-in-<city>` pages unlock real listings.
- Upgrade affiliate links from Trip.com keyword search deep links to exact property URLs + real hotel photos if a Partner Demand API is connected.

## 5. Non-Negotiable Guardrails
- Obey `.agents/rules/COPY_AND_DATA_STANDARDS.md` (zero fabricated specs, `null` for unverified data, `noindex` on thin/filtered/empty pages).
- Obey `AGENTS.md` Directory Firewall (never edit Protected Core Product files without `"CRITICAL PRODUCT OVERRIDE"`).
- Require `STATUS: PASS` in `office/qa-reports.md` before any commit or push.
