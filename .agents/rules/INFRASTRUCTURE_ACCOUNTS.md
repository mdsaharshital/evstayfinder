# Infrastructure & Accounts Reference (Non-Secret)

This file documents non-secret infrastructure, environment key names, and ownership boundaries for EV Stay Finder. **Never record passwords, API tokens, or private key contents here.**

## 1. Hosting & Primary Domain
- **Platform:** Vercel
- **Production Base URL:** `https://evstayfinder.vercel.app`
- **Git Remote:** `origin` -> `https://github.com/mdsaharshital/evstayfinder.git` (`main` branch)
- **Analytics:** Vercel Web Analytics (`@vercel/analytics` in `app/layout.js`)

## 2. Directory Data, Affiliate & Blog Integrations
- **Local Directory Store (`src/lib/directory.js`):**
  - `data/cities.json` (city metadata, US state codes, aliases, local images)
  - `data/hotels.json` (verified EV hotel listings with connector types, L2/DCFC port counts, street addresses, and affiliate links)
- **Automated Hotel Importer (`scripts/import-hotels.ts`):**
  - **NLR / NREL AFDC API:** Queries `https://developer.nlr.gov/api/alt-fuel-stations/v1.json` (`facility_type=HOTEL`, `status=E`) using `NREL_API_KEY` from `.env.local`.
  - **CSV Drop-In:** Reads `data/inbox/*.csv` (`npm run import:csv`) using `data/inbox/hotels-template.csv` schema.
- **Affiliate Monetization (Travelpayouts / Trip.com):**
  - Project `evstayfinder` on Travelpayouts (`marker=651007`, `trs=440664`, Trip.com `p=8980`, `campaign_id=121`).
  - Configured via `AFFILIATE_LINK_TEMPLATE` and optional `TRAVELPAYOUTS_API_TOKEN` (`TRAVELPAYOUTS_TRS`, `TRAVELPAYOUTS_MARKER`) in `.env.local` so `scripts/import-hotels.ts` can auto-create official `tpx.lt` partner links with per-hotel `sub_id` tracking via `POST https://api.travelpayouts.com/links/v1/create`.
- **Wisp CMS (`src/lib/wisp.js`):**
  - Env keys in `.env`: `WISP_BLOGID`, `POSTS_PER_PAGE`
  - Powers `/blog`, `/blog/[slug]`, homepage `HomeLatestBlogs`, city `relatedBlogs`, and blog URLs in `app/sitemap.xml/route.js`.
- **Image Hosting (`next.config.mjs`):**
  - Remote allowlist: `https://imagedelivery.net`
  - Local static assets: `public/images/`

## 3. Google Search Console (GSC) Wiring
- **Site Verification:** `<meta name="google-site-verification" ...>` in `app/layout.js`.
- **API Credentials (`.env.local`, gitignored):**
  - `GSC_SITE_URL`: Verified GSC property URL (`https://evstayfinder.vercel.app/`).
  - `GSC_KEY_FILE`: `.secrets/gsc-key.json` (service account `client_email` requires Read access in Google Search Console).
- **Security Rules:**
  - `.env*`, `.secrets/`, `*-gsc*.json`, and `*gsc-key*.json` are gitignored in `.gitignore`.
  - Never print, log, or commit credential values.
