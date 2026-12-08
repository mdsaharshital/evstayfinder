# Infrastructure & Accounts Reference (Non-Secret)

This file documents non-secret infrastructure, environment key names, and ownership boundaries for EV Stay Finder. **Never record passwords, API tokens, or private key contents here.**

## 1. Hosting & Primary Domain
- **Platform:** Vercel
- **Production Base URL:** `https://evstayfinder.vercel.app`
- **Git Remote:** `origin` -> `https://github.com/mdsaharshital/evstayfinder.git` (`main` branch)
- **Analytics:** Vercel Web Analytics (`@vercel/analytics` in `app/layout.js`)

## 2. Content & Media Integrations
- **Notion CMS Sync (`sync-notion.js`):**
  - Env keys in `.env`: `NOTION_TOKEN`, `NOTION_CITY_DB_ID`, `NOTION_BLOG_DB_ID`, `NOTION_HOTEL_DB_ID`
  - Syncs into `src/content/city/`, `src/content/blog/`, `src/content/hotel/`
  - **Caveat:** `npm run build` runs `npm run sync`, which cleans `src/content/{city,blog,hotel}/*.md` and overwrites from Notion. Use `npm run content && npx next build` when verifying local code/content changes without overwriting from Notion.
- **Contentlayer (`contentlayer.config.js`):**
  - Compiles Markdown from `src/content/` into `.contentlayer/generated/` (`allCities`, `allBlogs`, `allHotels`).
- **Wisp CMS (`src/lib/wisp.js`):**
  - Env keys in `.env`: `WISP_BLOGID`, `POSTS_PER_PAGE`
  - Powers `/blog`, `/blog/[slug]`, and blog URLs in `app/sitemap.xml/route.js`.
- **Image Hosting (`next.config.mjs`):**
  - Remote allowlist: `https://imagedelivery.net`
  - Local static assets: `public/images/`

## 3. Google Search Console (GSC) Wiring
- **Site Verification:** `<meta name="google-site-verification" ...>` in `app/layout.js`.
- **API Credentials (`.env.local`, gitignored):**
  - `GSC_SITE_URL`: Verified GSC property URL (e.g., `https://evstayfinder.vercel.app/` or `sc-domain:evstayfinder.vercel.app`).
  - `GSC_KEY_FILE`: Path to Google Cloud Service Account JSON key (e.g., `.secrets/gsc-key.json`), whose `client_email` must be granted Read access in Google Search Console.
- **Security Rules:**
  - `.env*`, `.secrets/`, `*-gsc*.json`, and `*gsc-key*.json` are gitignored in `.gitignore`.
  - Never print, log, or commit credential values. `scripts/gsc-sync.ts` must only read `.env.local` and `GSC_KEY_FILE` at runtime in memory and degrade gracefully to `FALLBACK_LOCAL_AUDIT` if absent.
