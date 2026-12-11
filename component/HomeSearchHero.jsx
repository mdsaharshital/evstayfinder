"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import {
  FiSearch,
  FiZap,
  FiMapPin,
  FiCheckCircle,
  FiArrowRight,
  FiExternalLink,
} from "react-icons/fi";

export default function HomeSearchHero({ cities, hotels }) {
  const [query, setQuery] = useState("");
  const [plugFilter, setPlugFilter] = useState("all");

  const hotelCountsByCity = useMemo(() => {
    const map = new Map();
    for (const h of hotels) {
      map.set(h.citySlug, (map.get(h.citySlug) || 0) + 1);
    }
    return map;
  }, [hotels]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchesPlug = (hotel) => {
      if (plugFilter === "all") return true;
      const conns = (hotel.connectors || []).join(" ").toLowerCase();
      const net = (hotel.evNetwork || "").toLowerCase();
      if (plugFilter === "tesla") return /tesla|nacs/.test(conns) || /tesla/.test(net);
      if (plugFilter === "j1772") return /j1772/.test(conns);
      if (plugFilter === "dcfc") return (hotel.dcfcPorts || 0) > 0 || /combo|chademo/.test(conns);
      return true;
    };

    if (!q) {
      const topCities = [...cities]
        .sort(
          (a, b) =>
            (hotelCountsByCity.get(b.slug) || 0) -
            (hotelCountsByCity.get(a.slug) || 0)
        )
        .slice(0, 6);
      return { cityMatches: topCities, hotelMatches: [] };
    }

    const cityMatches = cities
      .filter((c) => {
        const hay = [c.title, c.state, ...(c.aliases || []), ...(c.tags || [])]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 5);

    const hotelMatches = hotels
      .filter((h) => {
        if (!matchesPlug(h)) return false;
        const hay = `${h.title} ${h.city} ${h.state} ${h.streetAddress || ""} ${
          h.evNetwork || ""
        }`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 6);

    return { cityMatches, hotelMatches };
  }, [query, plugFilter, cities, hotels, hotelCountsByCity]);

  const plugChips = [
    { id: "all", label: "All Plugs" },
    { id: "tesla", label: "Tesla / NACS" },
    { id: "j1772", label: "J1772" },
    { id: "dcfc", label: "DC Fast" },
  ];

  const getCityHref = (citySlug) =>
    plugFilter === "tesla"
      ? `/tesla-charger-hotels-in-${citySlug}`
      : `/${citySlug}`;

  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white px-6 py-10 sm:px-10 sm:py-14 shadow-xl border border-slate-800"
      aria-labelledby="homepage-hero-title"
    >
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-xs font-semibold text-emerald-300">
          <FiCheckCircle className="w-3.5 h-3.5" />
          <span>
            Backed by U.S. DOE / NLR AFDC Data • {hotels.length} Verified
            Hotels • {cities.length} U.S. Cities
          </span>
        </div>

        <h1
          id="homepage-hero-title"
          className="text-3xl sm:text-5xl font-bold tracking-tight text-white"
        >
          Find Hotels With Real EV Charging Across the USA
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
          Search verified Tesla Destination, J1772, and DC fast-charging hotels
          with exact port counts, street addresses, and instant booking links.
        </p>

        {/* Search & Plug Filter Box */}
        <div className="mt-6 bg-white rounded-2xl p-3 sm:p-4 text-left text-slate-900 shadow-2xl border border-slate-200">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <FiSearch className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or hotel (e.g. Austin, Hilton, Key West, Vail)..."
                aria-label="Search EV charging hotels by city or hotel name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <Link
              href={
                matches.cityMatches[0]
                  ? getCityHref(matches.cityMatches[0].slug)
                  : "/all-cities"
              }
              onClick={() =>
                track("home_search_submit", {
                  query: query.trim().slice(0, 40) || "empty",
                  plugFilter,
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 text-sm sm:text-base transition shrink-0"
            >
              <span>Explore Stays</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Plug Filter Pills */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Connector:
            </span>
            {plugChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setPlugFilter(chip.id);
                  track("home_plug_filter", { plugFilter: chip.id });
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  plugFilter === chip.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Live Results Panel */}
          <div className="mt-3 pt-3 border-t border-slate-100">
            {query.trim() === "" ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500">Popular:</span>
                {matches.cityMatches.map((city) => (
                  <Link
                    key={city.slug}
                    href={getCityHref(city.slug)}
                    onClick={() =>
                      track("city_card_click", {
                        citySlug: city.slug,
                        source: "hero_popular",
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-800 font-medium hover:bg-emerald-100 transition"
                  >
                    <FiMapPin className="w-3 h-3" />
                    {city.title} ({hotelCountsByCity.get(city.slug) || 0})
                  </Link>
                ))}
              </div>
            ) : matches.cityMatches.length === 0 &&
              matches.hotelMatches.length === 0 ? (
              <p className="text-xs text-slate-500">
                No exact match for &ldquo;{query}&rdquo;. Try a major city name
                or{" "}
                <Link
                  href="/all-cities"
                  className="text-emerald-700 font-semibold underline"
                >
                  browse all {cities.length} cities
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-3">
                {matches.cityMatches.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {matches.cityMatches.map((city) => (
                      <Link
                        key={city.slug}
                        href={getCityHref(city.slug)}
                        onClick={() =>
                          track("city_card_click", {
                            citySlug: city.slug,
                            source: "hero_search",
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-700 transition"
                      >
                        <FiMapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>
                          {city.title}, {city.state} (
                          {hotelCountsByCity.get(city.slug) || 0} hotels)
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {matches.hotelMatches.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matches.hotelMatches.map((hotel) => (
                      <div
                        key={hotel.slug}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/${hotel.citySlug}`}
                            className="block text-xs font-semibold text-slate-900 truncate hover:text-emerald-700"
                          >
                            {hotel.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 truncate">
                            {hotel.city}, {hotel.state} •{" "}
                            {hotel.evNetwork || "EV Charging"}
                            {hotel.level2Ports ? ` (${hotel.level2Ports} L2)` : ""}
                          </p>
                        </div>
                        <a
                          href={hotel.affiliateLink}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          onClick={() =>
                            track("hotel_affiliate_click", {
                              hotelSlug: hotel.slug,
                              citySlug: hotel.citySlug,
                              evNetwork: hotel.evNetwork || "unknown",
                              source: "hero_search",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-semibold shrink-0"
                        >
                          <span>Rates</span>
                          <FiExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quick Intent Shortcuts */}
        <div className="pt-2 flex flex-wrap justify-center gap-3 text-xs text-slate-300">
          <Link
            href="/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs"
            className="inline-flex items-center gap-1 hover:text-emerald-300 underline"
          >
            <FiZap className="w-3.5 h-3.5 text-emerald-400" />
            Hilton EV Charging Rules
          </Link>
          <span>•</span>
          <Link
            href="/blog/best-hotel-chains-for-ev-charging-usa"
            className="hover:text-emerald-300 underline"
          >
            Best Hotel Brands for EVs
          </Link>
          <span>•</span>
          <Link
            href="/blog/how-to-filter-and-verify-hotel-ev-chargers"
            className="hover:text-emerald-300 underline"
          >
            How to Verify On-Site Chargers
          </Link>
        </div>
      </div>
    </section>
  );
}
