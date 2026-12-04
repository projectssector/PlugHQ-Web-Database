type Spec = { label: string; value: string };

const MOBILE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

const DESKTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const FETCH_HEADERS: Record<string, string> = {
  "User-Agent": MOBILE_UA,
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
  Referer: "https://m.1688.com/",
  "Cache-Control": "no-cache",
};

const MOBILE_HEADERS: Record<string, string> = {
  ...FETCH_HEADERS,
  "User-Agent": MOBILE_UA,
  Referer: "https://m.1688.com/",
};

const DESKTOP_HEADERS: Record<string, string> = {
  ...FETCH_HEADERS,
  "User-Agent": DESKTOP_UA,
  Referer: "https://detail.1688.com/",
};

const PROXY_URLS = [
  (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
];

const SCRAPE_DEADLINE_MS = 28_000;
const ATTEMPT_TIMEOUT_MS = 7_000;

function decodeEntities(input: string) {
  return input
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&nbsp;/g, " ");
}

function sliceBalanced(source: string, openIndex: number): string | null {
  const open = source[openIndex];
  const close = open === "{" ? "}" : open === "[" ? "]" : null;
  if (!close) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = openIndex; i < source.length; i += 1) {
    const char = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close) {
      depth -= 1;
      if (depth === 0) return source.slice(openIndex, i + 1);
    }
  }
  return null;
}

function findJsonValue(html: string, key: string, open: "{" | "["): unknown {
  const marker = `"${key}"`;
  let from = 0;
  while (from < html.length) {
    const keyIndex = html.indexOf(marker, from);
    if (keyIndex < 0) return null;
    const start = html.indexOf(open, keyIndex + marker.length);
    if (start < 0) return null;
    if (start - (keyIndex + marker.length) <= 4) {
      const slice = sliceBalanced(html, start);
      if (slice) {
        try {
          return JSON.parse(slice) as unknown;
        } catch {
          // Fall through to the next occurrence.
        }
      }
    }
    from = keyIndex + marker.length;
  }
  return null;
}

function findJsonObject(html: string, key: string): Record<string, unknown> | null {
  const value = findJsonValue(html, key, "{");
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function findJsonArray(html: string, key: string): unknown[] {
  const value = findJsonValue(html, key, "[");
  return Array.isArray(value) ? value : [];
}

function cleanSpec(item: unknown): Spec | null {
  if (!item || typeof item !== "object") return null;
  const record = item as Record<string, unknown>;
  const label = String(record.name ?? record.label ?? record.key ?? "").trim();
  const value = String(record.value ?? record.text ?? "").trim();
  if (!label || !value) return null;
  if (/^[.\-_—–·?？,，\s]+$/.test(value)) return null;
  if (label.length > 80 || value.length > 300) return null;
  return { label, value };
}

function dedupeSpecs(specs: Spec[], limit = 48) {
  const seen = new Set<string>();
  const out: Spec[] = [];
  for (const spec of specs) {
    const key = `${spec.label}|${spec.value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(spec);
    if (out.length >= limit) break;
  }
  return out;
}

function parseSpecs(html: string): Spec[] {
  const collected: Spec[] = [];

  for (const item of findJsonArray(html, "propsList")) {
    const spec = cleanSpec(item);
    if (spec) collected.push(spec);
  }

  const attributes = findJsonObject(html, "productAttributes");
  const fields =
    attributes && typeof attributes.fields === "object" && attributes.fields
      ? (attributes.fields as Record<string, unknown>)
      : null;
  if (fields && Array.isArray(fields.data)) {
    for (const item of fields.data) {
      const spec = cleanSpec(item);
      if (spec) collected.push(spec);
    }
  }

  if (!collected.length) {
    for (const item of findJsonArray(html, "attributes")) {
      const spec = cleanSpec(item);
      if (spec) collected.push(spec);
    }
  }

  return dedupeSpecs(collected);
}

function toPrice(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d.]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function parsePrice(html: string) {
  const info = findJsonObject(html, "offerInfoModel");
  const direct = toPrice(info?.price ?? info?.currentPrice ?? info?.minPrice);
  if (direct !== null) return direct;

  for (const key of ["currentPricesWithOnePiece", "currentPrices", "skuRangePrices", "priceRanges"]) {
    for (const row of findJsonArray(html, key)) {
      if (!row || typeof row !== "object") continue;
      const record = row as Record<string, unknown>;
      const candidate = toPrice(record.price ?? record.priceText ?? record.minPrice);
      if (candidate !== null) return candidate;
    }
  }

  const match = html.match(/"price"\s*:\s*"?\s*[¥￥]?\s*(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : null;
}

function parseTitle(html: string) {
  const ogMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  if (ogMatch) {
    const og = decodeEntities(ogMatch[1]).trim();
    if (og) return cleanTitle(og);
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (titleMatch) {
    const title = cleanTitle(decodeEntities(titleMatch[1]));
    if (title) return title;
  }

  const info = findJsonObject(html, "offerInfoModel");
  for (const key of ["title", "subject", "offerTitle"]) {
    const value = info?.[key];
    if (typeof value === "string" && value.trim()) return cleanTitle(decodeEntities(value));
  }

  const subject = html.match(/"subject"\s*:\s*"((?:[^"\\]|\\.)*)"/);
  return subject ? cleanTitle(decodeEntities(subject[1])) : "";
}

function cleanTitle(value: string) {
  return value
    .replace(/\s*[-–—|]\s*(阿里巴巴|1688\.com|alibaba).*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDescription(html: string, fallback: string) {
  const ogMatch = html.match(
    /<meta[^>]+(?:property=["']og:description["']|name=["']description["'])[^>]+content=["']([^"']+)["']/i,
  );
  if (ogMatch) {
    const text = decodeEntities(ogMatch[1]).replace(/\s+/g, " ").trim();
    if (text.length > 20) return text;
  }
  return fallback;
}

function normalizeImageUrl(value: string) {
  let url = decodeEntities(value).trim();
  if (!url) return null;
  if (url.startsWith("//")) url = `https:${url}`;
  if (url.startsWith("http://")) url = `https://${url.slice(7)}`;
  if (!/^https:\/\//i.test(url)) return null;
  url = url.replace(/\s+/g, "");
  if (url.endsWith("\\")) url = url.slice(0, -1);
  url = url.replace(
    /\.(?:search|summ|\d{2,4}x\d{2,4})(?=\.(?:jpe?g|png|webp)(?:[?#]|$))/i,
    "",
  );
  url = url.replace(/_\d+x\d+(?=\.(?:jpe?g|png|webp)(?:[?#]|$))/i, "");
  return url;
}

function collectImageValues(value: unknown, out: string[]) {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectImageValues(item, out);
    return;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of [
      "fullPathImageURI",
      "imageURI",
      "imgUrl",
      "imageUrl",
      "original",
      "url",
      "src",
    ]) {
      const candidate = record[key];
      if (typeof candidate === "string") out.push(candidate);
    }
    for (const key of ["images", "imageList", "list"]) {
      if (record[key]) collectImageValues(record[key], out);
    }
  }
}

function isProductImage(url: string) {
  return (
    /^https:\/\/[^/]*alicdn\.com\//i.test(url) &&
    /\.(?:jpg|jpeg|png|webp)(?:\?.*)?$/i.test(url) &&
    !/cms\/upload/i.test(url) &&
    !/\/img\/logo/i.test(url)
  );
}

function uniqueImages(html: string) {
  const candidates: string[] = [];

  for (const key of ["offerImgList", "offerImages", "imageList", "detailImageList"]) {
    const value = findJsonValue(html, key, "[");
    if (Array.isArray(value)) collectImageValues(value, candidates);
  }

  for (const match of html.matchAll(/(?:https?:)?\\?\/\\?\/[^"'<>\\ ]+?\.(?:jpg|jpeg|png|webp)/gi)) {
    candidates.push(match[0].replace(/\\\//g, "/"));
  }

  const normalized = candidates
    .map(normalizeImageUrl)
    .filter((url): url is string => url !== null && isProductImage(url));

  const ibank = normalized.filter((url) => /cbu01\.alicdn\.com\/img\/ibank\//i.test(url));
  const pool = ibank.length ? ibank : normalized;
  const preferred = pool.filter((url) => /-cib\.(?:jpg|jpeg|png|webp)(?:\?.*)?$/i.test(url));
  const chosen = preferred.length ? [...preferred, ...pool.filter((url) => !preferred.includes(url))] : pool;

  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of chosen) {
    const key = url.split("?")[0].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(url);
    if (out.length >= 12) break;
  }
  return out;
}

function isBlocked(html: string) {
  if (!html || html.length < 2000) return true;
  if (/_____tmd_____|x5secdata|rgv587|\/punish\?|wrongpage|login\.1688\.com/i.test(html)) return true;
  return !(
    html.includes("propsList") ||
    html.includes("offerInfoModel") ||
    html.includes("productAttributes") ||
    html.includes("offerImgList")
  );
}

async function readHtml(url: string, headers: Record<string, string>, timeoutMs: number) {
  try {
    const response = await fetch(url, {
      headers,
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(Math.max(1500, timeoutMs)),
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

type FetchAttempt = { label: string; url: string; headers: Record<string, string> };

function buildAttempts(sourceUrl: string): FetchAttempt[] {
  const offerId = sourceUrl.match(/offer\/(\d+)/i)?.[1];
  if (!offerId) return [{ label: "source", url: sourceUrl, headers: DESKTOP_HEADERS }];

  const mobile = `https://m.1688.com/offer/${offerId}.html`;
  const detail = `https://detail.1688.com/offer/${offerId}.html`;
  const attempts: FetchAttempt[] = [
    { label: "m.1688.com", url: mobile, headers: MOBILE_HEADERS },
    { label: "detail.1688.com", url: detail, headers: DESKTOP_HEADERS },
  ];

  for (const proxy of PROXY_URLS) {
    attempts.push({ label: "proxy (mobile)", url: proxy(mobile), headers: MOBILE_HEADERS });
    attempts.push({ label: "proxy (detail)", url: proxy(detail), headers: DESKTOP_HEADERS });
  }

  return attempts;
}

async function fetch1688Html(sourceUrl: string) {
  const attempts = buildAttempts(sourceUrl);
  const deadline = Date.now() + SCRAPE_DEADLINE_MS;
  const tried: string[] = [];

  for (const attempt of attempts) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) break;

    tried.push(attempt.label);
    const html = await readHtml(attempt.url, attempt.headers, Math.min(ATTEMPT_TIMEOUT_MS, remaining));
    if (html && !isBlocked(html)) return html;
  }

  throw new Error(
    `1688 blocked the request from this server (tried ${tried.join(", ") || "no hosts"}). ` +
      "Please retry in a moment or paste the product details manually.",
  );
}

export async function scrape1688(sourceUrl: string) {
  const html = await fetch1688Html(sourceUrl);
  const title = parseTitle(html);
  const offerId =
    sourceUrl.match(/offer\/(\d+)/i)?.[1] ??
    (html.match(/"offerId"\s*:\s*"?(\d+)"?/)?.[1] ?? null);
  const description = parseDescription(html, title);

  return {
    sourceUrl,
    offerId,
    titleOriginal: title,
    title,
    descriptionOriginal: description,
    description,
    specs: parseSpecs(html),
    images: uniqueImages(html),
    priceCny: parsePrice(html),
  };
}
