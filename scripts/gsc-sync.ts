import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const OFFICE_DIR = path.join(ROOT, "office");
const METRICS_PATH = path.join(OFFICE_DIR, "metrics.md");
const ENV_LOCAL_PATH = path.join(ROOT, ".env.local");
const DEFAULT_SITE_ORIGIN = "https://evstayfinder.vercel.app";

interface GscRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

interface PreviousSnapshot {
  syncedAt: string | null;
  mode: string | null;
  clicks: number | null;
  impressions: number | null;
  ctrPct: number | null;
  avgPosition: number | null;
}

interface AuditFinding {
  severity: "HIGH" | "MEDIUM" | "LOW";
  area: string;
  detail: string;
}

function parseEnvFile(filePath: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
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

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function parsePreviousMetrics(filePath: string): PreviousSnapshot | null {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, "utf8");
  const summaryMatch = content.match(
    /<!--\s*METRICS_SNAPSHOT:\s*(\{[^}]+\})\s*-->/
  );
  if (summaryMatch) {
    try {
      return JSON.parse(summaryMatch[1]) as PreviousSnapshot;
    } catch {
      return null;
    }
  }
  return null;
}

function formatDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function getGoogleAccessToken(keyFilePath: string): Promise<string> {
  const rawJson = fs.readFileSync(keyFilePath, "utf8");
  const keyData = JSON.parse(rawJson) as {
    client_email?: string;
    private_key?: string;
    token_uri?: string;
  };
  if (!keyData.client_email || !keyData.private_key) {
    throw new Error(
      "GSC_KEY_FILE JSON is missing client_email or private_key."
    );
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: keyData.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: keyData.token_uri || "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })
  );

  const signingInput = `${header}.${claimSet}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(keyData.private_key));
  const assertion = `${signingInput}.${signature}`;

  const tokenEndpoint =
    keyData.token_uri || "https://oauth2.googleapis.com/token";
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OAuth token exchange failed (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("OAuth token response missing access_token.");
  }
  return json.access_token;
}

async function querySearchAnalytics(
  accessToken: string,
  siteUrl: string,
  payload: Record<string, unknown>
): Promise<GscRow[]> {
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    siteUrl
  )}/searchAnalytics/query`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GSC API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { rows?: GscRow[] };
  return data.rows || [];
}

function listMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join(dir, f));
}

function parseFrontmatterField(raw: string, field: string): string | null {
  const match = raw.match(new RegExp(`^${field}:\\s*(.+)$`, "m"));
  if (!match) return null;
  return match[1].trim().replace(/^["']|["']$/g, "");
}

function runLocalAudit(): {
  findings: AuditFinding[];
  inventory: {
    cities: number;
    blogs: number;
    hotels: number;
    citiesWithZeroHotels: number;
    potentialUrlsInSitemap: number;
  };
} {
  const findings: AuditFinding[] = [];

  // 1. robots.txt checks
  const robotsPath = path.join(ROOT, "public", "robots.txt");
  if (!fs.existsSync(robotsPath)) {
    findings.push({
      severity: "HIGH",
      area: "Crawl / robots.txt",
      detail: "public/robots.txt is missing.",
    });
  } else {
    const robots = fs.readFileSync(robotsPath, "utf8");
    if (robots.split(/\r?\n/).some((line) => line.trim().startsWith("//"))) {
      findings.push({
        severity: "MEDIUM",
        area: "Crawl / robots.txt",
        detail:
          "public/robots.txt starts with JS comment `//`; robots.txt comments must use `#` or be removed.",
      });
    }
    if (!/Sitemap:\s*https?:\/\//i.test(robots)) {
      findings.push({
        severity: "HIGH",
        area: "Crawl / robots.txt",
        detail: "public/robots.txt is missing a Sitemap: directive.",
      });
    }
  }

  // 2. llms.txt check
  const hasLlms =
    fs.existsSync(path.join(ROOT, "public", "llms.txt")) ||
    fs.existsSync(path.join(ROOT, "app", "llms.txt", "route.js")) ||
    fs.existsSync(path.join(ROOT, "app", "llms.txt", "route.ts"));
  if (!hasLlms) {
    findings.push({
      severity: "MEDIUM",
      area: "AI Discovery / llms.txt",
      detail:
        "No public/llms.txt or app/llms.txt route exists for AI search citation readiness.",
    });
  }

  // 3. Content inventory & copy/image compliance
  const cityFiles = listMarkdownFiles(path.join(ROOT, "src", "content", "city"));
  const blogFiles = listMarkdownFiles(path.join(ROOT, "src", "content", "blog"));
  const hotelFiles = listMarkdownFiles(
    path.join(ROOT, "src", "content", "hotel")
  );

  const citySlugs = new Set<string>();
  const hotelCountByCity = new Map<string, number>();

  for (const file of cityFiles) {
    const raw = fs.readFileSync(file, "utf8");
    const slug = parseFrontmatterField(raw, "slug");
    const imgSrc = parseFrontmatterField(raw, "src");
    if (slug) citySlugs.add(slug);
    if (imgSrc && imgSrc.startsWith("/")) {
      const diskPath = path.join(ROOT, "public", imgSrc.replace(/^\//, ""));
      if (!fs.existsSync(diskPath)) {
        findings.push({
          severity: "MEDIUM",
          area: "Images / City",
          detail: `Missing public asset referenced by ${path.basename(
            file
          )}: ${imgSrc}`,
        });
      }
    }
  }

  let offNicheHotels = 0;
  let dummyAffiliateHotels = 0;
  for (const file of hotelFiles) {
    const raw = fs.readFileSync(file, "utf8");
    const citySlug = parseFrontmatterField(raw, "citySlug");
    const title = parseFrontmatterField(raw, "title") || path.basename(file);
    const affiliateLink = parseFrontmatterField(raw, "affiliateLink");
    if (citySlug) {
      hotelCountByCity.set(citySlug, (hotelCountByCity.get(citySlug) || 0) + 1);
    }
    if (/coffee|festival|digital marketing/i.test(title)) {
      offNicheHotels++;
    }
    if (affiliateLink && /payglance310\.vercel\.app/i.test(affiliateLink)) {
      dummyAffiliateHotels++;
    }
  }

  if (offNicheHotels > 0) {
    findings.push({
      severity: "HIGH",
      area: "Content Integrity / Hotels",
      detail: `${offNicheHotels} hotel record(s) in src/content/hotel/ are off-niche sample posts (coffee shops, festival, digital marketing).`,
    });
  }
  if (dummyAffiliateHotels > 0) {
    findings.push({
      severity: "HIGH",
      area: "Monetization / Affiliate Links",
      detail: `${dummyAffiliateHotels} hotel record(s) use placeholder affiliateLink https://payglance310.vercel.app/.`,
    });
  }

  let citiesWithZeroHotels = 0;
  for (const slug of citySlugs) {
    if ((hotelCountByCity.get(slug) || 0) === 0) {
      citiesWithZeroHotels++;
    }
  }
  if (citiesWithZeroHotels > 0) {
    const sitemapPath = path.join(ROOT, "app", "sitemap.xml", "route.js");
    const sitemapCode = fs.existsSync(sitemapPath)
      ? fs.readFileSync(sitemapPath, "utf8")
      : "";
    const filtersEmptyCities =
      sitemapCode.includes("allHotels") &&
      (sitemapCode.includes("populatedCitySlugs") ||
        sitemapCode.includes("hotels.length"));
    if (!filtersEmptyCities) {
      findings.push({
        severity: "HIGH",
        area: "Thin Pages / Programmatic SEO",
        detail: `${citiesWithZeroHotels}/${citySlugs.size} cities have 0 hotel listings, yet app/sitemap.xml emits 4 routes per city (${
          citySlugs.size * 4
        } city/prefix URLs) without filtering empty cities.`,
      });
    }
  }

  // 4. Route & component checks
  const tagsPagePath = path.join(ROOT, "app", "(additionals)", "tags", "page.jsx");
  if (fs.existsSync(tagsPagePath) && fs.statSync(tagsPagePath).size === 0) {
    findings.push({
      severity: "HIGH",
      area: "Routes / Empty Page",
      detail: "app/(additionals)/tags/page.jsx is 0 bytes (empty file).",
    });
  }

  const slugPagePath = path.join(ROOT, "app", "[slug]", "page.jsx");
  if (fs.existsSync(slugPagePath)) {
    const slugCode = fs.readFileSync(slugPagePath, "utf8");
    if (slugCode.includes("Free Wifi") && slugCode.includes("Pet Friendly")) {
      findings.push({
        severity: "HIGH",
        area: "Copy & Data Standards",
        detail:
          "app/[slug]/page.jsx hardcodes 'EV Charging', 'Free Wifi', and 'Pet Friendly' badges on every hotel card regardless of hotel record fields.",
      });
    }
    if (slugCode.includes("params.slug") && !slugCode.includes("await params")) {
      findings.push({
        severity: "MEDIUM",
        area: "Next.js 15 Route Compliance",
        detail:
          "app/[slug]/page.jsx accesses params.slug synchronously without awaiting params.",
      });
    }
  }

  const homePagePath = path.join(ROOT, "app", "page.js");
  if (fs.existsSync(homePagePath)) {
    const homeCode = fs.readFileSync(homePagePath, "utf8");
    if (homeCode.includes("/search?query=")) {
      findings.push({
        severity: "MEDIUM",
        area: "JSON-LD / SearchAction",
        detail:
          "app/page.js SearchAction schema points to /search?query=..., which has no app/search route.",
      });
    }
  }

  const blogIndexPath = path.join(ROOT, "app", "blog", "page.jsx");
  if (fs.existsSync(blogIndexPath)) {
    const blogCode = fs.readFileSync(blogIndexPath, "utf8");
    if (!/<h1[\s>]/i.test(blogCode)) {
      findings.push({
        severity: "MEDIUM",
        area: "SEO / Heading Hierarchy",
        detail:
          "app/blog/page.jsx renders <h2>Blog Posts</h2> with no <h1> element.",
      });
    }
    const hasTagNoIndex =
      blogCode.includes("noindex") ||
      /robots:\s*\{\s*index:\s*false/.test(blogCode);
    if (!hasTagNoIndex && blogCode.includes("/blog?tag=")) {
      findings.push({
        severity: "MEDIUM",
        area: "SEO / Parameterized Tag Pages",
        detail:
          "app/blog/page.jsx links to /blog?tag=... without noindex robots metadata for filtered tag views.",
      });
    }
  }

  const aboutPath = path.join(ROOT, "app", "about", "page.jsx");
  if (fs.existsSync(aboutPath)) {
    const aboutCode = fs.readFileSync(aboutPath, "utf8");
    if (!aboutCode.includes("canonical")) {
      findings.push({
        severity: "LOW",
        area: "SEO / Canonicals",
        detail: "app/about/page.jsx is missing alternates.canonical metadata.",
      });
    }
    if (
      aboutCode.includes("/images/about-ev-stay-finder.jpg") &&
      !fs.existsSync(path.join(ROOT, "public", "images", "about-ev-stay-finder.jpg"))
    ) {
      findings.push({
        severity: "MEDIUM",
        area: "Images / OpenGraph",
        detail:
          "app/about/page.jsx references missing /images/about-ev-stay-finder.jpg.",
      });
    }
  }

  const contactPath = path.join(ROOT, "app", "contact", "page.jsx");
  if (fs.existsSync(contactPath)) {
    const contactCode = fs.readFileSync(contactPath, "utf8");
    if (!contactCode.includes("canonical")) {
      findings.push({
        severity: "LOW",
        area: "SEO / Canonicals",
        detail: "app/contact/page.jsx is missing alternates.canonical metadata.",
      });
    }
    if (
      contactCode.includes("123 EV Road") ||
      contactCode.includes("800-123-4567")
    ) {
      findings.push({
        severity: "HIGH",
        area: "Copy & Data Standards",
        detail:
          "app/contact/page.jsx contains placeholder phone (+1 800-123-4567) and address (123 EV Road).",
      });
    }
  }

  const latestBlogsPath = path.join(
    ROOT,
    "component",
    "HomeLatestBlogs.jsx"
  );
  if (fs.existsSync(latestBlogsPath)) {
    const code = fs.readFileSync(latestBlogsPath, "utf8");
    if (code.includes("Author Name")) {
      findings.push({
        severity: "MEDIUM",
        area: "JSON-LD / Placeholder Copy",
        detail:
          "component/HomeLatestBlogs.jsx outputs literal 'Author Name' in BlogPosting JSON-LD.",
      });
    }
  }

  return {
    findings,
    inventory: {
      cities: cityFiles.length,
      blogs: blogFiles.length,
      hotels: hotelFiles.length,
      citiesWithZeroHotels,
      potentialUrlsInSitemap: 4 + cityFiles.length * 4,
    },
  };
}

function formatDelta(
  current: number,
  previous: number | null | undefined,
  suffix = ""
): string {
  if (previous === null || previous === undefined || Number.isNaN(previous)) {
    return "n/a (first sync)";
  }
  const diff = current - previous;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff.toFixed(suffix === "%" || suffix === "" ? (Number.isInteger(diff) ? 0 : 2) : 2)}${suffix}`;
}

async function main() {
  const envLocal = parseEnvFile(ENV_LOCAL_PATH);
  const gscSiteUrl = (
    envLocal.GSC_SITE_URL ||
    process.env.GSC_SITE_URL ||
    ""
  ).trim();
  const gscKeyFileRaw = (
    envLocal.GSC_KEY_FILE ||
    process.env.GSC_KEY_FILE ||
    ""
  ).trim();

  const resolvedKeyFile = gscKeyFileRaw
    ? path.isAbsolute(gscKeyFileRaw)
      ? gscKeyFileRaw
      : path.resolve(ROOT, gscKeyFileRaw)
    : "";

  const missingItems: string[] = [];
  if (!fs.existsSync(ENV_LOCAL_PATH)) {
    missingItems.push(".env.local file not found");
  }
  if (!gscSiteUrl) {
    missingItems.push("GSC_SITE_URL missing in .env.local");
  }
  if (!gscKeyFileRaw) {
    missingItems.push("GSC_KEY_FILE missing in .env.local");
  } else if (!fs.existsSync(resolvedKeyFile)) {
    missingItems.push(`GSC_KEY_FILE path does not exist (${gscKeyFileRaw})`);
  }

  const prevSnapshot = parsePreviousMetrics(METRICS_PATH);
  const { findings, inventory } = runLocalAudit();
  const nowIso = new Date().toISOString();

  let mode: "LIVE_GSC" | "FALLBACK_LOCAL_AUDIT" = "FALLBACK_LOCAL_AUDIT";
  let liveSection = "";
  let currentSnapshot: PreviousSnapshot = {
    syncedAt: nowIso,
    mode: "FALLBACK_LOCAL_AUDIT",
    clicks: null,
    impressions: null,
    ctrPct: null,
    avgPosition: null,
  };

  if (missingItems.length === 0) {
    try {
      const accessToken = await getGoogleAccessToken(resolvedKeyFile);
      const endDateObj = addDays(new Date(), -2);
      const startDateObj = addDays(endDateObj, -13);
      const startDate = formatDateIso(startDateObj);
      const endDate = formatDateIso(endDateObj);

      const [totalsRows, queryPageRows, pageRows] = await Promise.all([
        querySearchAnalytics(accessToken, gscSiteUrl, {
          startDate,
          endDate,
          rowLimit: 1,
        }),
        querySearchAnalytics(accessToken, gscSiteUrl, {
          startDate,
          endDate,
          dimensions: ["query", "page"],
          rowLimit: 5000,
        }),
        querySearchAnalytics(accessToken, gscSiteUrl, {
          startDate,
          endDate,
          dimensions: ["page"],
          rowLimit: 250,
        }),
      ]);

      const totals = totalsRows[0] || {};
      const totalClicks = Math.round(totals.clicks || 0);
      const totalImpr = Math.round(totals.impressions || 0);
      const totalCtrPct = Number(((totals.ctr || 0) * 100).toFixed(2));
      const avgPos = Number((totals.position || 0).toFixed(2));

      mode = "LIVE_GSC";
      currentSnapshot = {
        syncedAt: nowIso,
        mode: "LIVE_GSC",
        clicks: totalClicks,
        impressions: totalImpr,
        ctrPct: totalCtrPct,
        avgPosition: avgPos,
      };

      const strikingDistance = queryPageRows
        .filter((r) => (r.position || 0) >= 6 && (r.position || 0) <= 20)
        .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
        .slice(0, 15);

      const ctrLeaks = queryPageRows
        .filter(
          (r) =>
            (r.impressions || 0) >= 100 && ((r.ctr || 0) * 100) < 2.0
        )
        .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
        .slice(0, 15);

      // Cannibalization: same query ranking on 2+ pages
      const queryToPages = new Map<
        string,
        Array<{ page: string; clicks: number; impressions: number; position: number }>
      >();
      for (const row of queryPageRows) {
        const q = row.keys?.[0] || "";
        const p = row.keys?.[1] || "";
        if (!q || !p) continue;
        const list = queryToPages.get(q) || [];
        list.push({
          page: p.replace(DEFAULT_SITE_ORIGIN, "") || "/",
          clicks: row.clicks || 0,
          impressions: row.impressions || 0,
          position: row.position || 0,
        });
        queryToPages.set(q, list);
      }
      const cannibalized = [...queryToPages.entries()]
        .filter(([, pages]) => pages.length >= 2)
        .map(([query, pages]) => ({
          query,
          pages: pages.sort((a, b) => b.impressions - a.impressions),
          totalImpr: pages.reduce((acc, p) => acc + p.impressions, 0),
        }))
        .sort((a, b) => b.totalImpr - a.totalImpr)
        .slice(0, 12);

      const topPages = [...pageRows]
        .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
        .slice(0, 15);

      liveSection = `## 14-Day GSC Summary (${startDate} to ${endDate})

- **Property:** \`${gscSiteUrl}\`
- **Clicks:** ${totalClicks} | **Impressions:** ${totalImpr} | **CTR:** ${totalCtrPct}% | **Avg Position:** ${avgPos}

## Daily Delta (vs. Previous Sync)

- **Previous Sync:** ${prevSnapshot?.syncedAt || "None"} (${prevSnapshot?.mode || "n/a"})
- **Clicks Delta:** ${formatDelta(totalClicks, prevSnapshot?.clicks)}
- **Impressions Delta:** ${formatDelta(totalImpr, prevSnapshot?.impressions)}
- **CTR Delta:** ${formatDelta(totalCtrPct, prevSnapshot?.ctrPct, "%")}
- **Avg Position Delta:** ${formatDelta(avgPos, prevSnapshot?.avgPosition)} *(negative = improved rank)*

## Top Pages (14d)

| Page | Clicks | Impressions | CTR | Avg Pos |
| --- | ---: | ---: | ---: | ---: |
${
  topPages.length > 0
    ? topPages
        .map((r) => {
          const pg = (r.keys?.[0] || "/").replace(DEFAULT_SITE_ORIGIN, "") || "/";
          return `| \`${pg}\` | ${Math.round(r.clicks || 0)} | ${Math.round(
            r.impressions || 0
          )} | ${((r.ctr || 0) * 100).toFixed(2)}% | ${(r.position || 0).toFixed(
            1
          )} |`;
        })
        .join("\n")
    : "| *(no page data yet)* | 0 | 0 | 0.00% | 0.0 |"
}

## Striking-Distance Queries (Position 6–20)

| Query | Page | Clicks | Impressions | CTR | Pos |
| --- | --- | ---: | ---: | ---: | ---: |
${
  strikingDistance.length > 0
    ? strikingDistance
        .map((r) => {
          const q = r.keys?.[0] || "";
          const pg = (r.keys?.[1] || "/").replace(DEFAULT_SITE_ORIGIN, "") || "/";
          return `| ${q} | \`${pg}\` | ${Math.round(
            r.clicks || 0
          )} | ${Math.round(r.impressions || 0)} | ${(
            (r.ctr || 0) * 100
          ).toFixed(2)}% | ${(r.position || 0).toFixed(1)} |`;
        })
        .join("\n")
    : "| *(none in 6–20 window)* | — | 0 | 0 | 0.00% | — |"
}

## CTR Leaks (>= 100 Impressions, < 2.0% CTR)

| Query | Page | Clicks | Impressions | CTR | Pos |
| --- | --- | ---: | ---: | ---: | ---: |
${
  ctrLeaks.length > 0
    ? ctrLeaks
        .map((r) => {
          const q = r.keys?.[0] || "";
          const pg = (r.keys?.[1] || "/").replace(DEFAULT_SITE_ORIGIN, "") || "/";
          return `| ${q} | \`${pg}\` | ${Math.round(
            r.clicks || 0
          )} | ${Math.round(r.impressions || 0)} | ${(
            (r.ctr || 0) * 100
          ).toFixed(2)}% | ${(r.position || 0).toFixed(1)} |`;
        })
        .join("\n")
    : "| *(no CTR leaks >= 100 impr & < 2.0% CTR)* | — | 0 | 0 | 0.00% | — |"
}

## Keyword Cannibalization (Queries Splitting 2+ Pages)

${
  cannibalized.length > 0
    ? cannibalized
        .map(
          (c) =>
            `- **${c.query}** (${Math.round(c.totalImpr)} total impr): ${c.pages
              .slice(0, 3)
              .map(
                (p) =>
                  `\`${p.page}\` (${Math.round(p.impressions)} impr, pos ${p.position.toFixed(1)})`
              )
              .join(" vs ")}`
        )
        .join("\n")
    : "- *(no multi-page keyword cannibalization detected)*"
}
`;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      missingItems.push(`GSC API request failed: ${msg}`);
    }
  }

  if (mode === "FALLBACK_LOCAL_AUDIT") {
    const localHint = fs.existsSync(path.join(ROOT, ".secrets", "gsc-key.json"))
      ? "Note: `.secrets/gsc-key.json` exists locally—create `.env.local` with `GSC_SITE_URL` and `GSC_KEY_FILE=.secrets/gsc-key.json` to enable `LIVE_GSC`."
      : "Add `GSC_SITE_URL` and `GSC_KEY_FILE` to `.env.local` to enable `LIVE_GSC`.";

    liveSection = `## Fallback Status (\`FALLBACK_LOCAL_AUDIT\`)

- **Why GSC live fetch was skipped:**
${missingItems.map((m) => `  - ${m}`).join("\n")}
- **Next Action:** ${localHint}

## Daily Delta (vs. Previous Sync)

- **Previous Sync:** ${prevSnapshot?.syncedAt || "None"} (${prevSnapshot?.mode || "n/a"})
- **Delta:** Live GSC clicks/impressions/CTR/position deltas unavailable in \`FALLBACK_LOCAL_AUDIT\`; tracking local compliance findings (${findings.length} open findings).
`;
  }

  const md = `# EV Stay Finder — Search Console & Audit Metrics

<!-- METRICS_SNAPSHOT: ${JSON.stringify(currentSnapshot)} -->

- **Last Sync:** ${nowIso}
- **Mode:** \`${mode}\`
- **Target Domain:** \`${DEFAULT_SITE_ORIGIN}\`

${liveSection}
## Local Inventory & Route / Sitemap / Robots / Copy Compliance Audit

- **Content Inventory:** ${inventory.cities} cities | ${inventory.blogs} local blog markdown files (+ Wisp CMS posts) | ${inventory.hotels} hotel markdown files (${inventory.citiesWithZeroHotels} cities with 0 hotel records)
- **Estimated Sitemap URLs (static + city/prefix):** ${inventory.potentialUrlsInSitemap} (+ Wisp CMS blog posts)
- **Open Compliance Findings (${findings.length}):**

| Severity | Area | Finding |
| --- | --- | --- |
${
  findings.length > 0
    ? findings
        .map((f) => `| ${f.severity} | ${f.area} | ${f.detail} |`)
        .join("\n")
    : "| OK | All Local Checks | Zero local compliance issues detected |"
}
`;

  fs.mkdirSync(OFFICE_DIR, { recursive: true });
  fs.writeFileSync(METRICS_PATH, md, "utf8");

  console.log(`[gsc:sync] Mode: ${mode}`);
  if (missingItems.length > 0) {
    console.log(`[gsc:sync] Missing/Fallback: ${missingItems.join("; ")}`);
  }
  console.log(
    `[gsc:sync] Inventory: ${inventory.cities} cities, ${inventory.blogs} local blogs, ${inventory.hotels} hotels (${inventory.citiesWithZeroHotels} cities with 0 hotels)`
  );
  console.log(
    `[gsc:sync] Local compliance findings: ${findings.length} -> wrote office/metrics.md`
  );
}

main().catch((err) => {
  console.error("[gsc:sync] Fatal error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
