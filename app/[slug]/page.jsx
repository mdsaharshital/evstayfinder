import { allCities, allHotels, allBlogs } from "contentlayer/generated";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FiChevronRight, FiZap, FiBattery } from "react-icons/fi";
import { FaDog } from "react-icons/fa6";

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
  const city = allCities.find((c) => c.slug === citySlug);
  if (!city) return {};

  const hotels = allHotels.filter((h) => h.citySlug === city.slug);
  const prefixTitle = extractSlugPrefix(slug);
  const capitalizedPrefix = formatPrefixTitle(prefixTitle);

  const fullTitle = prefixTitle
    ? `${capitalizedPrefix} in ${city.title}`
    : `${city.title} EV-Friendly Hotels`;

  const description = prefixTitle
    ? `Explore ${capitalizedPrefix} in ${city.title}. Compare hotel stays and verify EV charging options before booking.`
    : `Explore EV-friendly hotels in ${city.title}. Compare hotel stays and verify EV charging options before booking.`;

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
      description: prefixTitle
        ? `Top ${prefixTitle} in ${city.title}.`
        : `Top EV-friendly hotels in ${city.title}.`,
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
  const city = allCities.find((c) => c.slug === citySlug);
  if (!city) return notFound();

  const hotels = allHotels.filter((h) => h.citySlug === city.slug);

  const relatedBlogs = allBlogs.filter(
    (b) =>
      b.body.raw.toLowerCase().includes(city.title.toLowerCase()) ||
      b.tags?.includes(city.slug)
  );

  const prefix = extractSlugPrefix(slug);
  const capitalizedPrefix = formatPrefixTitle(prefix);

  let prefixIcon = null;
  if (/tesla/i.test(capitalizedPrefix)) {
    prefixIcon = (
      <FiZap size={30} className="inline-block mr-2 text-[#ff8b94]" />
    );
  } else if (/ev charging/i.test(capitalizedPrefix)) {
    prefixIcon = (
      <FiBattery size={30} className="inline-block mr-2 text-[#ff8b94]" />
    );
  } else if (/pet friendly/i.test(capitalizedPrefix)) {
    prefixIcon = (
      <FaDog size={30} className="inline-block mr-2 text-[#ff8b94]" />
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
            image: toAbsoluteUrl(hotel.image?.src),
            url: hotel.affiliateLink,
            address: {
              "@type": "PostalAddress",
              addressLocality: city.title,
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

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `How do I verify EV or Tesla charging at hotels in ${city.title}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Charger connector types (NACS/Tesla or J1772), power output, and port counts vary by hotel in ${city.title}. Confirm live charger availability directly with the property before booking.`,
        },
      },
      {
        "@type": "Question",
        name: `Do hotels in ${city.title} charge a fee for EV charging?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Charging and parking policies vary by property in ${city.title}. Always check the hotel's booking details or contact the front desk for current charging and valet fees.`,
        },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" suppressHydrationWarning>
        {JSON.stringify(schemaMarkup)}
      </script>
      <script type="application/ld+json" suppressHydrationWarning>
        {JSON.stringify(faqSchema)}
      </script>

      <main className="max-w-5xl mx-auto p-6">
        <h1 className="text-3xl font-bold flex items-center">
          {prefixIcon && <span className="text-3xl mr-2">{prefixIcon}</span>}
          {capitalizedPrefix} in {city.title}
        </h1>

        <p className="mt-2 text-gray-600">
          Plan your EV stay in {city.title} and always verify live charger
          availability directly with the property before arrival.
        </p>

        {city.bodyText && (
          <article className="pt-4 prose max-w-none">{city.bodyText}</article>
        )}

        <section aria-labelledby="top-hotels-heading" className="mt-10">
          <h2 id="top-hotels-heading" className="text-2xl font-semibold mb-6">
            Listed Hotels in {city.title}
          </h2>

          {hotels.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 space-y-4">
              <p className="text-gray-700">
                We do not have verified hotel listings published for{" "}
                {city.title} yet. In the meantime, browse our other covered U.S.
                cities or read our practical guides on verifying working hotel EV
                chargers before you book.
              </p>
              <div className="flex flex-wrap gap-4 text-sm font-medium">
                <Link href="/all-cities" className="text-[#ff8b94] underline">
                  Browse All EV-Friendly Cities
                </Link>
                <Link href="/blog" className="text-[#ff8b94] underline">
                  Read EV Charging Hotel Guides
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {hotels.map((hotel) => (
                <div
                  key={hotel.slug}
                  className="flex flex-col rounded-2xl bg-white bg-opacity-70 backdrop-blur-sm border border-white/30 shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden"
                >
                  <div className="relative h-48 w-full overflow-hidden rounded-t-2xl shadow-inner">
                    <Image
                      src={hotel.image.src}
                      alt={hotel.title}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex flex-col p-6 flex-grow text-gray-900">
                    <h3 className="text-xl font-semibold mb-3 drop-shadow-sm">
                      {hotel.title}
                    </h3>

                    {Array.isArray(hotel.tags) && hotel.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {hotel.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-gray-500 mb-5">
                      Confirm connector type and charger availability with the
                      hotel before arrival.
                    </p>

                    <Link
                      href={hotel.affiliateLink}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#ff8b94] bg-opacity-30 backdrop-blur-sm px-4 py-1.5 font-semibold text-black shadow-md hover:bg-opacity-40"
                      aria-label={`View details for ${hotel.title}`}
                    >
                      View Hotel <FiChevronRight />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {relatedBlogs.length > 0 && (
          <section aria-labelledby="related-blogs-heading" className="mt-16">
            <h2 id="related-blogs-heading" className="text-xl font-bold mb-4">
              Related Blog Posts
            </h2>
            <ul className="space-y-2 list-disc list-inside">
              {relatedBlogs.map((blog) => (
                <li key={blog.slug}>
                  <Link
                    href={`/blog/${blog.slug}`}
                    className="text-[#ff8b94] underline"
                    aria-label={`Read blog post: ${blog.title}`}
                  >
                    {blog.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
