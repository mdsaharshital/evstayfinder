# Copy and Data Standards — EV Stay Finder

Every page, component, markdown document, and schema object shipped by the growth office must obey these rules without exception.

## 1. Zero Fabricated Hotel or Charger Claims
- **Never invent charger specs:** Do not claim Level 2 vs. DC Fast Charging, kW output (e.g., `11 kW`, `150 kW`), NACS/J1772/CCS plug counts, Tesla Supercharger vs. Destination Charger status, "free charging", parking fees, or pet fees unless explicitly verified in the underlying Notion/Contentlayer record.
- **Use `null` for unverified fields:** Missing numeric or categorical attributes (`chargerType`, `powerKw`, `portCount`, `chargingFee`, `petFriendly`, `rating`, `latitude`, `longitude`) must remain `null` or omitted from UI/JSON-LD rather than hardcoded as defaults.
- **No blanket hardcoded badges:** Do not render `Free Wifi`, `Pet Friendly`, or `Tesla Supercharger` badges across all hotel cards in `app/[slug]/page.jsx` unless backed by hotel-level fields/tags.
- **No fabricated reviews or testimonials:** Never invent guest counts, star ratings, or "tested in 2025" claims not supported by real editorial content.

## 2. Placeholder & Off-Niche Hygiene
- **Zero placeholder strings in production:** Remove or replace placeholder artifacts before shipping:
  - `Author Name` in `component/HomeLatestBlogs.jsx`
  - Placeholder phone/address (`+1 800-123-4567`, `123 EV Road, San Francisco, CA 94103`) in `app/contact/page.jsx`
  - `undefined` markdown body strings from Notion sync (`src/content/**/*.md`)
  - Test/off-niche entries in `src/content/hotel/` (`best-coffee-shops-portland`, `summer-festival-highlights-seattle`, `ultimate-guide-digital-marketing-2025`) and dummy `affiliateLink` URLs (`https://payglance310.vercel.app/`)
- **Image integrity:** Every `image.src` referenced in `app/` or `src/content/` must resolve to an existing file in `public/` or an allowed `next.config.mjs` remote pattern (`imagedelivery.net`). No dead `/images/about-ev-stay-finder.jpg` or `placehold.co` URLs in production.

## 3. Thin, Filtered & Empty Page Indexing Policy
- **`noindex` required on thin/filtered/empty routes:**
  - Any parameterized filter view (e.g., `/blog?tag=...`) must emit `robots: { index: false, follow: true }` (or canonicalize cleanly without indexing thin tag permutations).
  - `/tags` (`app/(additionals)/tags/page.jsx`) must either be populated with real value or emit `noindex, follow` (never ship an empty 0-byte page in production).
  - Programmatic `/<city>` or `/<prefix>-<city>` pages (`tesla-charger-hotels-in-*`, `hotels-with-ev-charging-in-*`, `pet-friendly-ev-hotels-in-*`) with **0 verified hotels** must either emit `noindex, follow` and be excluded from `app/sitemap.xml/route.js`, or carry substantial verified city charging/editorial utility before being indexed.
- **Real HTTP 404s only:** Unknown slugs under `/[slug]` and `/blog/[slug]` must call `notFound()` and return HTTP `404` (never soft-404 `200`).

## 4. Affiliate & Legal Disclosure Standards
- Every outbound hotel booking/affiliate `<Link>` or `<a>` must keep `rel="nofollow sponsored noopener noreferrer"` and `target="_blank"`.
- Maintain accurate affiliate disclosure links pointing to `/disclaimer`, `/privacy`, and `/terms`.
