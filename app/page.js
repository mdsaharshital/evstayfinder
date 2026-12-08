export const revalidate = 3600;

import { allCities, allGuides, allHotels } from "src/lib/directory";
import { getWispPosts } from "src/lib/wisp";
import HomeFAQSection from "component/HomeFAQSection";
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
  const countsByCity = new Map();
  for (const h of allHotels) {
    countsByCity.set(h.citySlug, (countsByCity.get(h.citySlug) || 0) + 1);
  }
  const rankedCities = [...allCities].sort(
    (a, b) =>
      (countsByCity.get(b.slug) || 0) - (countsByCity.get(a.slug) || 0)
  );

  const teslaCities = rankedCities.slice(0, 15);
  const bestEvCities = rankedCities.slice(5, 20);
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
    "flagstaff",
    "washington",
    "honolulu",
    "miami",
    "orlando",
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
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16"
        role="main"
        aria-label="Homepage featuring EV friendly hotels in US cities"
      >
        <section
          className="text-center space-y-4"
          aria-labelledby="homepage-hero-title"
        >
          <h1
            id="homepage-hero-title"
            className="text-4xl font-bold tracking-tight sm:text-5xl"
          >
            EV-Friendly Hotels with Charging Stations Across the USA
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Compare {allHotels.length} verified EV-charging hotels across{" "}
            {allCities.length} U.S. cities—covering Tesla Destination, J1772,
            and DC fast-charging stays.
          </p>
        </section>

        <div className="text-center mt-6">
          <p className="text-sm sm:text-base">
            Popular:{" "}
            <Link
              href="/tesla-charger-hotels-in-austin"
              className="underline text-blue-600"
            >
              Tesla Hotels in Austin
            </Link>{" "}
            |{" "}
            <Link
              href="/hotels-with-ev-charging-in-key-west"
              className="underline text-blue-600"
            >
              EV Hotels in Key West
            </Link>{" "}
            |{" "}
            <Link
              href="/tesla-charger-hotels-in-vail"
              className="underline text-blue-600"
            >
              Vail Ski EV Hotels
            </Link>{" "}
            |{" "}
            <Link
              href="/blog/best-hotel-chains-for-ev-charging-usa"
              className="underline text-blue-600"
            >
              Hotel Brand EV Guide
            </Link>
          </p>
        </div>

        <CityCardGridSection
          title="🔥 Top Tesla Charger Hotel Hubs"
          slugPrefix="tesla-charger-hotels-in"
          cities={teslaCities}
        />
        <CityCardGridSection
          title="🔋 Major City Hotels with EV Charging"
          slugPrefix="hotels-with-ev-charging-in"
          cities={bestEvCities}
        />
        <CityCardGridSection
          title="🌴 Winter Sun & Ski EV Getaways"
          slugPrefix="hotels-with-ev-charging-in"
          cities={vacationCities}
        />

        <section
          aria-label="View all cities with EV friendly hotels"
          className="text-center "
        >
          <ViewAllCitiesLink />
        </section>

        <HomeLatestBlogs latestBlogs={latestBlogs} />
        <HomeFAQSection />
      </main>
    </>
  );
}
