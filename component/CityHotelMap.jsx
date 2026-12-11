"use client";

import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import {
  FiZap,
  FiMapPin,
  FiExternalLink,
  FiPlus,
  FiMinus,
  FiNavigation,
} from "react-icons/fi";

function lonToTileX(lon, zoom) {
  return ((lon + 180) / 360) * Math.pow(2, zoom);
}

function latToTileY(lat, zoom) {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom)
  );
}

const COLS = 4;
const ROWS = 2;

export default function CityHotelMap({ hotels, cityTitle }) {
  const geoHotels = useMemo(
    () =>
      hotels.filter(
        (h) =>
          typeof h.latitude === "number" &&
          typeof h.longitude === "number" &&
          Number.isFinite(h.latitude) &&
          Number.isFinite(h.longitude)
      ),
    [hotels]
  );

  const defaultZoom = useMemo(() => {
    if (geoHotels.length <= 1) return 13;
    const lats = geoHotels.map((h) => h.latitude);
    const lons = geoHotels.map((h) => h.longitude);
    const spanLat = Math.max(...lats) - Math.min(...lats);
    const spanLon = Math.max(...lons) - Math.min(...lons);
    const span = Math.max(spanLat, spanLon);
    if (span < 0.04) return 13;
    if (span < 0.1) return 12;
    if (span < 0.25) return 11;
    return 10;
  }, [geoHotels]);

  const [zoomOffset, setZoomOffset] = useState(0);
  const [selectedSlug, setSelectedSlug] = useState(null);

  const zoom = Math.max(9, Math.min(15, defaultZoom + zoomOffset));

  const mapData = useMemo(() => {
    if (geoHotels.length === 0) return null;
    const lats = geoHotels.map((h) => h.latitude);
    const lons = geoHotels.map((h) => h.longitude);
    const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const centerLon = (Math.min(...lons) + Math.max(...lons)) / 2;

    const centerX = lonToTileX(centerLon, zoom);
    const centerY = latToTileY(centerLat, zoom);
    const originX = centerX - COLS / 2;
    const originY = centerY - ROWS / 2;

    const minTileX = Math.floor(originX);
    const maxTileX = Math.floor(originX + COLS);
    const minTileY = Math.floor(originY);
    const maxTileY = Math.floor(originY + ROWS);
    const maxIndex = Math.pow(2, zoom) - 1;

    const tiles = [];
    for (let tx = minTileX; tx <= maxTileX; tx++) {
      for (let ty = minTileY; ty <= maxTileY; ty++) {
        if (ty < 0 || ty > maxIndex) continue;
        const wrappedX = ((tx % (maxIndex + 1)) + (maxIndex + 1)) % (maxIndex + 1);
        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
          leftPct: ((tx - originX) / COLS) * 100,
          topPct: ((ty - originY) / ROWS) * 100,
        });
      }
    }

    const pins = geoHotels
      .map((hotel) => {
        const px = lonToTileX(hotel.longitude, zoom);
        const py = latToTileY(hotel.latitude, zoom);
        const leftPct = ((px - originX) / COLS) * 100;
        const topPct = ((py - originY) / ROWS) * 100;
        return { hotel, leftPct, topPct };
      })
      .filter(
        (p) =>
          p.leftPct >= 2 &&
          p.leftPct <= 98 &&
          p.topPct >= 4 &&
          p.topPct <= 96
      );

    return { tiles, pins };
  }, [geoHotels, zoom]);

  const activeHotel =
    geoHotels.find((h) => h.slug === selectedSlug) || geoHotels[0] || null;

  if (!mapData || geoHotels.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Coordinates are unavailable for this filter selection. Switch back to
        Grid View to inspect hotel addresses.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative w-full aspect-[2/1] min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs select-none">
        {mapData.tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.url}
            alt=""
            loading="lazy"
            draggable={false}
            style={{
              position: "absolute",
              left: `${tile.leftPct}%`,
              top: `${tile.topPct}%`,
              width: `${100 / COLS}%`,
              height: `${100 / ROWS}%`,
              maxWidth: "none",
            }}
          />
        ))}

        {/* Interactive Hotel Pins */}
        {mapData.pins.map(({ hotel, leftPct, topPct }) => {
          const isSelected = activeHotel?.slug === hotel.slug;
          const totalPorts =
            (hotel.level2Ports || 0) + (hotel.dcfcPorts || 0);
          return (
            <button
              key={hotel.slug}
              type="button"
              onClick={() => {
                setSelectedSlug(hotel.slug);
                track("map_pin_select", {
                  hotelSlug: hotel.slug,
                  citySlug: hotel.citySlug,
                });
              }}
              title={`${hotel.title}${totalPorts ? ` (${totalPorts} ports)` : ""}`}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: "translate(-50%, -100%)",
              }}
              className={`absolute z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-md transition cursor-pointer ${
                isSelected
                  ? "bg-slate-900 text-emerald-300 ring-2 ring-emerald-400 z-20 scale-110"
                  : "bg-emerald-600 text-white hover:bg-slate-900"
              }`}
            >
              <FiZap className="w-3 h-3" />
              <span>{totalPorts > 0 ? totalPorts : "EV"}</span>
            </button>
          );
        })}

        {/* Zoom Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-col rounded-xl bg-white/95 border border-slate-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setZoomOffset((z) => z + 1)}
            aria-label="Zoom in map"
            className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-200 cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomOffset((z) => z - 1)}
            aria-label="Zoom out map"
            className="p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <FiMinus className="w-4 h-4" />
          </button>
        </div>

        {/* City Map Badge */}
        <div className="absolute top-3 left-3 z-20 rounded-full bg-slate-900/85 text-white px-3 py-1 text-xs font-semibold">
          {cityTitle} • {mapData.pins.length} of {geoHotels.length} hotels in
          view
        </div>

        {/* OSM Attribution */}
        <div className="absolute bottom-1.5 right-2 z-20 rounded bg-white/85 px-2 py-0.5 text-[10px] text-slate-600">
          © OpenStreetMap contributors
        </div>
      </div>

      {/* Selected Hotel Spotlight Card */}
      {activeHotel && (
        <div className="rounded-2xl bg-white border border-emerald-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 text-emerald-300 px-2.5 py-0.5 text-[11px] font-semibold">
                <FiZap className="w-3 h-3" />
                {activeHotel.evNetwork || "EV Charging"}
              </span>
              {(activeHotel.level2Ports || activeHotel.dcfcPorts) && (
                <span className="text-xs font-semibold text-slate-700">
                  {[
                    activeHotel.level2Ports
                      ? `${activeHotel.level2Ports} Level 2`
                      : null,
                    activeHotel.dcfcPorts
                      ? `${activeHotel.dcfcPorts} DC Fast`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </span>
              )}
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              {activeHotel.title}
            </h3>

            {activeHotel.streetAddress && (
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <FiMapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {activeHotel.streetAddress}, {activeHotel.city},{" "}
                  {activeHotel.state}
                  {activeHotel.zip ? ` ${activeHotel.zip}` : ""}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${activeHotel.title} ${activeHotel.streetAddress || ""} ${
                  activeHotel.city
                } ${activeHotel.state}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition"
            >
              <FiNavigation className="w-3.5 h-3.5" />
              Google Maps
            </a>
            <a
              href={activeHotel.affiliateLink}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              onClick={() =>
                track("hotel_affiliate_click", {
                  hotelSlug: activeHotel.slug,
                  citySlug: activeHotel.citySlug,
                  evNetwork: activeHotel.evNetwork || "unknown",
                  source: "city_map_spotlight",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-sm font-semibold text-white shadow-xs transition"
            >
              <span>Check Rates</span>
              <FiExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
