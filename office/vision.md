# EV Stay Finder — Growth Vision & Guardrails

## 1. Niche & Product
- **Product:** EV Stay Finder (`https://evstayfinder.vercel.app`) — a curated U.S. directory and travel guide helping electric vehicle and Tesla drivers discover hotels with EV charging across major U.S. cities.
- **Content Engine:** Notion -> Contentlayer (`src/content/{city,blog,hotel}/`, 20 cities currently live) + Wisp CMS (`/blog`, `/blog/[slug]`).

## 2. Target Organic Search Queries
- **High-Intent City & Charger Stays:**
  - `hotels with EV charging in <city>` (`/hotels-with-ev-charging-in-<city>`)
  - `Tesla charger hotels in <city>` (`/tesla-charger-hotels-in-<city>`)
  - `pet friendly EV hotels in <city>` (`/pet-friendly-ev-hotels-in-<city>`)
  - `EV friendly hotels <city>` (`/<city>`)
- **Informational & Comparison Guides (`/blog/[slug]`):**
  - How to find hotels with working EV chargers
  - Hotel chain EV charging rankings (Hilton, Marriott, Hyatt, etc.)
  - EV road-trip charging etiquette, Level 2 vs. Supercharger stays, NACS/J1772 adapter guides

## 3. Monetization & Conversion Funnel
1. **Organic Entry:** Google Search / AI Citation -> City landing page (`/<city>` or `/<prefix>-<city>`) or Blog guide (`/blog/[slug]`).
2. **Consideration:** User reviews EV-friendly hotel options and city charging context; blog readers click internal links to city pages.
3. **Conversion (North Star):** Outbound affiliate booking click (`hotel_affiliate_click` on `"View Hotel"` links with `rel="nofollow sponsored noopener noreferrer"`).

## 4. Product Wishlist (Requires `"CRITICAL PRODUCT OVERRIDE"` — Do Not Touch in Standard Standups)
- Fix `contentlayer.config.js` `filePathPattern` alignment (`cities/**` vs `src/content/city/`, `hotels/**` vs `src/content/hotel/`) and populate real verified hotel records in Notion instead of test entries.
- Build a real `/search` route (currently referenced in `app/page.js` `SearchAction` JSON-LD) or remove the broken `SearchAction` target.
- Add structured charger fields (`chargerType`, `portCount`, `powerKw`, `chargingFee`, `petFriendly`) to Notion & Contentlayer schema so UI badges never rely on hardcoded assumptions.

## 5. Non-Negotiable Guardrails
- Obey `.agents/rules/COPY_AND_DATA_STANDARDS.md` (zero fabricated specs, `null` for unverified data, `noindex` on thin/filtered/empty pages).
- Obey `AGENTS.md` Directory Firewall (never edit Protected Core Product files without `"CRITICAL PRODUCT OVERRIDE"`).
- Require `STATUS: PASS` in `office/qa-reports.md` before any commit or push.
