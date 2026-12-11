export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { wisp } from "src/lib/wisp";
import { allGuides } from "src/lib/directory";

const BASE_URL = "https://evstayfinder.vercel.app";
const POSTS_PER_PAGE = parseInt(process.env.POSTS_PER_PAGE || "6", 10);

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const activeTag = typeof sp?.tag === "string" ? sp.tag.trim() : "";

  const title = activeTag
    ? `#${activeTag} — EV-Friendly Hotel Blogs | EV Stay Finder`
    : "EV-Friendly Hotel Blogs | EV Stay Finder";
  const description =
    "Discover in-depth guides and insights about EV-friendly hotels across the USA. Plan your electric vehicle trip with practical charging tips and hotel advice.";

  return {
    title,
    description,
    alternates: {
      canonical: `${BASE_URL}/blog`,
    },
    ...(activeTag
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/blog`,
      siteName: "EV Stay Finder",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: `${BASE_URL}/images/evstayfinder.png`,
          alt: "EV-friendly hotels and accommodations",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${BASE_URL}/images/evstayfinder.png`],
    },
  };
}

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const activeTag = typeof sp?.tag === "string" ? sp.tag.trim() : "";

  let wispPosts = [];
  try {
    const result = await wisp.getPosts({
      limit: activeTag ? 100 : POSTS_PER_PAGE,
    });
    wispPosts = result?.posts || [];
  } catch {
    wispPosts = [];
  }

  const normalizedLocal = allGuides.map((g) => ({
    id: g.slug,
    slug: g.slug,
    title: g.title,
    description: g.description || g.excerpt || "",
    image: g.image || "/images/evstayfinder.png",
    publishedAt: g.publishedAt || g.createdAt,
    updatedAt: g.updatedAt || g.publishedAt || g.createdAt,
    tags: (g.tags || []).map((name) => ({ id: name, name })),
  }));

  const seenSlugs = new Set();
  const posts = [...normalizedLocal, ...wispPosts].filter((p) => {
    if (!p?.slug || seenSlugs.has(p.slug)) return false;
    seenSlugs.add(p.slug);
    return true;
  });

  const filteredPosts = activeTag
    ? posts.filter((post) =>
        (post.tags || []).some(
          (tag) => tag.name?.toLowerCase() === activeTag.toLowerCase()
        )
      )
    : posts;

  return (
    <section className="container max-w-7xl mx-auto mt-16 p-4">
      <BlogStructuredData />

      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
          {activeTag ? `Blog Posts: #${activeTag}` : "EV Travel Blog Posts"}
        </h1>
        {activeTag && (
          <Link
            href="/blog"
            className="text-sm font-semibold text-emerald-700 underline"
          >
            Clear tag filter
          </Link>
        )}
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <p className="text-slate-700">
            No blog posts matched{" "}
            {activeTag ? `tag "${activeTag}"` : "your request"}.
          </p>
          <div className="flex gap-4 text-sm font-semibold">
            {activeTag && (
              <Link href="/blog" className="text-emerald-700 underline">
                View All Blog Posts
              </Link>
            )}
            <Link href="/all-cities" className="text-emerald-700 underline">
              Explore EV-Friendly Cities
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-3">
          {filteredPosts.map((post) => {
            const imgSrc =
              typeof post.image === "string"
                ? post.image
                : post.image?.url || "/images/evstayfinder.png";
            return (
              <article
                key={post.id}
                className="group rounded-2xl bg-white border border-slate-200 p-4 shadow-xs hover:shadow-md hover:border-emerald-500 transition"
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="block relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-100"
                >
                  <Image
                    src={imgSrc}
                    alt={post.title}
                    fill
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
                <div className="mt-4 space-y-2">
                  <h2 className="text-lg font-bold leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-slate-900 group-hover:text-emerald-700 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="text-xs text-slate-500">
                    {format(
                      new Date(post.publishedAt || post.updatedAt),
                      "dd MMMM yyyy"
                    )}
                    {(post.tags || []).length > 0
                      ? ` • ${post.tags
                          .slice(0, 3)
                          .map((tag) => tag.name)
                          .join(", ")}`
                      : ""}
                  </p>

                  {post.description && (
                    <p className="text-sm text-slate-600 line-clamp-3">
                      {post.description.slice(0, 150)}...
                    </p>
                  )}

                  <div className="text-xs text-slate-500 flex flex-wrap gap-2 pt-1">
                    {(post.tags || []).slice(0, 4).map((tag) => (
                      <Link
                        key={tag.id || tag.name}
                        href={`/blog?tag=${encodeURIComponent(tag.name)}`}
                        rel="nofollow"
                        className="hover:text-emerald-700"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function BlogStructuredData() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    mainEntityOfPage: `${BASE_URL}/blog`,
    headline: "EV-Friendly Hotel Blogs",
    description:
      "Read blogs about EV-friendly hotels, charging tips, and electric vehicle road trip planning.",
    author: {
      "@type": "Organization",
      name: "EV Stay Finder",
    },
    publisher: {
      "@type": "Organization",
      name: "EV Stay Finder",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/images/evstayfinder.png`,
      },
    },
    image: `${BASE_URL}/images/evstayfinder.png`,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
