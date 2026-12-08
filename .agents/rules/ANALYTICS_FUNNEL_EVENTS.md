# Analytics & Funnel Events — EV Stay Finder

Telemetry must measure real user intent and affiliate monetization without collecting PII or firing synthetic events.

## 1. Instrumentation Stack
- **Provider:** `@vercel/analytics` (`<Analytics />` mounted in `app/layout.js` — Protected Core Product).
- **Client Events:** Import `{ track } from "@vercel/analytics"` inside `"use client"` components only when instrumenting genuine user interactions.

## 2. Core Conversion Funnel
1. **Landing & Discovery**
   - Entry pages: `/` (`app/page.js`), `/<city>` and `/<prefix>-<city>` (`app/[slug]/page.jsx`), `/all-cities`, `/blog`, `/blog/[slug]`.
   - Navigation interactions:
     - `nav_city_select`: `{ prefix, citySlug }` when clicking a city inside `component/Navbar.jsx` dropdowns.
     - `city_card_click`: `{ prefix, citySlug, source: "home_grid" | "all_cities" }`.
2. **Directory & Editorial Engagement**
   - `related_blog_click`: `{ citySlug, blogSlug }` from city landing pages (`app/[slug]/page.jsx`).
   - `faq_toggle`: `{ questionIndex, page }` on `component/HomeFAQSection.jsx`.
   - `blog_cta_click`: `{ blogSlug, destination }` on `app/blog/[slug]/page.jsx`.
3. **Monetization / North-Star Outbound Action**
   - `hotel_affiliate_click`: `{ hotelSlug, citySlug, prefix, destinationHost }` when a user clicks `"View Hotel"` in `app/[slug]/page.jsx`.
   - Never include full affiliate query tokens, user IDs, emails, or IP addresses in event properties.

## 3. Guardrails
- Never fire `track()` inside `useEffect` on mount to inflate click metrics.
- Ensure every `track()` payload uses flat primitives (`string`, `number`, `boolean`, `null`) compatible with Vercel Analytics limits.
- Verify no console errors or hydration mismatches are introduced when adding client wrappers around outbound links.
