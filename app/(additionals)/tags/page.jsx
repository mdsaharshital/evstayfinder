export const revalidate = 3600;

import { allCities, allGuides } from "src/lib/directory";
import { getWispPosts } from "src/lib/wisp";
import Link from "next/link";

const CANONICAL_URL = "https://evstayfinder.vercel.app/tags";

export const metadata = {
  title: "Browse EV Travel Topics & Cities | EV Stay Finder",
  description:
    "Explore EV hotel topics, tags, and featured U.S. cities on EV Stay Finder.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default async function TagsPage() {
  const posts = await getWispPosts(50);
  const tagSet = new Set();

  for (const city of allCities) {
    for (const tag of city.tags || []) {
      if (tag?.trim()) tagSet.add(tag.trim());
    }
  }
  for (const post of [...allGuides, ...posts]) {
    for (const tag of post.tags || []) {
      const name = typeof tag === "string" ? tag : tag?.name;
      if (name?.trim()) tagSet.add(name.trim());
    }
  }

  const tags = [...tagSet].sort((a, b) => a.localeCompare(b));
  const cities = [...allCities].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <main className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold">EV Travel Topics &amp; Cities</h1>
        <p className="text-gray-600">
          Browse topics covered across our EV-friendly city guides and blog
          posts, or jump directly to our full city directory.
        </p>
      </header>

      <section aria-labelledby="tags-list-heading" className="space-y-4">
        <h2 id="tags-list-heading" className="text-xl font-semibold">
          Topics ({tags.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              key={tag}
              href={`/blog?tag=${encodeURIComponent(tag)}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="cities-directory-heading" className="space-y-4">
        <h2 id="cities-directory-heading" className="text-xl font-semibold">
          Featured Cities ({cities.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {cities.map((city) => (
            <Link
              key={city.slug}
              href={`/${city.slug}`}
              className="text-sm text-emerald-700 font-medium hover:underline"
            >
              {city.title}
            </Link>
          ))}
        </div>
      </section>

      <div className="pt-4 flex flex-wrap gap-6 text-sm font-semibold">
        <Link href="/all-cities" className="text-emerald-700 underline">
          View All EV-Friendly Cities
        </Link>
        <Link href="/blog" className="text-emerald-700 underline">
          Read EV Travel Guides
        </Link>
      </div>
    </main>
  );
}
