"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { FiZap, FiAlertTriangle, FiCheckCircle, FiSliders } from "react-icons/fi";

const VEHICLE_PLUGS = [
  { id: "nacs", label: "Tesla / NACS Vehicle" },
  { id: "j1772", label: "Non-Tesla EV (J1772 / CCS1)" },
];

const HOTEL_CHARGERS = [
  { id: "j1772", label: "Hotel J1772 Level 2" },
  { id: "tesla", label: "Tesla Destination Wall Connector" },
  { id: "dcfc", label: "On-Site DC Fast (CCS / NACS)" },
];

const POWER_LEVELS = [
  { id: "shared", label: "Shared Circuit (6.0 kW)", kw: 6.0 },
  { id: "standard", label: "Standard L2 (7.6 kW)", kw: 7.6 },
  { id: "high", label: "Full L2 (11.0 kW)", kw: 11.0 },
];

const VEHICLE_CLASSES = [
  { id: "sedan", label: "EV Sedan (~3.8 mi/kWh)", miPerKwh: 3.8 },
  { id: "crossover", label: "EV Crossover / SUV (~3.2 mi/kWh)", miPerKwh: 3.2 },
  { id: "truck", label: "EV Truck / Large SUV (~2.3 mi/kWh)", miPerKwh: 2.3 },
];

function getCompatibility(vehiclePlug, hotelCharger) {
  if (hotelCharger === "dcfc") {
    if (vehiclePlug === "nacs") {
      return {
        status: "warning",
        headline: "CCS1 vs. NACS DC Adapter Check",
        detail:
          "Many hotel fast chargers are CCS1. Older or non-native Teslas need a CCS1-to-NACS DC adapter (or check if the property lists NACS plugs).",
      };
    }
    return {
      status: "ok",
      headline: "Direct CCS1 Fast-Charge (Check App/Fee)",
      detail:
        "Non-Tesla CCS1 vehicles plug directly into public CCS DC fast stalls. DC fast hotel chargers usually bill per kWh plus parking.",
    };
  }

  if (vehiclePlug === "nacs" && hotelCharger === "tesla") {
    return {
      status: "ok",
      headline: "Direct Plug-In — Zero Adapter Needed",
      detail:
        "Tesla / native NACS vehicles connect directly to Tesla Destination Wall Connectors. Arrive early if the hotel only has 1–2 stalls.",
    };
  }

  if (vehiclePlug === "nacs" && hotelCharger === "j1772") {
    return {
      status: "info",
      headline: "Use Your J1772-to-NACS AC Adapter",
      detail:
        "Works reliably across virtually all U.S. J1772 hotel chargers (Tesla ships this compact adapter with most vehicles). Watch for ChargePoint or Blink app activation.",
    };
  }

  if (vehiclePlug === "j1772" && hotelCharger === "j1772") {
    return {
      status: "ok",
      headline: "Universal Direct Fit — Zero Adapter Needed",
      detail:
        "All J1772/CCS1 non-Tesla EVs plug directly into hotel J1772 pedestals. Confirm garage valet rules and whether stalls are shared power.",
    };
  }

  return {
    status: "warning",
    headline: "Bring a NACS-to-J1772 AC Adapter (Check VIN Locks)",
    detail:
      "Non-Tesla EVs need a UL-certified NACS-to-J1772 AC adapter (48A+ rated). Note: a small share of commercial Tesla Wall Connectors are locked to Tesla VINs—call the hotel first.",
  };
}

export default function OvernightChargeCalculator({ compact = false }) {
  const [vehiclePlug, setVehiclePlug] = useState("j1772");
  const [hotelCharger, setHotelCharger] = useState("tesla");
  const [powerId, setPowerId] = useState("standard");
  const [vehicleClassId, setVehicleClassId] = useState("crossover");
  const [hours, setHours] = useState(9);

  const result = useMemo(() => {
    const compatibility = getCompatibility(vehiclePlug, hotelCharger);
    const vehicleClass =
      VEHICLE_CLASSES.find((v) => v.id === vehicleClassId) || VEHICLE_CLASSES[1];
    const power = POWER_LEVELS.find((p) => p.id === powerId) || POWER_LEVELS[1];

    if (hotelCharger === "dcfc") {
      const kwh = 35;
      const miles = Math.round(kwh * vehicleClass.miPerKwh);
      return {
        compatibility,
        kwhLabel: "~30–40 kWh (30–45 min session)",
        milesLabel: `~${miles} miles added before bed`,
        isDcfc: true,
      };
    }

    const grossKwh = power.kw * hours;
    // Account for ~90% AC onboard charging efficiency
    const netKwh = Math.round(grossKwh * 0.9);
    const estMiles = Math.round(netKwh * vehicleClass.miPerKwh);

    return {
      compatibility,
      kwhLabel: `~${netKwh} kWh overnight (${hours}h @ ${power.kw} kW)`,
      milesLabel: `~${estMiles} miles recovered by morning`,
      isDcfc: false,
    };
  }, [vehiclePlug, hotelCharger, powerId, vehicleClassId, hours]);

  function handleChange(setter, field, value) {
    setter(value);
    track("charge_calculator_update", { field, value: String(value) });
  }

  const badgeTone =
    result.compatibility.status === "ok"
      ? "border-emerald-200 bg-emerald-50 text-emerald-950"
      : result.compatibility.status === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-950"
      : "border-slate-200 bg-slate-50 text-slate-900";

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white ${
        compact ? "p-4 sm:p-5" : "p-6 sm:p-8"
      } shadow-xs space-y-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <FiSliders className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Overnight Hotel Charge &amp; Adapter Checker
            </h2>
            <p className="text-xs text-slate-500">
              Check adapter compatibility and typical overnight AC miles before you book.
            </p>
          </div>
        </div>
        {compact && (
          <Link
            href="/charge-calculator"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Full Calculator →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">
            1. Your EV Connector
          </span>
          <select
            value={vehiclePlug}
            onChange={(e) =>
              handleChange(setVehiclePlug, "vehiclePlug", e.target.value)
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {VEHICLE_PLUGS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">
            2. Hotel Station Type
          </span>
          <select
            value={hotelCharger}
            onChange={(e) =>
              handleChange(setHotelCharger, "hotelCharger", e.target.value)
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {HOTEL_CHARGERS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">
            3. EV Size / Efficiency
          </span>
          <select
            value={vehicleClassId}
            onChange={(e) =>
              handleChange(setVehicleClassId, "vehicleClassId", e.target.value)
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {VEHICLE_CLASSES.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-1">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">
              {result.isDcfc
                ? "4. Charger Speed Mode"
                : `4. Overnight Plug-In (${hours} hrs)`}
            </span>
            {result.isDcfc ? (
              <div className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                DC Fast Top-Up Mode (~50 kW)
              </div>
            ) : (
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="range"
                  min={4}
                  max={12}
                  step={1}
                  value={hours}
                  onChange={(e) =>
                    handleChange(setHours, "hours", Number(e.target.value))
                  }
                  aria-label="Overnight charging hours"
                  className="w-full accent-emerald-600"
                />
              </div>
            )}
          </label>
          {!result.isDcfc && (
            <select
              value={powerId}
              onChange={(e) =>
                handleChange(setPowerId, "powerId", e.target.value)
              }
              aria-label="Estimated Level 2 power output"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
            >
              {POWER_LEVELS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className={`rounded-xl border p-4 space-y-2 ${badgeTone}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            {result.compatibility.status === "warning" ? (
              <FiAlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            ) : (
              <FiCheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            <span>{result.compatibility.headline}</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-slate-900 ring-1 ring-slate-200">
              <FiZap className="w-3.5 h-3.5 text-emerald-600" />
              {result.milesLabel}
            </span>
            <span className="hidden sm:inline text-slate-600 font-medium">
              {result.kwhLabel}
            </span>
          </div>
        </div>
        <p className="text-xs leading-relaxed opacity-90">
          {result.compatibility.detail}
        </p>
        <p className="text-[11px] opacity-75">
          Illustrative AC range estimate (~90% charging efficiency). Actual hotel
          output depends on shared pedestal amperage, cold weather, and your EV&apos;s
          onboard AC charger limit.
        </p>
      </div>
    </div>
  );
}
