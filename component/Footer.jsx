import Link from "next/link";
import Image from "next/image";

const topCities = [
  { label: "Austin, TX", href: "/austin" },
  { label: "Orlando, FL", href: "/orlando" },
  { label: "Los Angeles, CA", href: "/los-angeles" },
  { label: "Washington, D.C.", href: "/washington" },
  { label: "Key West, FL", href: "/key-west" },
  { label: "Vail, CO", href: "/vail" },
];

const topGuides = [
  {
    label: "U.S. EV Road-Trip Corridors",
    href: "/corridors",
  },
  {
    label: "Overnight Charge Calculator",
    href: "/charge-calculator",
  },
  {
    label: "Hotel Parent Brands & Booking Sites",
    href: "/blog/best-hotel-chains-for-ev-charging-usa",
  },
  {
    label: "Hilton EV Charging Guide",
    href: "/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs",
  },
  {
    label: "Marriott EV Charging Guide",
    href: "/blog/marriott-ev-charging-hotels-guide",
  },
  {
    label: "Hyatt EV Charging Guide",
    href: "/blog/hyatt-ev-charging-hotels-guide",
  },
  {
    label: "Tesla NACS vs. J1772 Adapters",
    href: "/blog/tesla-nacs-vs-j1772-hotel-ev-charging-adapters",
  },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center space-x-2.5">
            <Image
              src="/images/evstayfinder.png"
              alt="EVStayFinder Logo"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <span className="text-lg font-bold text-white">
              EVStay<span className="text-emerald-400">Finder</span>
            </span>
          </Link>
          <p className="text-slate-400 text-sm leading-relaxed">
            U.S. directory of hotels with open EV charging stations sourced from
            NLR AFDC records. Always confirm live port status and parking fees
            with the property before arrival.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            Top EV Cities
          </h4>
          <ul className="space-y-2 text-sm">
            {topCities.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="text-slate-400 hover:text-emerald-400 transition"
                >
                  {c.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/all-cities"
                className="text-emerald-400 font-medium hover:underline"
              >
                View All 40 Cities →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            EV Travel Guides
          </h4>
          <ul className="space-y-2 text-sm">
            {topGuides.map((g) => (
              <li key={g.href}>
                <Link
                  href={g.href}
                  className="text-slate-400 hover:text-emerald-400 transition"
                >
                  {g.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            Transparency &amp; Legal
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href="/about"
                className="text-slate-400 hover:text-emerald-400 transition"
              >
                About EV Stay Finder
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-slate-400 hover:text-emerald-400 transition"
              >
                Report Outdated Charger / Contact
              </Link>
            </li>
            <li>
              <Link
                href="/disclaimer"
                className="text-slate-400 hover:text-emerald-400 transition"
              >
                Affiliate Disclaimer
              </Link>
            </li>
            <li>
              <Link
                href="/privacy"
                className="text-slate-400 hover:text-emerald-400 transition"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="text-slate-400 hover:text-emerald-400 transition"
              >
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500 px-4">
        &copy; {new Date().getFullYear()} EVStayFinder. Station records sourced
        from U.S. DOE / NLR AFDC. Contains affiliate booking links.
      </div>
    </footer>
  );
}
