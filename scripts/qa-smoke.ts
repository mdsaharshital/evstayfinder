const BASE_URL = (process.env.QA_BASE_URL || "http://localhost:3100").replace(
  /\/$/,
  ""
);
const STRICT = process.argv.includes("--strict");

interface CheckResult {
  name: string;
  status: "PASS" | "WARN" | "FAIL";
  detail: string;
}

const results: CheckResult[] = [];

function record(name: string, status: "PASS" | "WARN" | "FAIL", detail: string) {
  results.push({ name, status, detail });
}

function extractTagContent(html: string, regex: RegExp): string | null {
  const m = html.match(regex);
  return m && m[1] ? m[1].trim() : null;
}

function extractMetaContent(html: string, attrName: string, attrVal: string): string | null {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const hasKey = new RegExp(
      `\\b${attrName}\\s*=\\s*["']${attrVal}["']`,
      "i"
    ).test(tag);
    if (!hasKey) continue;
    const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
    if (contentMatch) return contentMatch[1].trim();
  }
  return null;
}

function extractCanonical(html: string): string | null {
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    if (!/\brel\s*=\s*["']canonical["']/i.test(tag)) continue;
    const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']*)["']/i);
    if (hrefMatch) return hrefMatch[1].trim();
  }
  return null;
}

function extractJsonLdScripts(html: string): string[] {
  const scripts: string[] = [];
  const regex =
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1] && match[1].trim()) scripts.push(match[1].trim());
  }
  return scripts;
}

async function checkHtmlRoute(
  routePath: string,
  options: { expectNoIndex?: boolean; allowSoftWarnings?: boolean } = {}
) {
  const url = `${BASE_URL}${routePath}`;
  const res = await fetch(url, { redirect: "follow" });
  if (res.status !== 200) {
    record(`GET ${routePath}`, "FAIL", `Expected HTTP 200, got ${res.status}`);
    return;
  }
  const html = await res.text();

  // 1. Title
  const title = extractTagContent(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!title) {
    record(`Title ${routePath}`, "FAIL", "Missing or empty <title>");
  } else {
    record(`Title ${routePath}`, "PASS", `"${title.slice(0, 60)}"`);
  }

  // 2. Meta description
  const desc = extractMetaContent(html, "name", "description");
  if (!desc) {
    record(
      `Description ${routePath}`,
      "FAIL",
      'Missing or empty <meta name="description">'
    );
  } else {
    record(`Description ${routePath}`, "PASS", `len=${desc.length}`);
  }

  // 3. Canonical (must be self-referencing when present)
  const expectedPath = routePath.split("?")[0] || "/";
  const canonical = extractCanonical(html);
  if (!canonical) {
    record(
      `Canonical ${routePath}`,
      STRICT || !options.allowSoftWarnings ? "FAIL" : "WARN",
      "Missing <link rel='canonical'> (pre-existing gap unless --strict)"
    );
  } else {
    try {
      const parsed = new URL(canonical);
      const normExpected = expectedPath === "/" ? "/" : expectedPath.replace(/\/$/, "");
      const normActual = parsed.pathname === "/" ? "/" : parsed.pathname.replace(/\/$/, "");
      if (normActual !== normExpected) {
        record(
          `Canonical ${routePath}`,
          "FAIL",
          `Canonical path "${normActual}" does not match "${normExpected}"`
        );
      } else {
        record(`Canonical ${routePath}`, "PASS", canonical);
      }
    } catch {
      record(`Canonical ${routePath}`, "FAIL", `Invalid canonical URL: ${canonical}`);
    }
  }

  // 4. Single <h1>
  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  if (h1Matches.length === 1) {
    record(`H1 ${routePath}`, "PASS", "Exactly 1 <h1>");
  } else {
    record(
      `H1 ${routePath}`,
      STRICT || !options.allowSoftWarnings ? "FAIL" : "WARN",
      `Expected 1 <h1>, found ${h1Matches.length}`
    );
  }

  // 5. noindex check for parameterized/thin routes
  if (options.expectNoIndex) {
    const robotsMeta = extractMetaContent(html, "name", "robots") || "";
    const hasNoIndex = /noindex/i.test(robotsMeta);
    record(
      `NoIndex ${routePath}`,
      hasNoIndex ? "PASS" : STRICT ? "FAIL" : "WARN",
      hasNoIndex
        ? `robots="${robotsMeta}"`
        : `Missing noindex on thin/filtered route (robots="${robotsMeta || "none"}")`
    );
  }

  // 6. JSON-LD validation
  const ldScripts = extractJsonLdScripts(html);
  if (ldScripts.length > 0) {
    let validCount = 0;
    for (const rawLd of ldScripts) {
      try {
        const parsed = JSON.parse(rawLd) as Record<string, unknown>;
        const ctx = String(parsed["@context"] || "");
        if (!ctx.includes("schema.org")) {
          record(
            `JSON-LD ${routePath}`,
            "FAIL",
            `JSON-LD @context missing schema.org (${ctx})`
          );
          return;
        }
        validCount++;
      } catch (e) {
        record(
          `JSON-LD ${routePath}`,
          "FAIL",
          `Invalid JSON-LD: ${e instanceof Error ? e.message : String(e)}`
        );
        return;
      }
    }
    record(`JSON-LD ${routePath}`, "PASS", `${validCount} valid schema.org block(s)`);
  }
}

async function checkNotFoundRoute(routePath: string) {
  const res = await fetch(`${BASE_URL}${routePath}`, { redirect: "manual" });
  if (res.status === 404) {
    record(`404 ${routePath}`, "PASS", "HTTP 404 (no soft-404)");
  } else {
    record(
      `404 ${routePath}`,
      "FAIL",
      `Expected HTTP 404, got ${res.status} (soft-404 risk)`
    );
  }
}

async function checkCrawlEndpoints() {
  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  if (sitemapRes.status !== 200) {
    record("GET /sitemap.xml", "FAIL", `Expected HTTP 200, got ${sitemapRes.status}`);
  } else {
    const xml = await sitemapRes.text();
    const ok = xml.includes("<urlset") && xml.includes("evstayfinder.vercel.app");
    record(
      "GET /sitemap.xml",
      ok ? "PASS" : "FAIL",
      ok ? `HTTP 200 (${xml.length} bytes)` : "Missing <urlset or site URL"
    );
  }

  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  if (robotsRes.status !== 200) {
    record("GET /robots.txt", "FAIL", `Expected HTTP 200, got ${robotsRes.status}`);
  } else {
    const txt = await robotsRes.text();
    const hasDirectives = /User-agent:/i.test(txt) && /Sitemap:/i.test(txt);
    const hasBadComment = txt
      .split(/\r?\n/)
      .some((l) => l.trim().startsWith("//"));
    record(
      "GET /robots.txt",
      hasDirectives && !hasBadComment
        ? "PASS"
        : hasDirectives && !STRICT
          ? "WARN"
          : "FAIL",
      hasBadComment
        ? "Contains invalid `//` comment syntax"
        : hasDirectives
          ? "HTTP 200 with User-agent + Sitemap"
          : "Missing User-agent or Sitemap directive"
    );
  }

  const llmsRes = await fetch(`${BASE_URL}/llms.txt`);
  if (llmsRes.status !== 200) {
    record("GET /llms.txt", STRICT ? "FAIL" : "WARN", `Expected HTTP 200, got ${llmsRes.status}`);
  } else {
    const txt = await llmsRes.text();
    const ok = txt.includes("evstayfinder.vercel.app");
    record(
      "GET /llms.txt",
      ok ? "PASS" : "FAIL",
      ok ? `HTTP 200 (${txt.length} bytes)` : "Missing site URL reference"
    );
  }
}

async function main() {
  console.log(
    `[qa:smoke] Checking ${BASE_URL} (mode=${STRICT ? "strict" : "baseline"})...`
  );

  // Public core & programmatic routes
  await checkHtmlRoute("/");
  await checkHtmlRoute("/all-cities");
  await checkHtmlRoute("/austin");
  await checkHtmlRoute("/atlanta");
  await checkHtmlRoute("/key-west");
  await checkHtmlRoute("/vail");
  await checkHtmlRoute("/bar-harbor");
  await checkHtmlRoute("/jackson");
  await checkHtmlRoute("/moab");
  await checkHtmlRoute("/monterey");
  await checkHtmlRoute("/south-lake-tahoe");
  await checkHtmlRoute("/st-augustine");
  await checkHtmlRoute("/corridors");
  await checkHtmlRoute("/charge-calculator");
  await checkHtmlRoute("/corridors/pacific-coast-i5");
  await checkHtmlRoute("/corridors/east-coast-i95");
  await checkHtmlRoute("/corridors/mountain-west-national-parks");
  await checkHtmlRoute("/tesla-charger-hotels-in-austin");
  await checkHtmlRoute("/hotels-with-ev-charging-in-austin");
  await checkHtmlRoute("/pet-friendly-ev-hotels-in-austin", {
    expectNoIndex: true,
  });
  await checkHtmlRoute("/blog/best-hotel-chains-for-ev-charging-usa");
  await checkHtmlRoute("/blog/winter-ev-road-trip-hotels-sun-and-ski-guide");
  await checkHtmlRoute("/blog/hilton-ev-charging-hotels-how-to-check-reserve-plugs");
  await checkHtmlRoute("/blog/how-to-filter-and-verify-hotel-ev-chargers");
  await checkHtmlRoute("/blog/marriott-ev-charging-hotels-guide");
  await checkHtmlRoute("/blog/hyatt-ev-charging-hotels-guide");
  await checkHtmlRoute("/blog/tesla-nacs-vs-j1772-hotel-ev-charging-adapters");
  await checkHtmlRoute("/disclaimer");
  await checkHtmlRoute("/privacy");
  await checkHtmlRoute("/terms");

  // Routes with known baseline SEO gaps until fixed in /standup
  await checkHtmlRoute("/about", { allowSoftWarnings: true });
  await checkHtmlRoute("/contact", { allowSoftWarnings: true });
  await checkHtmlRoute("/blog", { allowSoftWarnings: true });
  await checkHtmlRoute("/blog?tag=ev", {
    expectNoIndex: true,
    allowSoftWarnings: true,
  });
  await checkHtmlRoute("/tags", { expectNoIndex: true });

  // Crawl endpoints
  await checkCrawlEndpoints();

  // Real 404 checks (zero soft-404s)
  await checkNotFoundRoute("/nonexistent-ev-city-999999");
  await checkNotFoundRoute("/tesla-charger-hotels-in-nonexistent-city-999999");
  await checkNotFoundRoute("/blog/nonexistent-ev-blog-post-999999");

  let passCount = 0;
  let warnCount = 0;
  let failCount = 0;

  for (const r of results) {
    if (r.status === "PASS") passCount++;
    else if (r.status === "WARN") warnCount++;
    else failCount++;
    console.log(`[${r.status}] ${r.name} — ${r.detail}`);
  }

  console.log(
    `\n[qa:smoke] Summary: ${passCount} PASS, ${warnCount} WARN, ${failCount} FAIL`
  );

  if (failCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(
    "[qa:smoke] Fatal error:",
    err instanceof Error ? err.message : err
  );
  process.exit(1);
});
