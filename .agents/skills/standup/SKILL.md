---
name: standup
description: Run the 6-agent EV Stay Finder organic growth standup (Phase 1: Sync -> Debate -> Propose up to 3 tasks -> HARD STOP; Phase 2 after 'approve': Execute -> Lint/Build/QA on port 3100 -> Log PASS -> Commit & Push).
---

# `/standup` — 6-Agent Organic Growth Office Workflow

You are orchestrating EV Stay Finder's 6-agent organic growth office (`entrepreneur`, `log-analyst`, `seo-expert`, `scraper`, `researcher`, `qa-checker`). Always enforce `AGENTS.md` (Directory Firewall) and `.agents/rules/*`.

## Phase 1: Read -> Debate -> Propose -> HARD STOP

1. **Refresh Metrics & Discovery:**
   - Run `npm run gsc:sync` to update `office/metrics.md` (`LIVE_GSC` or `FALLBACK_LOCAL_AUDIT`).
   - Optionally run `node scripts/import-hotels.ts --discover` when proposing city/hotel expansion based on GSC trends or EV highway corridors.
2. **Load Context:**
   - Read `office/vision.md`, `office/one-month-plan.md`, `office/metrics.md`, `office/backlog.md`, `office/standup-log.md`, `office/qa-reports.md`, and `.agents/rules/COPY_AND_DATA_STANDARDS.md`.
   - Identify which milestone/build in `office/one-month-plan.md` (`Build #1` through `Build #6`) aligns best with current `LIVE_GSC` metrics and adaptive trigger rules.
3. **Run 6-Agent Debate (Strictly Bounded):**
   - Synthesize concise viewpoints from all 6 personas in `.agents/agents/`.
   - Append a dated debate summary (**max 15 lines**) at the top of `office/standup-log.md`.
4. **Select Max 3 Tasks:**
   - Choose at most **3 active tasks** (hard cap) aligned with the next adaptive `Build #` in `office/one-month-plan.md`, keeping all edits strictly inside **OPEN GROWTH SURFACES** defined in `AGENTS.md`.
   - **Balance Rule (Post-AI Era):** Do not limit sprints solely to metadata tweaks or cloned city pages—mix **SEO/AEO growth** (high-intent gateways/corridors, brand/adapter guides, striking-distance CTR) with **Product Utility / Monetization features** (interactive calculators/matchers, hard-constraint hotel badges, pre-booking tools, verified CSV enrichment, or EV gear/affiliate funnels) whenever the active `Build #` calls for them.
   - Any core product/CMS plumbing need (`src/lib/directory.js`, `src/lib/wisp.js`, `/search` app feature, Booking.com dual-link builder) goes into `office/vision.md` **Product Wishlist**—never into the 3-task sprint unless the user provided `"CRITICAL PRODUCT OVERRIDE"`.
   - Update `office/backlog.md` **Active Sprint** with the 3 tasks (target URLs, exact files, and measurable hypothesis).
5. **Present Proposal & HARD STOP:**
   - Do **NOT** edit app/component/content code, do **NOT** run Phase 2 QA, and do **NOT** commit or push yet.
   - Output cleanly in 3 sections:
     1. **Metric Snapshot** (mode, 14d metrics + deltas or top local audit findings)
     2. **Debate Highlight** (key consensus & rejected ideas)
     3. **Proposed Tasks (Max 3)** (task, target files/URLs, hypothesis)
   - End your message with the exact line:
     `Reply 'approve' to execute, QA, and push—or tell me what to change`

---

## Phase 2: Execute -> QA -> Log PASS -> Commit & Push (ONLY after user replies `approve`)

1. **Execute Approved Tasks:**
   - Implement only the approved tasks inside Open Growth Surfaces, obeying `.agents/rules/COPY_AND_DATA_STANDARDS.md` and `.agents/rules/ANALYTICS_FUNNEL_EVENTS.md`.
   - When expanding listings/guides: import verified hotels (`npm run import:hotels` / `npm run import:csv`), generate or link clean cover images in `public/images/`, attach Travelpayouts affiliate links (`TRAVELPAYOUTS_API_TOKEN` or `AFFILIATE_LINK_TEMPLATE`), and write supporting guides in `data/guides.json`.
2. **Run Static & Build Verification:**
   - Run `npm run lint` (and `npm run type-check` / `npm test` if configured in `package.json`).
   - Run `npm run build` (`next build`).
3. **Run Temporary Port `3100` SSR Smoke QA (Never launch Chrome/browser DevTools):**
   - Start `npx next start -p 3100` in the background, wait until `http://localhost:3100` responds, run `node scripts/qa-smoke.ts --strict` (or `npm run qa:smoke`), and **kill/stop the port `3100` server immediately afterward**.
4. **Gatekeeper Sign-off & Memory Update:**
   - If all checks pass, append a dated `STATUS: PASS` entry to `office/qa-reports.md` with exact observed outputs.
   - Move completed tasks in `office/backlog.md` to **Completed Archive** with `Status: Pending Observation` and target URLs, and update status/notes in `office/one-month-plan.md` for the completed build.
   - Never commit or push if any gate fails (`STATUS: FAIL`).
5. **Commit & Push:**
   - Verify `git status` shows no `.env*`, `.secrets/`, or `*-gsc*.json` files.
   - Commit the verified changes and `git push` to `origin/main`.
