export const revalidate = 3600;

import { allCities, allGuides, allHotels, isTeslaHotel } from "src/lib/directory";
import { getWispPosts } from "src/lib/wisp";
import HomeFAQSection from "component/HomeFAQSection";
import HomeSearchHero from "component/HomeSearchHero";
import CityCardGridSection from "component/CityCardGridSection";
import ViewAllCitiesLink from "component/ViewAllCitiesLink";
import Link from "next/link";
import HomeLatestBlogs from "component/HomeLatestBlogs";

export const metadata = {
  title:
    "EV-Friendly Hotels in the USA | 430+ Tesla & EV Charging Hotels",
  description:
    "Compare 430+ verified EV-friendly hotels across 34 U.S. cities. Find Tesla Destination & J1772 hotel chargers, compare hotel brands, and check rates.",
  keywords: [
    "EV hotels USA",
    "Tesla charger hotels",
    "hotels with EV charging",
    "best hotel chains for EV charging",
    "EV-friendly hotels",
    "winter EV road trip hotels",
    "electric vehicle hotel directory",
    "EV stay finder",
  ],
  openGraph: {
    title: "EV-Friendly Hotels in the USA | Tesla & EV Charger Hotels",
    description:
      "Discover 430+ EV-friendly hotels across 34 U.S. cities with Tesla and J1772 charging stations.",
    url: "https://evstayfinder.vercel.app",
    siteName: "EV Stay Finder",
    images: [
      {
        url: "https://evstayfinder.vercel.app/images/evstayfinder.png",
        width: 1200,
        height: 630,
        alt: "EV Charging Hotel Map USA",
      },
    ],
    type: "website",
  },
  alternates: {
    canonical: "https://evstayfinder.vercel.app",
  },
};

export default async function HomePage() {
  const hotelCounts = {};
  const teslaCounts = {};
  for (const h of allHotels) {
    hotelCounts[h.citySlug] = (hotelCounts[h.citySlug] || 0) + 1;
    if (isTeslaHotel(h)) {
      teslaCounts[h.citySlug] = (teslaCounts[h.citySlug] || 0) + 1;
    }
  }

  const rankedCities = [...allCities].sort(
    (a, b) => (hotelCounts[b.slug] || 0) - (hotelCounts[a.slug] || 0)
  );

  const teslaCities = rankedCities.slice(0, 10);
  const vacationSlugs = new Set([
    "key-west",
    "vail",
    "palm-springs",
    "santa-barbara",
    "sedona",
    "naples",
    "tampa",
    "savannah",
    "charleston",
    "asheville",
  ]);
  const vacationCities = allCities.filter((c) => vacationSlugs.has(c.slug));

  const wispPosts = await getWispPosts(3);
  const latestBlogs = [...allGuides, ...wispPosts].slice(0, 3);

  const schemaOrgMarkup = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "EV Stay Finder",
    url: "https://evstayfinder.vercel.app",
    description:
      "Find and compare EV-friendly hotels with Tesla and electric vehicle charging stations in 34 cities across the U.S.",
    publisher: {
      "@type": "Organization",
      name: "EV Stay Finder",
      url: "https://evstayfinder.vercel.app",
      logo: {
        "@type": "ImageObject",
        url: "https://evstayfinder.vercel.app/images/evstayfinder.png",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgMarkup) }}
      />
      <main
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14"
        role="main"
        aria-label="Homepage featuring EV friendly hotels in US cities"
      >
        <HomeSearchHero cities={allCities} hotels={allHotels} />

        <CityCardGridSection
          title="Top Tesla & NACS Hotel Hubs"
          subtitle="Highest concentration of open DOE/NLR AFDC-verified hotel chargers by city."
          slugPrefix="tesla-charger-hotels-in"
          cities={teslaCities}
          hotelCounts={hotelCounts}
          teslaCounts={teslaCounts}
        />

        <CityCardGridSection
          title="Winter Sun & Ski EV Getaways"
          subtitle="Seasonal coastal, desert, and mountain destinations with overnight Level 2 hotel charging."
          slugPrefix="hotels-with-ev-charging-in"
          cities={vacationCities}
          hotelCounts={hotelCounts}
          teslaCounts={teslaCounts}
        />

        <section
          aria-label="View all cities with EV friendly hotels"
          className="text-center"
        >
          <ViewAllCitiesLink
            cityCount={allCities.length}
            hotelCount={allHotels.length}
          />
        </section>

        <section
          aria-labelledby="brand-comparison-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4"
        >
          <h2
            id="brand-comparison-heading"
            className="text-2xl font-bold text-slate-900"
          >
            Hotel Parent Brands &amp; Booking Sites for EV Charging
          </h2>
          <p className="text-slate-600">
            Comparing Hilton, Marriott, Hyatt, IHG, Best Western, or booking
            websites for an extended stay, business trip, family vacation, or
            budget road trip? Check plug types, reservation policies, and on-site
            verification steps before you book.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <Link
              href="/blog/best-hotel-chains-for-ev-charging-usa"
              className="rounded-xl bg-slate-50 border border-slate-200 p-4 hover:border-emerald-500 hover:bg-emerald-50/40 transition"
            >
              <h3 className="font-semibold text-slate-900">
                Best Hotel Brands for EV Charging (Pros &amp; Cons)
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Compare Hilton, Marriott, Hyatt, IHG, and Choice by travel
                style.
              </p>
            </Link>
            <Link
              href="/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs"
              className="rounded-xl bg-slate-50 border border-slate-200 p-4 hover:border-emerald-500 hover:bg-emerald-50/40 transition"
            >
              <h3 className="font-semibold text-slate-900">
                Hilton EV Charging: Check, Reserve &amp; Plugs
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Does Hilton have EV chargers everywhere? Filter steps, Tesla
                Universal plugs, and reservation rules.
              </p>
            </Link>
            <Link
              href="/blog/how-to-filter-and-verify-hotel-ev-chargers"
              className="rounded-xl bg-slate-50 border border-slate-200 p-4 hover:border-emerald-500 hover:bg-emerald-50/40 transition"
            >
              <h3 className="font-semibold text-slate-900">
                Filter &amp; Verify On-Site Hotel Chargers
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Avoid broken, valet-locked, or paid-only chargers with a 5-step
                pre-booking check.
              </p>
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="corridors-heading"
          className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-emerald-950 p-6 sm:p-8 text-white shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Route &amp; Gateway Planner
              </span>
              <h2 id="corridors-heading" className="text-2xl font-bold mt-1">
                U.S. EV Road-Trip &amp; National Park Corridors
              </h2>
            </div>
            <Link
              href="/corridors"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              Explore All Corridors →
            </Link>
          </div>
          <p className="text-sm text-slate-300 max-w-3xl">
            Link stop-by-stop overnight hotel chargers along Highway 1, I-95, and
            Mountain West National Park gateways including Bar Harbor, Moab,
            Jackson Hole, Monterey, South Lake Tahoe, and St. Augustine.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <Link
              href="/corridors/pacific-coast-i5"
              className="rounded-xl bg-white/10 p-4 hover:bg-white/15 transition"
            >
              <p className="font-semibold text-white">
                Pacific Coast Highway &amp; I-5
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Seattle → Portland → Tahoe → Monterey → LA → San Diego
              </p>
            </Link>
            <Link
              href="/corridors/east-coast-i95"
              className="rounded-xl bg-white/10 p-4 hover:bg-white/15 transition"
            >
              <p className="font-semibold text-white">
                East Coast I-95 &amp; Atlantic
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Bar Harbor → Boston → NYC → D.C. → Savannah → St. Augustine →
                Miami
              </p>
            </Link>
            <Link
              href="/corridors/mountain-west-national-parks"
              className="rounded-xl bg-white/10 p-4 hover:bg-white/15 transition"
            >
              <p className="font-semibold text-white">
                Mountain West &amp; National Parks
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Jackson → Salt Lake City → Moab → Vail → Denver → Flagstaff →
                Sedona
              </p>
            </Link>
          </div>
        </section>

        <HomeLatestBlogs latestBlogs={latestBlogs} />
        <HomeFAQSection />
      </main>
    </>
  );
}
