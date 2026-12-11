import Link from "next/link";
import OvernightChargeCalculator from "component/OvernightChargeCalculator";

const URL = "https://evstayfinder.vercel.app/charge-calculator";

const FAQS = [
  {
    q: "How many miles of range does a hotel Level 2 EV charger add overnight?",
    a: "On a typical U.S. hotel Level 2 pedestal running at 6.0 kW to 11.0 kW over an 8–10 hour overnight stay, most EVs recover roughly 45–95 kWh (about 140 to 300+ miles depending on vehicle efficiency and whether dual plugs share a circuit).",
  },
  {
    q: "Can non-Tesla EVs charge overnight at hotels with Tesla Destination Chargers?",
    a: "Often yes for AC Level 2 overnight charging if you pack a UL-certified NACS-to-J1772 AC adapter and the property has not set its Tesla Wall Connectors to Tesla-VIN-only access. Note that NACS-to-J1772 adapters do not work on DC Tesla Superchargers.",
  },
  {
    q: "Why check hotel port count instead of just relying on a booking site's EV checkbox?",
    a: "Generic booking checkboxes treat a hotel with 1 shared plug the same as a hotel with 8 dedicated Level 2 stalls. Checking exact port counts and recent driver reports on PlugShare prevents arriving to an occupied or blocked single stall.",
  },
];

export function generateMetadata() {
  const title = "Overnight Hotel EV Charging & Adapter Calculator | EVStayFinder";
  const description =
    "Check whether your Tesla or non-Tesla EV needs a NACS/J1772 adapter for a hotel charger and estimate how many miles you will recover overnight.";

  return {
    title,
    description,
    keywords:
      "hotel EV charging calculator, overnight Level 2 charging miles, NACS to J1772 hotel adapter, Tesla destination charger hotel calculator",
    alternates: {
      canonical: URL,
    },
    openGraph: {
      title,
      description,
      url: URL,
      siteName: "EVStayFinder",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function ChargeCalculatorPage() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Overnight Hotel EV Charging & Adapter Calculator",
    url: URL,
    applicationCategory: "TravelApplication",
    operatingSystem: "Any",
    description:
      "Free interactive EV road-trip tool to verify Tesla NACS vs. J1772 hotel plug compatibility and estimate overnight Level 2 mileage recovery.",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 sm:p-8 text-white shadow-xs">
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            Free EV Road-Trip Tool
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
            Overnight Hotel EV Charge &amp; Adapter Calculator
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Stop guessing whether a hotel&apos;s plug fits your EV or recovers
            enough range by morning. Test your connector compatibility and
            overnight mileage below, then browse verified U.S. hotel ports.
          </p>
        </header>

        <OvernightChargeCalculator />

        <section aria-labelledby="next-steps-heading" className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 id="next-steps-heading" className="font-bold text-slate-900">
              Avoid Single-Plug Hotel Roulette
            </h2>
            <p className="text-sm text-slate-600">
              Browse 470 DOE/NREL AFDC-verified hotels across 40 U.S. cities,
              sorted by port count with 1-click PlugShare verification links.
            </p>
            <Link
              href="/all-cities"
              className="inline-flex items-center text-sm font-semibold text-emerald-700 hover:underline"
            >
              Browse All 40 U.S. Cities →
            </Link>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 className="font-bold text-slate-900">
              Plan Multi-Day Highway &amp; Park Stops
            </h2>
            <p className="text-sm text-slate-600">
              Link overnight Level 2 stays along Pacific Coast Highway, East Coast
              I-95, and Mountain West National Park gateways.
            </p>
            <Link
              href="/corridors"
              className="inline-flex items-center text-sm font-semibold text-emerald-700 hover:underline"
            >
              Explore EV Road-Trip Corridors →
            </Link>
          </div>
        </section>

        <section aria-labelledby="calc-faq-heading" className="space-y-3">
          <h2 id="calc-faq-heading" className="text-2xl font-bold text-slate-900">
            Hotel EV Charging Calculator FAQs
          </h2>
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <summary className="cursor-pointer font-semibold text-slate-900">
                {faq.q}
              </summary>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </section>
      </main>
    </>
  );
}
