import Image from "next/image";
import Link from "next/link";
import { wisp } from "src/lib/wisp";
import { getGuideBySlug } from "src/lib/directory";
import { notFound } from "next/navigation";

const BASE_URL = "https://evstayfinder.vercel.app";

function resolveBlogImage(image) {
  if (typeof image === "string" && image) return image;
  if (image?.url) return image.url;
  return `${BASE_URL}/images/evstayfinder.png`;
}

export function BlogStructuredData({ blog }) {
  const imageUrl = resolveBlogImage(blog.image);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
    author: {
      "@type": "Organization",
      name: "EV Stay Finder",
    },
    image: imageUrl,
    description: blog.excerpt || blog.description || blog.title,
    url: `${BASE_URL}/blog/${blog.slug}`,
    mainEntityOfPage: `${BASE_URL}/blog/${blog.slug}`,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

async function loadPostOrGuide(slug) {
  const local = getGuideBySlug(slug);
  if (local) {
    return {
      ...local,
      tags: (local.tags || []).map((t) =>
        typeof t === "string" ? { name: t } : t
      ),
    };
  }
  try {
    const result = await wisp.getPost(slug);
    return result?.post || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await loadPostOrGuide(slug);
  if (!post) return notFound();

  const fullUrl = `${BASE_URL}/blog/${slug}`;
  const imageUrl = resolveBlogImage(post.image);
  const description = post.excerpt || post.description || post.title;
  const tagNames = (post.tags || []).map((tag) => tag.name);

  return {
    title: `${post.title} | EV Stay Finder`,
    description,
    keywords: [
      ...tagNames,
      "EV travel USA",
      "electric car hotels",
      "Tesla charging hotels",
      "EV road trip tips",
      post.title,
    ],
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: post.title,
      description,
      url: fullUrl,
      type: "article",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const post = await loadPostOrGuide(slug);
  if (!post) return notFound();

  const { title, publishedAt, createdAt, content, tags, excerpt, image, faqs } =
    post;
  const imageSrc =
    typeof image === "string" ? image : image?.url || null;

  const formattedDate = new Date(publishedAt || createdAt).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  const faqSchema =
    Array.isArray(faqs) && faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }
      : null;

  return (
    <article className="max-w-4xl mx-auto p-6">
      <BlogStructuredData blog={post} />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {imageSrc && (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl mb-6">
          <Image
            fill
            src={imageSrc}
            alt={title}
            className="object-cover"
          />
        </div>
      )}

      <h1 className="text-3xl font-bold text-primary mt-4">{title}</h1>

      <div className="text-sm text-muted-foreground mt-2">
        <p>Published on {formattedDate}</p>
        {(tags || []).length > 0 && (
          <div className="mt-2">
            {tags.map((tag) => (
              <span
                key={tag.name}
                className="inline-block my-2 bg-[#ff8b94] text-white text-xs px-2 py-1 rounded-full mr-2"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {excerpt && (
        <div className="prose pt-6 text-muted-foreground">{excerpt}</div>
      )}

      <div
        className="pt-6 text-foreground prose max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      {Array.isArray(faqs) && faqs.length > 0 && (
        <section aria-labelledby="guide-faq-heading" className="mt-10 space-y-3">
          <h2 id="guide-faq-heading" className="text-2xl font-bold">
            Frequently Asked Questions
          </h2>
          {faqs.map((item) => (
            <details key={item.q} className="border p-4 rounded-xl">
              <summary className="font-semibold cursor-pointer">
                {item.q}
              </summary>
              <p className="mt-2 text-gray-600">{item.a}</p>
            </details>
          ))}
        </section>
      )}

      <div className="mt-6 p-4 bg-[#ff8b94] text-white rounded-xl">
        <p className="text-center">
          Want more EV travel insights? Browse our latest guides or explore
          U.S. cities with EV-friendly hotel listings.
        </p>
        <div className="text-center mt-3 flex flex-wrap justify-center gap-3">
          <Link
            href="/blog"
            className="inline-block underline px-6 py-2 bg-primary text-white rounded-full hover:bg-primary/80 transition-all"
          >
            Explore More Blogs
          </Link>
          <Link
            href="/all-cities"
            className="inline-block underline px-6 py-2 bg-white text-gray-900 rounded-full hover:bg-gray-100 transition-all"
          >
            Browse All Cities
          </Link>
        </div>
      </div>
    </article>
  );
}
