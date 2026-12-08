import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CITIES_PATH = path.join(ROOT, "data", "cities.json");
const HOTELS_PATH = path.join(ROOT, "data", "hotels.json");
const INBOX_DIR = path.join(ROOT, "data", "inbox");
const ENV_LOCAL_PATH = path.join(ROOT, ".env.local");

interface CityRecord {
  title: string;
  slug: string;
  state: string;
  aliases?: string[];
}

interface HotelRecord {
  id: string;
  title: string;
  slug: string;
  citySlug: string;
  city: string;
  state: string;
  streetAddress: string | null;
  zip: string | null;
  latitude: number | null;
  longitude: number | null;
  evNetwork: string | null;
  connectors: string[];
  level2Ports: number | null;
  dcfcPorts: number | null;
  petFriendly: boolean | null;
  chargingFee: string | null;
  tags: string[];
  affiliateLink: string;
  customAffiliateLink?: boolean;
  image: { src: string; width: number; height: number } | null;
  source: "NLR_AFDC" | "CSV";
  verifiedAt: string;
}

interface AfdcStation {
  id: number;
  station_name?: string;
  street_address?: string | null;
  city?: string;
  state?: string;
  zip?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  ev_network?: string | null;
  ev_connector_types?: string[] | null;
  ev_level2_evse_num?: number | null;
  ev_dc_fast_num?: number | null;
  date_last_confirmed?: string | null;
}

function parseEnvFile(filePath: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return result;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function cleanHotelName(raw: string): string {
  return raw
    .replace(
      /\s*[-–|]\s*(Tesla Destination( Charger)?|Tesla Supercharger|ChargePoint|Blink|EVgo|SemaConnect|Volta|Shell Recharge|FLO)\b.*$/i,
      ""
    )
    .replace(
      /\s*\((Tesla Destination|ChargePoint|Blink|EVgo)\)\s*$/i,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeAddress(addr: string | null | undefined): string {
  if (!addr) return "";
  return addr
    .toLowerCase()
    .replace(/[.,#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildAffiliateLink(
  title: string,
  cityTitle: string,
  state: string,
  template: string
): string {
  const query = `${title} ${cityTitle}${state ? ` ${state}` : ""}`.trim();
  const destUrl = `https://www.trip.com/hotels/list?keyword=${encodeURIComponent(
    query
  )}`;
  if (!template) return destUrl;
  return template
    .replace(/\{url\}/g, encodeURIComponent(destUrl))
    .replace(/\{rawUrl\}/g, destUrl)
    .replace(/\{query\}/g, encodeURIComponent(query));
}

function deriveVerifiedTags(hotel: {
  connectors: string[];
  evNetwork: string | null;
  level2Ports: number | null;
  dcfcPorts: number | null;
  petFriendly: boolean | null;
}): string[] {
  const tags: string[] = [];
  const hasTesla =
    hotel.connectors.some((c) => /tesla|nacs/i.test(c)) ||
    (hotel.evNetwork ? /tesla/i.test(hotel.evNetwork) : false);
  if (hasTesla) tags.push("Tesla Charger");
  if (hotel.connectors.some((c) => /j1772$/i.test(c))) tags.push("J1772");
  if (
    (hotel.dcfcPorts && hotel.dcfcPorts > 0) ||
    hotel.connectors.some((c) => /combo|chademo/i.test(c))
  ) {
    tags.push("DC Fast Charging");
  }
  if (hotel.level2Ports && hotel.level2Ports > 0) {
    tags.push("Level 2 EV");
  }
  if (hotel.petFriendly === true) {
    tags.push("Pet Friendly");
  }
  return tags;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function parseOptionalInt(val: string | undefined): number | null {
  if (!val || !val.trim()) return null;
  const n = Number.parseInt(val.trim(), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function parseOptionalBool(val: string | undefined): boolean | null {
  if (!val || !val.trim()) return null;
  const lower = val.trim().toLowerCase();
  if (lower === "true" || lower === "yes" || lower === "1") return true;
  if (lower === "false" || lower === "no" || lower === "0") return false;
  return null;
}

function getArgValue(prefix: string): string | null {
  const arg = process.argv.find((a) => a.startsWith(prefix));
  return arg ? arg.slice(prefix.length).trim() : null;
}

function mergeHotelIntoMap(
  map: Map<string, HotelRecord>,
  incoming: HotelRecord
) {
  const addrKey = normalizeAddress(incoming.streetAddress);
  const dedupeKey = addrKey
    ? `${incoming.citySlug}::addr::${addrKey}`
    : `${incoming.citySlug}::title::${incoming.title.toLowerCase()}`;

  const existing = map.get(dedupeKey);
  if (!existing) {
    map.set(dedupeKey, incoming);
    return;
  }

  // Merge verified connector & port totals if multiple charger banks exist at same hotel
  const mergedConnectors = Array.from(
    new Set([...existing.connectors, ...incoming.connectors])
  );
  const l2 =
    existing.level2Ports !== null || incoming.level2Ports !== null
      ? (existing.level2Ports || 0) + (incoming.level2Ports || 0)
      : null;
  const dcfc =
    existing.dcfcPorts !== null || incoming.dcfcPorts !== null
      ? (existing.dcfcPorts || 0) + (incoming.dcfcPorts || 0)
      : null;

  const merged: HotelRecord = {
    ...existing,
    connectors: mergedConnectors,
    level2Ports: l2,
    dcfcPorts: dcfc,
    evNetwork: existing.evNetwork || incoming.evNetwork,
    petFriendly:
      incoming.petFriendly !== null ? incoming.petFriendly : existing.petFriendly,
    chargingFee:
      incoming.chargingFee !== null ? incoming.chargingFee : existing.chargingFee,
    affiliateLink: incoming.customAffiliateLink
      ? incoming.affiliateLink
      : existing.affiliateLink,
    customAffiliateLink:
      existing.customAffiliateLink || incoming.customAffiliateLink,
    image: incoming.image || existing.image,
    verifiedAt: incoming.verifiedAt,
  };
  merged.tags = deriveVerifiedTags(merged);
  map.set(dedupeKey, merged);
}

async function importFromAfdc(
  cities: CityRecord[],
  existingHotels: HotelRecord[],
  apiKey: string,
  affiliateTemplate: string
): Promise<HotelRecord[]> {
  const cityFilter = getArgValue("--city=");
  const stateFilter = getArgValue("--state=");
  const maxPerCityRaw = getArgValue("--max-per-city=");
  const maxPerCity = maxPerCityRaw ? Number.parseInt(maxPerCityRaw, 10) : 25;

  const targetCities = cities.filter((c) => {
    if (cityFilter && c.slug !== cityFilter.toLowerCase()) return false;
    if (stateFilter && c.state.toUpperCase() !== stateFilter.toUpperCase()) {
      return false;
    }
    return true;
  });

  if (targetCities.length === 0) {
    throw new Error("No matching cities found in data/cities.json.");
  }

  const states = Array.from(new Set(targetCities.map((c) => c.state)));
  const stationsByState = new Map<string, AfdcStation[]>();

  for (const state of states) {
    const url = `https://developer.nlr.gov/api/alt-fuel-stations/v1.json?fuel_type=ELEC&facility_type=HOTEL&status=E&limit=all&state=${encodeURIComponent(
      state
    )}&api_key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`NLR AFDC API error for ${state} (${res.status}): ${body}`);
    }
    const json = (await res.json()) as { fuel_stations?: AfdcStation[] };
    stationsByState.set(state, json.fuel_stations || []);
    console.log(
      `[import:hotels] Fetched ${state}: ${(json.fuel_stations || []).length} open hotel charging stations`
    );
  }

  const hotelMap = new Map<string, HotelRecord>();
  for (const h of existingHotels) {
    mergeHotelIntoMap(hotelMap, h);
  }

  const today = new Date().toISOString().slice(0, 10);

  for (const city of targetCities) {
    const stateStations = stationsByState.get(city.state) || [];
    const aliases = new Set(
      [city.title, ...(city.aliases || [])].map((a) => a.toLowerCase())
    );
    const matching = stateStations.filter((st) =>
      aliases.has((st.city || "").trim().toLowerCase())
    );

    const cityBucket = new Map<string, HotelRecord>();
    for (const st of matching) {
      const rawName = (st.station_name || "").trim();
      if (!rawName) continue;
      const cleanName = cleanHotelName(rawName) || rawName;
      const connectors = Array.isArray(st.ev_connector_types)
        ? st.ev_connector_types.map((c) => String(c).toUpperCase())
        : [];
      const level2Ports =
        typeof st.ev_level2_evse_num === "number" ? st.ev_level2_evse_num : null;
      const dcfcPorts =
        typeof st.ev_dc_fast_num === "number" ? st.ev_dc_fast_num : null;
      const evNetwork = st.ev_network || null;

      const record: HotelRecord = {
        id: `afdc-${st.id}`,
        title: cleanName,
        slug: slugify(`${cleanName}-${city.slug}`),
        citySlug: city.slug,
        city: st.city || city.title,
        state: st.state || city.state,
        streetAddress: st.street_address || null,
        zip: st.zip || null,
        latitude: typeof st.latitude === "number" ? st.latitude : null,
        longitude: typeof st.longitude === "number" ? st.longitude : null,
        evNetwork,
        connectors,
        level2Ports,
        dcfcPorts,
        petFriendly: null,
        chargingFee: null,
        tags: [],
        affiliateLink: buildAffiliateLink(
          cleanName,
          city.title,
          city.state,
          affiliateTemplate
        ),
        customAffiliateLink: false,
        image: null,
        source: "NLR_AFDC",
        verifiedAt: st.date_last_confirmed || today,
      };
      record.tags = deriveVerifiedTags(record);
      mergeHotelIntoMap(cityBucket, record);
    }

    // Sort richest port counts first before applying per-city cap
    const sortedCityHotels = [...cityBucket.values()].sort((a, b) => {
      const portsA = (a.level2Ports || 0) + (a.dcfcPorts || 0) * 2;
      const portsB = (b.level2Ports || 0) + (b.dcfcPorts || 0) * 2;
      return portsB - portsA || a.title.localeCompare(b.title);
    });

    const capped =
      maxPerCity > 0 ? sortedCityHotels.slice(0, maxPerCity) : sortedCityHotels;

    for (const hotel of capped) {
      mergeHotelIntoMap(hotelMap, hotel);
    }

    console.log(
      `[import:hotels] ${city.title} (${city.state}): ${matching.length} station(s) -> ${capped.length} hotel(s)`
    );
  }

  return [...hotelMap.values()].sort(
    (a, b) =>
      a.citySlug.localeCompare(b.citySlug) || a.title.localeCompare(b.title)
  );
}

function importFromCsv(
  cities: CityRecord[],
  existingHotels: HotelRecord[],
  affiliateTemplate: string
): HotelRecord[] {
  const fileArg = getArgValue("--file=");
  const csvFiles = fileArg
    ? [path.resolve(ROOT, fileArg)]
    : fs.existsSync(INBOX_DIR)
      ? fs
          .readdirSync(INBOX_DIR)
          .filter(
            (f) =>
              f.endsWith(".csv") && f.toLowerCase() !== "hotels-template.csv"
          )
          .map((f) => path.join(INBOX_DIR, f))
      : [];

  if (csvFiles.length === 0) {
    console.log(
      "[import:csv] No CSV files found in data/inbox/ (skipping hotels-template.csv)."
    );
    return existingHotels;
  }

  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  const hotelMap = new Map<string, HotelRecord>();
  for (const h of existingHotels) {
    mergeHotelIntoMap(hotelMap, h);
  }

  const today = new Date().toISOString().slice(0, 10);
  let importedCount = 0;

  for (const csvFile of csvFiles) {
    const lines = fs
      .readFileSync(csvFile, "utf8")
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    if (lines.length < 2) continue;

    const headers = parseCsvLine(lines[0]).map((h) => h.trim());
    for (let i = 1; i < lines.length; i++) {
      const cells = parseCsvLine(lines[i]);
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = cells[idx] ?? "";
      });

      const title = (row.title || "").trim();
      const citySlug = (row.citySlug || "").trim().toLowerCase();
      const city = cityBySlug.get(citySlug);
      if (!title || !city) {
        console.warn(
          `[import:csv] Skipping row ${i + 1} in ${path.basename(
            csvFile
          )}: missing title or unknown citySlug "${citySlug}"`
        );
        continue;
      }

      const connectors = (row.connectors || "")
        .split(/[;|,]/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      const customLink = (row.affiliateLink || "").trim();
      const imageUrl = (row.imageUrl || "").trim();

      const record: HotelRecord = {
        id: `csv-${slugify(`${title}-${citySlug}`)}`,
        title,
        slug: slugify(`${title}-${citySlug}`),
        citySlug,
        city: city.title,
        state: (row.state || city.state).trim().toUpperCase(),
        streetAddress: (row.streetAddress || "").trim() || null,
        zip: (row.zip || "").trim() || null,
        latitude: null,
        longitude: null,
        evNetwork: (row.evNetwork || "").trim() || null,
        connectors,
        level2Ports: parseOptionalInt(row.level2Ports),
        dcfcPorts: parseOptionalInt(row.dcfcPorts),
        petFriendly: parseOptionalBool(row.petFriendly),
        chargingFee: (row.chargingFee || "").trim() || null,
        tags: [],
        affiliateLink:
          customLink ||
          buildAffiliateLink(title, city.title, city.state, affiliateTemplate),
        customAffiliateLink: Boolean(customLink),
        image: imageUrl ? { src: imageUrl, width: 1200, height: 800 } : null,
        source: "CSV",
        verifiedAt: today,
      };
      record.tags = deriveVerifiedTags(record);
      mergeHotelIntoMap(hotelMap, record);
      importedCount++;
    }
  }

  console.log(`[import:csv] Imported/merged ${importedCount} CSV row(s).`);
  return [...hotelMap.values()].sort(
    (a, b) =>
      a.citySlug.localeCompare(b.citySlug) || a.title.localeCompare(b.title)
  );
}

async function main() {
  const envLocal = parseEnvFile(ENV_LOCAL_PATH);
  const apiKey = (
    envLocal.NREL_API_KEY ||
    process.env.NREL_API_KEY ||
    "DEMO_KEY"
  ).trim();
  const affiliateTemplate = (
    envLocal.AFFILIATE_LINK_TEMPLATE ||
    process.env.AFFILIATE_LINK_TEMPLATE ||
    ""
  ).trim();

  const cities = JSON.parse(fs.readFileSync(CITIES_PATH, "utf8")) as CityRecord[];
  const existingHotels = fs.existsSync(HOTELS_PATH)
    ? (JSON.parse(fs.readFileSync(HOTELS_PATH, "utf8")) as HotelRecord[])
    : [];

  let updatedHotels = existingHotels;

  if (process.argv.includes("--refresh-links")) {
    updatedHotels = existingHotels.map((h) =>
      h.customAffiliateLink
        ? h
        : {
            ...h,
            affiliateLink: buildAffiliateLink(
              h.title,
              h.city,
              h.state,
              affiliateTemplate
            ),
          }
    );
    console.log(
      `[import:hotels] Refreshed affiliate links on ${updatedHotels.length} hotel record(s).`
    );
  } else if (process.argv.includes("--csv")) {
    updatedHotels = importFromCsv(cities, existingHotels, affiliateTemplate);
  } else {
    updatedHotels = await importFromAfdc(
      cities,
      existingHotels,
      apiKey,
      affiliateTemplate
    );
  }

  fs.writeFileSync(
    HOTELS_PATH,
    `${JSON.stringify(updatedHotels, null, 2)}\n`,
    "utf8"
  );
  console.log(
    `[import:hotels] Saved ${updatedHotels.length} total hotel(s) to data/hotels.json`
  );
}

main().catch((err) => {
  console.error(
    "[import:hotels] Fatal error:",
    err instanceof Error ? err.message : err
  );
  process.exit(1);
});
