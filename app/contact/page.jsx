import Link from "next/link";

const CANONICAL_URL = "https://evstayfinder.vercel.app/contact";
const OG_IMAGE = "https://evstayfinder.vercel.app/images/aboutPagePhoto.jpg";

export const metadata = {
  title: "Contact Us | EV Stay Finder - Your Guide to EV-Friendly Hotels",
  description:
    "Get in touch with EV Stay Finder for hotel listing updates, charger accuracy corrections, and feedback.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: "Contact Us | EV Stay Finder - Your Guide to EV-Friendly Hotels",
    description:
      "Reach out to EV Stay Finder for hotel listing updates, charger corrections, or general inquiries.",
    url: CANONICAL_URL,
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "EV Stay Finder - Contact Us",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | EV Stay Finder - Your Guide to EV-Friendly Hotels",
    description:
      "Contact EV Stay Finder for EV hotel directory corrections or inquiries.",
    images: [OG_IMAGE],
  },
};

export default function ContactPage() {
  return (
    <article className="max-w-4xl mx-auto p-6">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-4">Contact Us</h1>
        <p className="text-lg text-muted-foreground">
          Have a hotel EV charger correction, listing suggestion, or editorial
          question? Reach out to our team below.
        </p>
      </header>

      <section className="mb-12 rounded-2xl border border-gray-200 bg-gray-50 p-6">
        <h2 className="text-2xl font-semibold mb-4">Contact Details</h2>
        <p className="text-base text-muted-foreground mb-4">
          For directory corrections, outdated charger reports, or partnership
          inquiries, please email us directly:
        </p>
        <ul className="space-y-3">
          <li className="text-lg text-muted-foreground">
            <strong>Email:</strong>{" "}
            <a
              href="mailto:support@evstayfinder.com"
              className="text-emerald-700 font-semibold underline"
            >
              support@evstayfinder.com
            </a>
          </li>
        </ul>
      </section>

      <section className="text-center space-y-4">
        <p className="text-lg text-muted-foreground">
          Looking for EV-friendly lodging or charging tips before your trip?
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/all-cities"
            className="inline-block px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-full transition-all"
          >
            Browse All Cities
          </Link>
          <Link
            href="/blog"
            className="inline-block px-6 py-2 border border-gray-300 text-gray-900 rounded-full hover:bg-gray-50 transition-all"
          >
            Explore EV Travel Blog
          </Link>
        </div>
      </section>
    </article>
  );
}
