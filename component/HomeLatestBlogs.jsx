import Link from "next/link";
import Image from "next/image";

const BASE_URL = "https://evstayfinder.vercel.app";

function resolvePostImage(image) {
  if (typeof image === "string" && image) return image;
  if (image?.url) return image.url;
  return "/images/evstayfinder.png";
}

export default function HomeLatestBlogs({ latestBlogs }) {
  if (!latestBlogs || latestBlogs.length === 0) return null;

  return (
    <section aria-labelledby="blogs-heading">
      <div className="flex items-baseline justify-between mb-6">
        <h2 id="blogs-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
          EV Charging Hotel Guides
        </h2>
        <Link
          href="/blog"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          All Guides →
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {latestBlogs.map((blog) => {
          const imgSrc = resolvePostImage(blog.image);
          const absImg = imgSrc.startsWith("http")
            ? imgSrc
            : `${BASE_URL}${imgSrc}`;
          const published = blog.publishedAt || blog.updatedAt || blog.date;
          const desc = blog.description || blog.excerpt || blog.title;

          return (
            <Link
              key={blog.slug}
              href={`/blog/${blog.slug}`}
              className="group block bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-500 transition"
            >
              <script type="application/ld+json">
                {JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "BlogPosting",
                  headline: blog.title,
                  image: absImg,
                  author: {
                    "@type": "Organization",
                    name: "EV Stay Finder",
                  },
                  datePublished: published,
                  description: desc,
                  url: `${BASE_URL}/blog/${blog.slug}`,
                  mainEntityOfPage: `${BASE_URL}/blog/${blog.slug}`,
                })}
              </script>

              <div className="relative aspect-video overflow-hidden bg-slate-100">
                <Image
                  src={imgSrc}
                  fill
                  alt={blog.title}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {blog.title}
                </h3>
                {desc && (
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                    {desc}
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
