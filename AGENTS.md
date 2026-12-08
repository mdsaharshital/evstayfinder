# EV Stay Finder — Engineering & Organic Growth Office Instructions

## 1. Project & Stack Overview

- **Product:** EV Stay Finder (`EVStayFinder`) — programmatic U.S. directory & travel guide helping EV and Tesla drivers find hotels with verified EV charging.
- **Live URL:** `https://evstayfinder.vercel.app`
- **Framework:** Next.js `^15.3.8` (App Router in `app/`), React `^19.0.0`, JavaScript (`jsconfig.json`; no `tsconfig.json`).
- **Styling:** Tailwind CSS `^4` (`@tailwindcss/postcss`, `@tailwindcss/typography`) in `app/globals.css`.
- **Content & Data Sources:**
  - **Contentlayer** (`contentlayer` / `next-contentlayer` `^0.3.4`, configured in `contentlayer.config.js`) reading Markdown from `src/content/`.
  - **Notion Sync** (`sync-notion.js` via `@kodaps/notion-parse`) syncing `City`, `Blog`, and `Hotel` databases into `src/content/{city,blog,hotel}/`.
  - **Wisp CMS** (`@wisp-cms/client` via `src/lib/wisp.js`) powering `/blog`, `/blog/[slug]`, and blog entries in `/sitemap.xml`.
- **Analytics & SEO:** `@vercel/analytics` in `app/layout.js`; `next-seo` installed; JSON-LD structured data in `app/layout.js`, `app/page.js`, `app/[slug]/page.jsx`, `app/all-cities/page.jsx`, `app/blog/page.jsx`, `app/blog/[slug]/page.jsx`, `component/CityCardGridSection.jsx`, and `component/HomeLatestBlogs.jsx`.
- **Package Manager:** `npm` (`package-lock.json`).
- **Runtime:** Node.js `v24.20.0+` (supports native TypeScript execution for `scripts/*.ts` with zero extra runtime dependencies).

---

## 2. Canonical Commands (`npm run`)

| Purpose | Command | Notes |
| --- | --- | --- |
| Dev server | `npm run dev` | `next dev --turbopack` |
| Static lint check | `npm run lint` | `next lint` (primary static check; no `type-check` or `test` script exists in `package.json` yet) |
| Type-check / Test | *(not yet configured)* | Repo is JS (`jsconfig.json`); if `type-check` or `test` scripts are added to `package.json` later, run `npm run type-check` and `npm test` |
| Contentlayer build | `npm run content` | `contentlayer build` |
| Full production build | `npm run build` | `npm run sync && npm run content && next build` (runs `sync-notion.js`, which requires live Notion env vars and overwrites `src/content/`) |
| Local build (without Notion re-sync) | `npm run content && npx next build` | Safe local build verifying Contentlayer + Next.js App Router compilation without overwriting local markdown |
| Production server | `npm run start` | `next start` (for QA smoke check, bind temporary server on port `3100`: `npx next start -p 3100`) |
| GSC + local audit sync | `npm run gsc:sync` | `node scripts/gsc-sync.ts` — writes `office/metrics.md` (`LIVE_GSC` or `FALLBACK_LOCAL_AUDIT`) |
| SSR Smoke QA | `npm run qa:smoke` | `node scripts/qa-smoke.ts` — checks `http://localhost:3100` HTTP status, soft-404s, metadata, canonicals, `<h1>`, `noindex`, and JSON-LD |

---

## 3. Directory Firewall (Strict Boundaries)

### OPEN GROWTH SURFACES (Full Creative & Code Freedom)
Agents executing approved `/standup` tasks may freely read, create, and edit within these surfaces, provided all `.agents/rules/*` standards are met:
- **Public marketing & SEO landing pages:**
  - `app/page.js`
  - `app/[slug]/page.jsx` (city pages `/<city>` and themed prefix pages `/tesla-charger-hotels-in-<city>`, `/hotels-with-ev-charging-in-<city>`, `/pet-friendly-ev-hotels-in-<city>`)
  - `app/all-cities/page.jsx`
  - `app/about/page.jsx`
  - `app/contact/page.jsx`
  - `app/(additionals)/disclaimer/page.jsx`, `app/(additionals)/privacy/page.jsx`, `app/(additionals)/terms/page.jsx`, `app/(additionals)/tags/page.jsx`
  - `component/*` (`Navbar.jsx`, `Footer.jsx`, `CityCardGridSection.jsx`, `HomeFAQSection.jsx`, `HomeLatestBlogs.jsx`, `ViewAllCitiesLink.jsx`, `BlogStructuredData.jsx`, plus new growth/UI components)
- **Blog, guides & content assets:**
  - `app/blog/page.jsx`, `app/blog/[slug]/page.jsx`
  - `src/content/blog/`, `src/content/city/`, `src/content/hotel/` *(Note: `npm run sync` cleans and re-writes `src/content/{city,blog,hotel}` from Notion—do not make unbacked content edits here without updating Notion or documenting a local content rule)*
  - `public/images/`
- **Crawl, indexing & AI discovery surfaces:**
  - `app/sitemap.xml/route.js`
  - `public/robots.txt`
  - `public/llms.txt` (or `app/llms.txt/route.js`)
- **Growth scripts & persistent memory:**
  - `scripts/` (`gsc-sync.ts`, `qa-smoke.ts`, audit/verification utilities)
  - `office/` (`vision.md`, `metrics.md`, `standup-log.md`, `backlog.md`, `qa-reports.md`)

### PROTECTED CORE PRODUCT (Strictly Forbidden without `"CRITICAL PRODUCT OVERRIDE"`)
Do **NOT** modify, weaken, or bypass any of the following unless the user explicitly writes `"CRITICAL PRODUCT OVERRIDE"` in the prompt:
- **Authentication, user accounts, dashboards, billing/payments, core app APIs, database migrations/RLS, and `middleware.js` / `proxy.js`** (any existing or future files under `app/api/`, `app/dashboard/`, `app/auth/`, `middleware*`, `proxy*`, `supabase/`, `prisma/`, etc.)
- **Core CMS, build & root analytics/verification plumbing:**
  - `sync-notion.js`, `contentlayer.config.js`, `src/lib/wisp.js`, `next.config.mjs`, `package.json` dependency graph
  - `app/layout.js` site-wide `<Analytics />` and `google-site-verification` meta tag
- **Secrets & credentials:**
  - `.env`, `.env.local`, `.secrets/` — never read secret values into output, never print tokens/private keys, never commit to git.

---

## 4. On-Demand 6-Agent Organic Growth Office

### Rules (Mandatory for All Agents)
- `.agents/rules/COPY_AND_DATA_STANDARDS.md` — Zero fabricated hotel/charger specs, `null` for unverified fields, `noindex` on thin/filtered/empty pages, honest affiliate disclosure.
- `.agents/rules/ANALYTICS_FUNNEL_EVENTS.md` — Vercel Analytics funnel instrumentation & affiliate outbound attribution standards.
- `.agents/rules/INFRASTRUCTURE_ACCOUNTS.md` — Non-secret reference for domain, hosting, Notion, Wisp CMS, Vercel Analytics, and GSC service account wiring.

### 6 Specialist Personas (`.agents/agents/`)
1. `entrepreneur.md` — Founder/PM: affiliate conversion, monetization, prioritization, and Product Wishlist guardrails.
2. `log-analyst.md` — Search Console & telemetry analyst: reads `office/metrics.md` deltas, CTR leaks, striking-distance queries, cannibalization.
3. `seo-expert.md` — Technical & programmatic SEO lead: metadata, canonicals, JSON-LD, sitemap/robots/llms hygiene, thin-page `noindex`.
4. `scraper.md` — Content & data integrity engineer: audits `src/content/`, `contentlayer.config.js`, Wisp CMS posts, Notion sync schema, and `affiliateLink` validity.
5. `researcher.md` — Market & SERP opportunity scout: EV corridor demand, hotel chain EV programs, programmatic city/tag expansion opportunities.
6. `qa-checker.md` — Release gatekeeper: runs static checks, production build, and `scripts/qa-smoke.ts` against `http://localhost:3100`; logs `STATUS: PASS` in `office/qa-reports.md` before any commit/push.

### Persistent Memory (`office/`)
- `office/vision.md` — Niche definition, target queries, conversion funnel, Product Wishlist, and guardrails.
- `office/metrics.md` — Latest output of `npm run gsc:sync` (`LIVE_GSC` or `FALLBACK_LOCAL_AUDIT`).
- `office/standup-log.md` — Concise dated 6-agent debate logs (max 15 lines per standup).
- `office/backlog.md` — Hard cap of 3 active tasks per standup, plus Completed Archive (`Pending Observation`) and Candidate Backlog.
- `office/qa-reports.md` — Gatekeeper verification log; `STATUS: PASS` required before commit/push.

### Workflows (`.agents/skills/`)
- **`/standup`** (`.agents/skills/standup/SKILL.md`):
  - **Phase 1:** Run `npm run gsc:sync` -> read `office/*` -> 6-agent debate (<= 15 lines in `office/standup-log.md`) -> select max 3 tasks into `office/backlog.md` -> present Metric Snapshot, Debate Highlight, and Proposed Tasks -> **HARD STOP** at `Reply 'approve' to execute, QA, and push—or tell me what to change`.
  - **Phase 2 (only after `approve`):** Execute the 3 tasks inside Open Growth Surfaces -> run `npm run lint` (and `type-check` / `test` if configured), `npm run content && npx next build` (or `npm run build`), and `npm run qa:smoke` against temporary `http://localhost:3100` -> log `STATUS: PASS` in `office/qa-reports.md` -> commit & `git push`.
- **`/pulse`** (`.agents/skills/pulse/SKILL.md`):
  - Strictly **read-only** daily check-in: runs `npm run gsc:sync`, inspects `office/metrics.md` deltas, `Pending Observation` URLs in `office/backlog.md`, and `office/qa-reports.md`, and outputs **Search Console Pulse**, **Shipped URL Watchlist**, **Top Opportunity Right Now**, and **Verdict (`RUN /standup` or `HOLD`)**. Never edits app code, `office/backlog.md`, or git.
