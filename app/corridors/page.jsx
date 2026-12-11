import Link from "next/link";
import corridors from "data/corridors.json";
import { allCities, allHotels, isTeslaHotel } from "src/lib/directory";

const URL = "https://evstayfinder.vercel.app/corridors";

export function generateMetadata() {
  const title = "US EV Road-Trip Corridors & National Park Hotel Routes | EVStayFinder";
  const description =
    "Explore U.S. EV road-trip corridors linking verified EV-charging hotels from Seattle to San Diego, Bar Harbor to Key West, and Mountain West National Parks.";

  return {
    title,
    description,
    keywords:
      "EV road trip corridors, EV charging hotel routes, national park EV hotels, I-95 EV hotels, Pacific Coast Highway EV charging hotels",
    alternates: {
      canonical: URL,
    },
    openGraph: {
      title,
      description,
      url: URL,
      siteName: "EVStayFinder",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function CorridorsIndexPage() {
  const cityBySlug = new Map(allCities.map((c) => [c.slug, c]));

  const enrichedCorridors = corridors.map((corridor) => {
    const stops = corridor.citySlugs
      .map((slug) => cityBySlug.get(slug))
      .filter(Boolean);
    const stopSet = new Set(stops.map((s) => s.slug));
    const corridorHotels = allHotels.filter((h) => stopSet.has(h.citySlug));
    const teslaCount = corridorHotels.filter((h) => isTeslaHotel(h)).length;

    return {
      ...corridor,
      stops,
      hotelCount: corridorHotels.length,
      teslaCount,
    };
  });

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "U.S. EV Road-Trip Hotel Corridors",
    description:
      "Curated multi-city EV road-trip routes linking hotels with verified on-site Level 2 and Tesla charging.",
    url: URL,
    itemListElement: enrichedCorridors.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "TouristTrip",
        name: c.title,
        description: c.description,
        url: `https://evstayfinder.vercel.app/corridors/${c.slug}`,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 sm:p-10 text-white shadow-xs">
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            Route & Gateway Planner
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
            U.S. EV Road-Trip Hotel Corridors
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Plan multi-day EV drives without range guesswork. Each corridor connects
            verified NREL AFDC overnight charging hubs across coastal highways,
            interstate spines, and National Park gateways.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {enrichedCorridors.map((corridor) => (
            <article
              key={corridor.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-400 hover:shadow-md"
            >
              <div>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {corridor.badge}
                </span>
                <h2 className="mt-3 text-xl font-bold text-slate-900">
                  <Link
                    href={`/corridors/${corridor.slug}`}
                    className="hover:text-emerald-700"
                  >
                    {corridor.title}
                  </Link>
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {corridor.region}
                </p>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {corridor.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-800">
                    {corridor.stops.length} Gateway Cities
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800">
                    {corridor.hotelCount} Verified EV Hotels
                  </span>
                  {corridor.teslaCount > 0 && (
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-white">
                      {corridor.teslaCount} Tesla Connectors
                    </span>
                  )}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Route Stops
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {corridor.stops.map((stop) => (
                      <Link
                        key={stop.slug}
                        href={`/${stop.slug}`}
                        className="rounded-md bg-slate-50 px-2 py-0.5 text-xs text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-800 hover:ring-emerald-300"
                      >
                        {stop.title}
                        {stop.state ? `, ${stop.state}` : ""}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href={`/corridors/${corridor.slug}`}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Explore Corridor Stops →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
