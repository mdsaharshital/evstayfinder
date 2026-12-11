import React from "react";
import Link from "next/link";

const faqs = [
  {
    q: "How do I filter for hotels with EV charging and verify chargers are actually on-site?",
    a: "Use the EV charging amenity filter on booking sites or start on EVStayFinder (backed by U.S. NLR AFDC station data), then verify the station street address matches the hotel's own lot and call the front desk before your cancellation deadline.",
  },
  {
    q: "Which hotel parent brands and booking websites are best for EV charging?",
    a: "Hilton (Homewood Suites, Hampton Inn), Marriott (Residence Inn, Courtyard), and Hyatt (Hyatt House, Hyatt Place) lead for extended stays and business travel, while Best Western and Choice Hotels offer strong budget surface-lot coverage. Aggregators like Trip.com and Booking.com help compare rates—pair them with EVStayFinder to check exact connector types.",
  },
  {
    q: "Does Hilton offer EV charging at all locations, and can I reserve a charging spot?",
    a: "No—Hilton offers EV charging only at select franchised properties, though its North American rollout is adding Tesla Universal Wall Connectors (NACS + J1772). Charging stalls operate first-come, first-served and generally cannot be reserved in advance.",
  },
  {
    q: "What EV plug types do hotels use, and are there charging or parking fees?",
    a: "Most hotels offer Level 2 J1772, Tesla Destination (NACS), or Tesla Universal Wall Connectors. Some properties provide complimentary charging for guests while others charge network, kWh, valet, or nightly garage fees—always verify directly with the hotel.",
  },
];

const HomeFAQSection = () => {
  const faqSchema = {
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
  };

  return (
    <section className="mt-14 max-w-3xl mx-auto space-y-4">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <h2 className="text-2xl font-bold text-center text-slate-900">
        FAQs About Hotel EV Charging, Brands &amp; Verification
      </h2>
      {faqs.map((item) => (
        <details
          key={item.q}
          className="bg-white border border-slate-200 cursor-pointer p-4 rounded-xl hover:border-emerald-400 transition"
        >
          <summary className="font-semibold text-slate-900">{item.q}</summary>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.a}</p>
        </details>
      ))}
      <div className="pt-2 text-center text-sm flex flex-wrap justify-center gap-4">
        <Link
          href="/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs"
          className="text-emerald-700 font-medium underline"
        >
          Hilton EV Charging Guide
        </Link>
        <Link
          href="/blog/best-hotel-chains-for-ev-charging-usa"
          className="text-emerald-700 font-medium underline"
        >
          Hotel Parent Brand Comparison
        </Link>
        <Link
          href="/blog/how-to-filter-and-verify-hotel-ev-chargers"
          className="text-emerald-700 font-medium underline"
        >
          Charger Verification Checklist
        </Link>
      </div>
    </section>
  );
};

export default HomeFAQSection;
