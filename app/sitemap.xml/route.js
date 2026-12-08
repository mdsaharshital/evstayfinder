import { allCities, allHotels } from "contentlayer/generated";
import { NextResponse } from "next/server";
import { wisp } from "src/lib/wisp";

const BASE_URL = "https://evstayfinder.vercel.app";

const THEMED_PREFIXES = [
  "tesla-charger-hotels-in",
  "hotels-with-ev-charging-in",
  "pet-friendly-ev-hotels-in",
];

function urlEntry(loc, changefreq, priority) {
  return `<url><loc>${loc}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
}

export async function GET() {
  const staticPaths = [
    { path: "", changefreq: "weekly", priority: "1.0" },
    { path: "all-cities", changefreq: "weekly", priority: "0.9" },
    { path: "blog", changefreq: "weekly", priority: "0.9" },
    { path: "about", changefreq: "monthly", priority: "0.6" },
    { path: "contact", changefreq: "monthly", priority: "0.5" },
    { path: "disclaimer", changefreq: "yearly", priority: "0.3" },
    { path: "privacy", changefreq: "yearly", priority: "0.3" },
    { path: "terms", changefreq: "yearly", priority: "0.3" },
  ];

  const staticPages = staticPaths.map(({ path, changefreq, priority }) =>
    urlEntry(path ? `${BASE_URL}/${path}` : BASE_URL, changefreq, priority)
  );

  // Only index city and themed landing pages that have >= 1 hotel record
  // to avoid wasting crawl budget on empty thin permutations.
  const populatedCitySlugs = new Set(allHotels.map((h) => h.citySlug));
  const populatedCities = allCities.filter((city) =>
    populatedCitySlugs.has(city.slug)
  );

  const cityPages = populatedCities.map((city) =>
    urlEntry(`${BASE_URL}/${city.slug}`, "weekly", "0.8")
  );

  const themedPages = populatedCities.flatMap((city) =>
    THEMED_PREFIXES.map((prefix) =>
      urlEntry(`${BASE_URL}/${prefix}-${city.slug}`, "weekly", "0.75")
    )
  );

  let blogPages = [];
  try {
    const result = await wisp.getPosts({ limit: 1000 });
    blogPages = (result?.posts || []).map((post) =>
      urlEntry(`${BASE_URL}/blog/${post.slug}`, "monthly", "0.7")
    );
  } catch {
    blogPages = [];
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages.join("\n  ")}
  ${cityPages.join("\n  ")}
  ${themedPages.join("\n  ")}
  ${blogPages.join("\n  ")}
</urlset>`;

  return new NextResponse(sitemap, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
