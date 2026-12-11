import { allCities, allGuides, getHotelsForCity } from "src/lib/directory";
import corridors from "data/corridors.json";
import { NextResponse } from "next/server";
import { getWispPosts } from "src/lib/wisp";

const BASE_URL = "https://evstayfinder.vercel.app";

const THEMED_PREFIXES = [
  { slugPrefix: "tesla-charger-hotels-in", label: "tesla charger hotels" },
  { slugPrefix: "hotels-with-ev-charging-in", label: "hotels with ev charging" },
  { slugPrefix: "pet-friendly-ev-hotels-in", label: "pet friendly ev hotels" },
];

function urlEntry(loc, changefreq, priority) {
  return `<url><loc>${loc}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
}

export async function GET() {
  const staticPaths = [
    { path: "", changefreq: "weekly", priority: "1.0" },
    { path: "all-cities", changefreq: "weekly", priority: "0.9" },
    { path: "corridors", changefreq: "weekly", priority: "0.9" },
    { path: "charge-calculator", changefreq: "monthly", priority: "0.85" },
    { path: "blog", changefreq: "weekly", priority: "0.9" },
    { path: "about", changefreq: "monthly", priority: "0.6" },
    { path: "contact", changefreq: "monthly", priority: "0.5" },
    { path: "disclaimer", changefreq: "yearly", priority: "0.3" },
    { path: "privacy", changefreq: "yearly", priority: "0.3" },
    { path: "terms", changefreq: "yearly", priority: "0.3" },
  ];

  const corridorPages = corridors.map((corridor) =>
    urlEntry(`${BASE_URL}/corridors/${corridor.slug}`, "weekly", "0.85")
  );

  const staticPages = staticPaths.map(({ path, changefreq, priority }) =>
    urlEntry(path ? `${BASE_URL}/${path}` : BASE_URL, changefreq, priority)
  );

  const cityPages = allCities
    .filter((city) => getHotelsForCity(city.slug).length > 0)
    .map((city) => urlEntry(`${BASE_URL}/${city.slug}`, "weekly", "0.8"));

  const themedPages = allCities.flatMap((city) =>
    THEMED_PREFIXES.filter(
      ({ label }) => getHotelsForCity(city.slug, label).length > 0
    ).map(({ slugPrefix }) =>
      urlEntry(`${BASE_URL}/${slugPrefix}-${city.slug}`, "weekly", "0.75")
    )
  );

  const wispPosts = await getWispPosts(1000);
  const blogSlugs = Array.from(
    new Set([...allGuides.map((g) => g.slug), ...wispPosts.map((p) => p.slug)])
  );
  const blogPages = blogSlugs.map((slug) =>
    urlEntry(`${BASE_URL}/blog/${slug}`, "monthly", "0.7")
  );

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages.join("\n  ")}
  ${corridorPages.join("\n  ")}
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
