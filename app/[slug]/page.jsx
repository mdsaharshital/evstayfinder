import {
  allCities,
  getCityBySlug,
  getHotelsForCity,
  isTeslaHotel,
  allGuides,
} from "src/lib/directory";
import { getWispPosts } from "src/lib/wisp";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FiZap, FiBattery } from "react-icons/fi";
import { FaDog } from "react-icons/fa6";
import CityDirectoryExplorer from "component/CityDirectoryExplorer";

const BASE_URL = "https://evstayfinder.vercel.app";

function toAbsoluteUrl(src) {
  if (!src) return `${BASE_URL}/images/evstayfinder.png`;
  return src.startsWith("http") ? src : `${BASE_URL}${src}`;
}

function extractCitySlug(fullSlug) {
  const match = fullSlug.match(/-in-(.+)$/);
  return match ? match[1] : fullSlug;
}

function extractSlugPrefix(fullSlug) {
  const match = fullSlug.match(/^(.+)-in-[^/]+$/);
  return match ? match[1].replace(/-/g, " ") : "";
}

function formatPrefixTitle(prefix) {
  return prefix
    ? prefix
        .split(" ")
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ")
    : "EV-Friendly Hotels";
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const citySlug = extractCitySlug(slug);
  const city = getCityBySlug(citySlug);
  if (!city) return {};

  const prefixTitle = extractSlugPrefix(slug);
  const hotels = getHotelsForCity(city.slug, prefixTitle);
  const teslaCount = hotels.filter(isTeslaHotel).length;
  const capitalizedPrefix = formatPrefixTitle(prefixTitle);

  const fullTitle = prefixTitle
    ? `${capitalizedPrefix} in ${city.title}`
    : `${city.title} EV-Friendly Hotels`;

  const description =
    hotels.length > 0
      ? `Compare ${hotels.length} verified ${capitalizedPrefix.toLowerCase()} in ${city.title} (${teslaCount} Tesla-compatible). Filter by plug type, view the map, and check rates.`
      : `Explore ${capitalizedPrefix} in ${city.title}. Compare hotel stays and verify EV charging options before booking.`;

  const imageUrl = toAbsoluteUrl(city.image?.src);
  const canonicalUrl = `${BASE_URL}/${slug}`;

  return {
    title: `${fullTitle} | EVStayFinder`,
    description,
    keywords: [
      `${city.title} EV hotels`,
      `hotels with EV chargers in ${city.title}`,
      `${city.title} Tesla-friendly hotels`,
      `EV-friendly lodging ${city.title}`,
      `${city.title} hotel EV charging`,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    ...(hotels.length === 0
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${city.title} EV hotels`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

export default async function CityPage({ params }) {
  const { slug } = await params;
  const citySlug = extractCitySlug(slug);
  const city = getCityBySlug(citySlug);
  if (!city) return notFound();

  const prefix = extractSlugPrefix(slug);
  const hotels = getHotelsForCity(city.slug, prefix);
  const capitalizedPrefix = formatPrefixTitle(prefix);

  const wispPosts = await getWispPosts(20);
  const allPosts = [...allGuides, ...wispPosts];
  const relatedBlogs = allPosts.filter((b) => {
    const titleMatch = b.title?.toLowerCase().includes(city.title.toLowerCase());
    const descMatch = (b.description || b.excerpt || "")
      .toLowerCase()
      .includes(city.title.toLowerCase());
    const tagMatch = (b.tags || []).some((t) => {
      const name = typeof t === "string" ? t : t.name;
      return name?.toLowerCase().includes(city.slug);
    });
    return titleMatch || descMatch || tagMatch;
  });

  let prefixIcon = null;
  if (/tesla/i.test(capitalizedPrefix)) {
    prefixIcon = (
      <FiZap size={28} className="inline-block mr-2 text-emerald-600" />
    );
  } else if (/ev charging/i.test(capitalizedPrefix)) {
    prefixIcon = (
      <FiBattery size={28} className="inline-block mr-2 text-emerald-600" />
    );
  } else if (/pet friendly/i.test(capitalizedPrefix)) {
    prefixIcon = (
      <FaDog size={28} className="inline-block mr-2 text-emerald-600" />
    );
  }

  const pageUrl = `${BASE_URL}/${slug}`;
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "City",
    "@id": `${pageUrl}#city`,
    name: city.title,
    description: `${capitalizedPrefix} in ${city.title} for electric vehicle travelers.`,
    url: pageUrl,
    image: toAbsoluteUrl(city.image?.src),
    ...(hotels.length > 0
      ? {
          containsPlace: hotels.map((hotel) => ({
            "@type": "Hotel",
            "@id": hotel.affiliateLink,
            name: hotel.title,
            ...(hotel.image?.src
              ? { image: toAbsoluteUrl(hotel.image.src) }
              : {}),
            url: hotel.affiliateLink,
            address: {
              "@type": "PostalAddress",
              ...(hotel.streetAddress
                ? { streetAddress: hotel.streetAddress }
                : {}),
              addressLocality: hotel.city || city.title,
              ...(hotel.state ? { addressRegion: hotel.state } : {}),
              ...(hotel.zip ? { postalCode: hotel.zip } : {}),
              addressCountry: "US",
            },
          })),
        }
      : {}),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: city.title,
          item: pageUrl,
        },
      ],
    },
  };

  const cityFaqs = [
    {
      q: `How do I filter and verify on-site EV or Tesla charging at hotels in ${city.title}?`,
      a: `Confirm the charger's street address matches your hotel lot (not an off-site public garage), check connector compatibility (Tesla/NACS, Tesla Universal, or J1772), and call the front desk in ${city.title} to verify stalls are online before check-in.`,
    },
    {
      q: `Can I reserve an EV charging spot in advance at hotels in ${city.title}?`,
      a: `At most U.S. hotel brands (including Hilton, Marriott, and Hyatt properties), EV charging stalls operate first-come, first-served and cannot be reserved with a room. Arriving earlier in the evening gives the best chance of an open plug.`,
    },
    {
      q: `Do hotels in ${city.title} charge a fee for EV charging?`,
      a: `Charging and parking policies vary by property in ${city.title}. Some hotels include Level 2 charging for guests while others charge network, valet, or nightly garage fees—always verify directly with the hotel.`,
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: cityFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" suppressHydrationWarning>
        {JSON.stringify(schemaMarkup)}
      </script>
      <script type="application/ld+json" suppressHydrationWarning>
        {JSON.stringify(faqSchema)}
      </script>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
          <Link href="/" className="hover:text-emerald-700">
            Home
          </Link>
          <span>/</span>
          <Link href="/all-cities" className="hover:text-emerald-700">
            Cities
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">{city.title}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 flex items-center">
          {prefixIcon}
          <span>
            {capitalizedPrefix} in {city.title}
          </span>
        </h1>

        <p className="mt-2 text-slate-600">
          Plan your EV stay in {city.title}
          {Array.isArray(city.aliases) && city.aliases.length > 1
            ? ` (${city.aliases.join(", ")} metro area)`
            : ""}{" "}
          with U.S. NLR AFDC-verified station data. Confirm live charger status
          directly with the property before arrival.
        </p>

        {city.image?.src && (
          <div className="relative mt-6 h-52 sm:h-64 w-full overflow-hidden rounded-2xl border border-slate-200 shadow-xs">
            <Image
              src={city.image.src}
              alt={`${capitalizedPrefix} in ${city.title}`}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {city.bodyText && (
          <article className="pt-4 text-slate-700 max-w-none">
            {city.bodyText}
          </article>
        )}

        <section aria-labelledby="top-hotels-heading" className="mt-8">
          <h2
            id="top-hotels-heading"
            className="text-2xl font-bold text-slate-900 mb-4"
          >
            {hotels.length > 0
              ? `EV Charging Hotels in ${city.title} (${hotels.length})`
              : `Listed Hotels in ${city.title}`}
          </h2>

          <CityDirectoryExplorer city={city} hotels={hotels} prefix={prefix} />
        </section>

        <section aria-labelledby="city-faq-heading" className="mt-14 space-y-3">
          <h2
            id="city-faq-heading"
            className="text-xl font-bold text-slate-900 mb-3"
          >
            EV Charging FAQs for {city.title} Hotels
          </h2>
          {cityFaqs.map((item) => (
            <details
              key={item.q}
              className="bg-white border border-slate-200 p-4 rounded-xl hover:border-emerald-400 transition"
            >
              <summary className="font-semibold text-slate-900 cursor-pointer">
                {item.q}
              </summary>
              <p className="mt-2 text-sm text-slate-600">{item.a}</p>
            </details>
          ))}
          <div className="pt-2 flex flex-wrap gap-4 text-sm font-medium">
            <Link
              href="/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs"
              className="text-emerald-700 underline"
            >
              Hilton EV Charging Guide
            </Link>
            <Link
              href="/blog/how-to-filter-and-verify-hotel-ev-chargers"
              className="text-emerald-700 underline"
            >
              Filter &amp; Verify On-Site Chargers
            </Link>
          </div>
        </section>

        {relatedBlogs.length > 0 && (
          <section aria-labelledby="related-blogs-heading" className="mt-12">
            <h2
              id="related-blogs-heading"
              className="text-xl font-bold text-slate-900 mb-3"
            >
              Related EV Travel Guides
            </h2>
            <ul className="space-y-2 list-disc list-inside">
              {relatedBlogs.map((blog) => (
                <li key={blog.slug}>
                  <Link
                    href={`/blog/${blog.slug}`}
                    className="text-emerald-700 underline font-medium"
                    aria-label={`Read blog post: ${blog.title}`}
                  >
                    {blog.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          aria-labelledby="more-cities-heading"
          className="mt-14 pt-8 border-t border-slate-200"
        >
          <h2
            id="more-cities-heading"
            className="text-xl font-bold text-slate-900 mb-4"
          >
            Explore More EV-Friendly Cities
          </h2>
          <div className="flex flex-wrap gap-2.5 text-sm">
            {allCities
              .filter((c) => c.slug !== city.slug)
              .slice(0, 12)
              .map((other) => (
                <Link
                  key={other.slug}
                  href={`/${other.slug}`}
                  className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition"
                >
                  {other.title}, {other.state}
                </Link>
              ))}
            <Link
              href="/all-cities"
              className="rounded-full border border-emerald-600 bg-emerald-50 px-3 py-1 text-emerald-800 font-semibold"
            >
              View All {allCities.length} Cities →
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
