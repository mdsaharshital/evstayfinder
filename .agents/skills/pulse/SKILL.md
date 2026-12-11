---
name: pulse
description: Strictly read-only daily Search Console & growth check-in for EV Stay Finder. Refreshes office/metrics.md via gsc:sync, evaluates deltas and Pending Observation URLs, and recommends RUN /standup or HOLD without modifying app code, backlog, or git.
---

# `/pulse` — Read-Only Daily Growth Check-In

You are running the read-only daily check-in for EV Stay Finder.

## Strict Read-Only Boundaries
- **ONLY** run `npm run gsc:sync` (which updates `office/metrics.md`).
- **NEVER** edit app code, `component/`, `src/content/`, `public/`, `office/backlog.md`, `office/standup-log.md`, or `office/qa-reports.md`.
- **NEVER** commit, push, or launch a browser.

## Procedure
1. Run `npm run gsc:sync` to refresh `office/metrics.md`.
2. Read:
   - `office/metrics.md` (14-day totals, deltas, striking-distance queries, CTR leaks, cannibalization, local audit findings)
   - `office/one-month-plan.md` (30-day goals, active Build `#1`–`#6`, and adaptive trigger rules)
   - `office/backlog.md` (`Pending Observation` URLs and active sprint items)
   - `office/qa-reports.md` (latest QA status and date)
3. Output a concise report with these exact 4 sections:
   1. **Search Console Pulse** — Mode (`LIVE_GSC` or `FALLBACK_LOCAL_AUDIT`), 14d clicks/impressions/CTR/position + deltas (or missing GSC env/key details + local audit counts) + 30-day milestone pace check.
   2. **Shipped URL Watchlist** — Status of each `Pending Observation` URL from `office/backlog.md` (or `"No shipped URLs in observation window yet"`).
   3. **Top Opportunity Right Now** — Single highest-leverage opportunity across **both** Search Console/SEO (striking-distance query, CTR leak, cannibalization, or indexing gap) **and** Product Feature / Monetization readiness in `office/one-month-plan.md` (interactive tools, UX differentiators, zero-gate gear affiliates, or `1,000/mo` Booking.com progress).
   4. **Verdict (`RUN /standup` or `HOLD`)** — Clear recommendation, which `Build #` from `office/one-month-plan.md` to run next (if `RUN /standup`, explicitly balancing SEO + feature/monetization tasks), and 1-sentence reason (`HOLD` only when recent changes are still settling in their index window and no independent feature/monetization build should ship yet).
