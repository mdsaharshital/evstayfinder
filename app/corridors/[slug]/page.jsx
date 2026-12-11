import Link from "next/link";
import { notFound } from "next/navigation";
import corridors from "data/corridors.json";
import {
  allCities,
  allHotels,
  getGuideBySlug,
  isTeslaHotel,
} from "src/lib/directory";

const SITE_URL = "https://evstayfinder.vercel.app";

export async function generateStaticParams() {
  return corridors.map((corridor) => ({ slug: corridor.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const corridor = corridors.find((c) => c.slug === slug);
  if (!corridor) return {};

  const canonical = `${SITE_URL}/corridors/${corridor.slug}`;
  const title = `${corridor.title} — EV Charging Hotels | EVStayFinder`;

  return {
    title,
    description: corridor.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description: corridor.description,
      url: canonical,
      siteName: "EVStayFinder",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: corridor.description,
    },
  };
}

export default async function CorridorDetailPage({ params }) {
  const { slug } = await params;
  const corridor = corridors.find((c) => c.slug === slug);
  if (!corridor) {
    notFound();
  }

  const cityBySlug = new Map(allCities.map((c) => [c.slug, c]));
  const stops = corridor.citySlugs
    .map((citySlug) => {
      const city = cityBySlug.get(citySlug);
      if (!city) return null;
      const hotels = allHotels.filter((h) => h.citySlug === city.slug);
      const teslaHotels = hotels.filter((h) => isTeslaHotel(h));
      return {
        city,
        hotelCount: hotels.length,
        teslaCount: teslaHotels.length,
        sampleHotelNames: hotels.slice(0, 3).map((h) => h.name),
      };
    })
    .filter(Boolean);

  const totalHotels = stops.reduce((sum, s) => sum + s.hotelCount, 0);
  const totalTesla = stops.reduce((sum, s) => sum + s.teslaCount, 0);
  const relatedGuide = corridor.relatedGuideSlug
    ? getGuideBySlug(corridor.relatedGuideSlug)
    : null;
  const otherCorridors = corridors.filter((c) => c.slug !== corridor.slug);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: corridor.title,
    description: corridor.description,
    url: `${SITE_URL}/corridors/${corridor.slug}`,
    itemListElement: stops.map((stop, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Place",
        name: `${stop.city.title}${stop.city.state ? `, ${stop.city.state}` : ""}`,
        url: `${SITE_URL}/${stop.city.slug}`,
        description: stop.city.bodyText,
      },
    })),
  };

  const faqSchema =
    Array.isArray(corridor.faqs) && corridor.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: corridor.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.a,
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-emerald-700">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/corridors" className="hover:text-emerald-700">
                EV Corridors
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-slate-700">{corridor.title}</li>
          </ol>
        </nav>

        <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 sm:p-8 text-white shadow-xs">
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            {corridor.badge} · {corridor.region}
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
            {corridor.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {corridor.intro}
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs sm:text-sm font-semibold">
            <span className="rounded-xl bg-white/10 px-3 py-1.5 text-white">
              {stops.length} Route Stops
            </span>
            <span className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-emerald-200">
              {totalHotels} Verified EV Hotels
            </span>
            <span className="rounded-xl bg-white/10 px-3 py-1.5 text-slate-200">
              {totalTesla} Tesla-Compatible Stays
            </span>
          </div>
        </header>

        <section aria-labelledby="corridor-stops-heading" className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="corridor-stops-heading"
                className="text-2xl font-bold text-slate-900"
              >
                Stop-by-Stop Overnight Charging Hubs
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Every hotel count below reflects open U.S. Department of Energy AFDC
                lodging records and verified directory entries. Always confirm live port
                availability directly with the property before arrival.
              </p>
            </div>
          </div>

          <ol className="space-y-4">
            {stops.map((stop, index) => (
              <li
                key={stop.city.slug}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-400"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        <Link
                          href={`/${stop.city.slug}`}
                          className="hover:text-emerald-700"
                        >
                          {stop.city.title}
                          {stop.city.state ? `, ${stop.city.state}` : ""}
                        </Link>
                      </h3>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {stop.hotelCount} EV Hotels
                      </span>
                      {stop.teslaCount > 0 && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {stop.teslaCount} Tesla
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {stop.city.bodyText}
                    </p>
                    {stop.sampleHotelNames.length > 0 && (
                      <p className="mt-2 text-xs text-slate-500">
                        Examples: {stop.sampleHotelNames.join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Link
                      href={`/${stop.city.slug}`}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      View {stop.city.title} Hotels
                    </Link>
                    {stop.teslaCount >= 3 && (
                      <Link
                        href={`/tesla-charger-hotels-in-${stop.city.slug}`}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        Tesla Only
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="corridor-tips-heading"
          className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6"
        >
          <h2
            id="corridor-tips-heading"
            className="text-xl font-bold text-slate-900"
          >
            Route Planning & Overnight Charging Tips
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700 list-disc pl-5">
            {corridor.chargingTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          {relatedGuide && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Recommended Planning Guide
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {relatedGuide.title}
                </p>
              </div>
              <Link
                href={`/blog/${relatedGuide.slug}`}
                className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Read Guide →
              </Link>
            </div>
          )}
        </section>

        {Array.isArray(corridor.faqs) && corridor.faqs.length > 0 && (
          <section aria-labelledby="corridor-faq-heading" className="mt-10">
            <h2
              id="corridor-faq-heading"
              className="text-2xl font-bold text-slate-900"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-3">
              {corridor.faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-xl border border-slate-200 bg-white p-4"
                >
                  <summary className="cursor-pointer font-semibold text-slate-900">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10 border-t border-slate-200 pt-8">
          <h2 className="text-lg font-bold text-slate-900">
            Explore Other U.S. EV Corridors
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {otherCorridors.map((other) => (
              <Link
                key={other.slug}
                href={`/corridors/${other.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-500"
              >
                <span className="text-xs font-semibold text-emerald-700">
                  {other.badge}
                </span>
                <p className="mt-1 font-bold text-slate-900">{other.title}</p>
                <p className="mt-1 text-xs text-slate-600">{other.region}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
