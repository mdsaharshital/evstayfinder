import Link from "next/link";
import Image from "next/image";

export default function CityCardGridSection({
  title,
  subtitle,
  cities,
  slugPrefix,
  hotelCounts = {},
  teslaCounts = {},
}) {
  const citiesSchema = cities.map((city) => ({
    "@type": "Place",
    name: city.title,
    description: `${title} in ${city.title} with verified EV charging options.`,
    address: {
      "@type": "PostalAddress",
      addressLocality: city.title,
      addressRegion: city.state,
      addressCountry: "US",
    },
    image: city.image.src,
    url: `https://evstayfinder.vercel.app/${slugPrefix}-${city.slug}`,
  }));

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: cities.map((city, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: city.title,
      item: `https://evstayfinder.vercel.app/${slugPrefix}-${city.slug}`,
    })),
  };

  return (
    <section
      className="space-y-5"
      role="region"
      aria-labelledby={`${slugPrefix}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
    >
      <div>
        <h2
          id={`${slugPrefix}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm sm:text-base text-slate-600 mt-1">{subtitle}</p>
        )}
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [breadcrumbSchema, ...citiesSchema],
          }),
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
        {cities.map((city) => {
          const totalCount = hotelCounts[city.slug] || 0;
          const teslaCount = teslaCounts[city.slug] || 0;
          return (
            <Link
              key={city.slug}
              href={`/${slugPrefix}-${city.slug}`}
              aria-label={`View EV-friendly hotels in ${city.title}`}
              className="group block bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-500 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600"
            >
              <div className="aspect-video overflow-hidden bg-slate-100 relative">
                <Image
                  src={city.image.src}
                  width={city.image.width}
                  height={city.image.height}
                  alt={`EV-friendly hotels in ${city.title}`}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                  decoding="async"
                />
                {totalCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-slate-900/85 backdrop-blur-xs text-white px-2.5 py-0.5 text-[11px] font-semibold">
                    {totalCount} hotels
                  </span>
                )}
              </div>
              <div className="p-3.5">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {city.title}, {city.state}
                </h3>
                {totalCount > 0 && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {teslaCount > 0
                      ? `${teslaCount} Tesla-ready`
                      : "Verified L2 / DCFC"}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
