"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { track } from "@vercel/analytics";
import {
  FiSearch,
  FiZap,
  FiMapPin,
  FiExternalLink,
  FiMap,
  FiGrid,
  FiNavigation,
  FiShare2,
  FiCheck,
  FiFlag,
  FiShield,
  FiSliders,
} from "react-icons/fi";
import CityHotelMap from "component/CityHotelMap";
import OvernightChargeCalculator from "component/OvernightChargeCalculator";

function getPortWaitTier(hotel) {
  const totalPorts = (hotel.level2Ports || 0) + (hotel.dcfcPorts || 0);
  if (totalPorts >= 4) {
    return {
      label: `Low Wait Risk (${totalPorts} Ports)`,
      tone: "bg-emerald-50 text-emerald-800 border-emerald-200",
    };
  }
  if (totalPorts >= 2) {
    return {
      label: `${totalPorts} Dedicated Ports`,
      tone: "bg-slate-100 text-slate-700 border-slate-200",
    };
  }
  if (totalPorts === 1) {
    return {
      label: "1 Port — Arrive Early",
      tone: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return null;
}

export default function CityDirectoryExplorer({ city, hotels, prefix }) {
  const [search, setSearch] = useState("");
  const [plugFilter, setPlugFilter] = useState("all");
  const [sortBy, setSortBy] = useState("ports");
  const [viewMode, setViewMode] = useState("grid");
  const [copied, setCopied] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);

  async function handleCopyCityLink() {
    try {
      const shareUrl = `https://evstayfinder.vercel.app/${city.slug}`;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      track("city_share_click", {
        citySlug: city.slug,
        prefix: prefix || "city",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const filteredHotels = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = hotels.filter((h) => {
      if (q) {
        const hay = `${h.title} ${h.streetAddress || ""} ${
          h.evNetwork || ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const conns = (h.connectors || []).join(" ").toLowerCase();
      const net = (h.evNetwork || "").toLowerCase();
      const totalPorts = (h.level2Ports || 0) + (h.dcfcPorts || 0);

      if (plugFilter === "tesla") {
        return /tesla|nacs/.test(conns) || /tesla/.test(net);
      }
      if (plugFilter === "j1772") {
        return /j1772/.test(conns);
      }
      if (plugFilter === "dcfc") {
        return (h.dcfcPorts || 0) > 0 || /combo|chademo/.test(conns);
      }
      if (plugFilter === "multi") {
        return totalPorts >= 4;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "ports") {
        const pa = (a.level2Ports || 0) + (a.dcfcPorts || 0) * 2;
        const pb = (b.level2Ports || 0) + (b.dcfcPorts || 0) * 2;
        return pb - pa || a.title.localeCompare(b.title);
      }
      return a.title.localeCompare(b.title);
    });
  }, [hotels, search, plugFilter, sortBy]);

  if (hotels.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <p className="text-slate-700">
          We do not have verified matching hotel listings published for this
          filter in {city.title} yet. Browse all {city.title} EV hotels or
          explore our other covered U.S. cities and EV travel guides below.
        </p>
        <div className="flex flex-wrap gap-4 text-sm font-semibold">
          {prefix && (
            <Link
              href={`/${city.slug}`}
              className="text-emerald-700 underline"
            >
              View All EV Hotels in {city.title}
            </Link>
          )}
          <Link href="/all-cities" className="text-emerald-700 underline">
            Browse All EV-Friendly Cities
          </Link>
          <Link href="/blog" className="text-emerald-700 underline">
            Read EV Charging Hotel Guides
          </Link>
        </div>
      </div>
    );
  }

  const lowWaitCount = useMemo(
    () =>
      hotels.filter((h) => (h.level2Ports || 0) + (h.dcfcPorts || 0) >= 4).length,
    [hotels]
  );

  const filterChips = [
    { id: "all", label: `All (${hotels.length})` },
    { id: "tesla", label: "Tesla / NACS" },
    { id: "j1772", label: "J1772" },
    { id: "dcfc", label: "DC Fast" },
    {
      id: "multi",
      label:
        lowWaitCount > 0
          ? `4+ Ports Low Wait (${lowWaitCount})`
          : "4+ Ports",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Interactive Filter, Search, Sort & Map Toggle Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Filter ${hotels.length} hotels in ${city.title} by name or street...`}
              aria-label={`Filter EV hotels in ${city.title}`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort hotels"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="ports">Sort: Most Chargers First</option>
              <option value="alpha">Sort: Name (A–Z)</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setViewMode("grid");
                  track("city_view_toggle", {
                    citySlug: city.slug,
                    viewMode: "grid",
                  });
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FiGrid className="w-3.5 h-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("map");
                  track("city_view_toggle", {
                    citySlug: city.slug,
                    viewMode: "map",
                  });
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === "map"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FiMap className="w-3.5 h-3.5" />
                Pin Map
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                setPlugFilter(chip.id);
                track("city_plug_filter", {
                  citySlug: city.slug,
                  plugFilter: chip.id,
                });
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
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">
              Showing {filteredHotels.length} of {hotels.length}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !showCalculator;
                setShowCalculator(next);
                track("city_calculator_toggle", {
                  citySlug: city.slug,
                  open: next,
                });
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                showCalculator
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
              }`}
            >
              <FiSliders className="w-3.5 h-3.5" />
              Adapter &amp; Range Check
            </button>
            <button
              type="button"
              onClick={handleCopyCityLink}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <FiCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Link Copied
                </>
              ) : (
                <>
                  <FiShare2 className="w-3.5 h-3.5" />
                  Copy City Link
                </>
              )}
            </button>
            <a
              href={`mailto:support@evstayfinder.com?subject=${encodeURIComponent(
                `Charger Update Report: ${city.title}${city.state ? `, ${city.state}` : ""}`
              )}`}
              onClick={() =>
                track("charger_report_click", {
                  citySlug: city.slug,
                  prefix: prefix || "city",
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-amber-400 hover:text-amber-700 transition"
            >
              <FiFlag className="w-3 h-3" />
              Report Outdated Charger
            </a>
          </div>
        </div>
      </div>

      {showCalculator && <OvernightChargeCalculator compact />}

      {/* Interactive Pin Map View */}
      {viewMode === "map" && (
        <CityHotelMap hotels={filteredHotels} cityTitle={city.title} />
      )}

      {/* Hotel Cards Grid */}
      {filteredHotels.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-2">
          <p className="text-sm text-slate-700">
            No hotels in {city.title} match that filter combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setPlugFilter("all");
            }}
            className="text-xs font-semibold text-emerald-700 underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => {
            const waitTier = getPortWaitTier(hotel);
            const hasCoords =
              typeof hotel.latitude === "number" &&
              typeof hotel.longitude === "number";

            return (
              <div
                key={hotel.slug}
                className="flex flex-col rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md hover:border-emerald-500 transition duration-200 overflow-hidden"
              >
              {hotel.image?.src ? (
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={hotel.image.src}
                    alt={hotel.title}
                    fill
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="bg-slate-900 px-5 py-3.5 text-white flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-400">
                    <FiZap className="w-3.5 h-3.5" />
                    {hotel.evNetwork || "EV Charging"}
                  </span>
                  {(hotel.level2Ports || hotel.dcfcPorts) && (
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                      {[
                        hotel.level2Ports ? `${hotel.level2Ports} L2` : null,
                        hotel.dcfcPorts ? `${hotel.dcfcPorts} DCFC` : null,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-col p-5 flex-grow text-slate-900">
                <h3 className="text-lg font-bold leading-snug mb-2">
                  {hotel.title}
                </h3>

                {hotel.streetAddress && (
                  <p className="text-xs text-slate-600 flex items-start gap-1.5 mb-3">
                    <FiMapPin className="mt-0.5 shrink-0 text-slate-400" />
                    <span>
                      {hotel.streetAddress}, {hotel.city}, {hotel.state}
                      {hotel.zip ? ` ${hotel.zip}` : ""}
                    </span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  {waitTier && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${waitTier.tone}`}
                    >
                      <FiShield className="w-3 h-3 shrink-0" />
                      {waitTier.label}
                    </span>
                  )}
                  {hotel.verifiedAt && (
                    <span className="rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 text-[11px] text-slate-600">
                      AFDC: {hotel.verifiedAt}
                    </span>
                  )}
                </div>

                {Array.isArray(hotel.tags) && hotel.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {hotel.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-slate-500 mb-4">
                  Verify live charger status &amp; parking fees with the front
                  desk before arrival.
                </p>

                <div className="mt-auto flex items-center gap-2">
                  <a
                    href={hotel.affiliateLink}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() =>
                      track("hotel_affiliate_click", {
                        hotelSlug: hotel.slug,
                        citySlug: hotel.citySlug,
                        evNetwork: hotel.evNetwork || "unknown",
                        source: "city_grid",
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition"
                    aria-label={`Check rates and availability for ${hotel.title}`}
                  >
                    <span>Check Rates</span>
                    <FiExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {hasCoords && (
                    <a
                      href={`https://api.plugshare.com/view/map?latitude=${hotel.latitude}&longitude=${hotel.longitude}&spanLat=0.02&spanLng=0.02`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Check live PlugShare driver check-ins nearby"
                      aria-label={`Check live PlugShare reports near ${hotel.title}`}
                      onClick={() =>
                        track("plugshare_check_click", {
                          hotelSlug: hotel.slug,
                          citySlug: hotel.citySlug,
                        })
                      }
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 px-2.5 py-2 text-[11px] font-semibold text-slate-700 transition"
                    >
                      PlugShare
                    </a>
                  )}
                  {hotel.streetAddress && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${hotel.title} ${hotel.streetAddress} ${hotel.city} ${hotel.state}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in Google Maps"
                      aria-label={`View ${hotel.title} on Google Maps`}
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 p-2.5 text-slate-600 transition"
                    >
                      <FiNavigation className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
