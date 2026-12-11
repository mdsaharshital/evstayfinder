import Image from "next/image";
import Link from "next/link";

const CANONICAL_URL = "https://evstayfinder.vercel.app/about";
const OG_IMAGE = "https://evstayfinder.vercel.app/images/aboutPagePhoto.jpg";

export const metadata = {
  title: "About Us | EV Stay Finder - Your Guide to EV-Friendly Hotels",
  description:
    "Learn more about EV Stay Finder, a U.S. directory and travel guide helping electric vehicle owners discover hotels with EV charging options.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: "About Us | EV Stay Finder - Your Guide to EV-Friendly Hotels",
    description:
      "EV Stay Finder helps electric vehicle travelers discover EV-friendly hotels and road trip charging guides across the USA.",
    url: CANONICAL_URL,
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "EV Stay Finder - About Us",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us | EV Stay Finder - Your Guide to EV-Friendly Hotels",
    description:
      "Discover how EV Stay Finder helps EV drivers plan overnight stays with charging options.",
    images: [OG_IMAGE],
  },
};

export default function AboutPage() {
  return (
    <article className="max-w-7xl mx-auto p-6">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-4">
          About EV Stay Finder
        </h1>
        <p className="text-lg text-muted-foreground">
          Your guide to EV-friendly hotels across the USA. Plan overnight stops
          with practical guides and city directories tailored to EV travelers.
        </p>
      </header>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-6">Our Mission</h2>
        <p className="text-lg text-muted-foreground mb-4">
          At EV Stay Finder, we help electric vehicle (EV) drivers discover
          hotels offering overnight charging options. As EV adoption grows,
          having reliable destination charging at your hotel makes long road
          trips simpler and more predictable.
        </p>
        <p className="text-lg text-muted-foreground">
          Whether you are planning an interstate road trip or a weekend getaway,
          we pair city-by-city hotel directories with practical tips on
          verifying charger availability before you arrive.
        </p>
      </section>

      <section className="mb-12">
        <div className="relative w-full h-80 overflow-hidden rounded-lg">
          <Image
            src="/images/aboutPagePhoto.jpg"
            alt="EV Road Trip"
            fill
            className="object-cover rounded-lg"
          />
        </div>
        <p className="mt-4 text-center text-muted-foreground">
          Plan overnight charging stops with confidence and confirm live charger
          status directly with your property before check-in.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-6">
          What EV Stay Finder Covers
        </h2>
        <ul className="list-disc pl-6 space-y-4">
          <li className="text-lg text-muted-foreground">
            U.S. city directories highlighting Tesla-friendly and general EV
            charging hotel options.
          </li>
          <li className="text-lg text-muted-foreground">
            Themed search hubs for Tesla charger hotels, universal EV charging
            stays, and pet-friendly EV travel.
          </li>
          <li className="text-lg text-muted-foreground">
            Practical editorial guides on spotting working hotel chargers,
            hotel chain EV programs, and road-trip etiquette.
          </li>
          <li className="text-lg text-muted-foreground">
            Transparent affiliate disclosures and encouragement to verify live
            port availability, connector types, and parking fees with each
            hotel.
          </li>
        </ul>
      </section>

      <section className="text-center mb-12">
        <h2 className="text-3xl font-semibold mb-4">Start Planning Your Stay</h2>
        <p className="text-lg text-muted-foreground mb-6">
          Browse our U.S. city directory or read our latest EV travel guides.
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
            Explore Our Blog
          </Link>
        </div>
      </section>
    </article>
  );
}
