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
      <h2 id="blogs-heading" className="text-2xl font-bold mb-6">
        Latest Blog Posts
      </h2>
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
              className="group block border border-gray-200 rounded-xl overflow-hidden shadow hover:shadow-md transition"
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

              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={imgSrc}
                  fill
                  alt={blog.title}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-[#ff8b94]">
                  {blog.title}
                </h3>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
