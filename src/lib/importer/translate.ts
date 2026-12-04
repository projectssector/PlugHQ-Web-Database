type Spec = { label: string; value: string };

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
const CJK_RUN = /[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]+/g;
const MAX_CHUNK_CHARS = 5200;
const MAX_CHUNK_ITEMS = 50;
const TRANSLATE_BUDGET_MS = 20_000;

const cache = new Map<string, string>();

const GLOSSARY: [string, string][] = [
  ["电池容量", "Battery capacity"],
  ["屏幕尺寸", "Screen size"],
  ["上市时间", "Release date"],
  ["最小起订量", "MOQ"],
  ["产品类别", "Product category"],
  ["品牌名称", "Brand name"],
  ["是否进口", "Imported"],
  ["加工方式", "Processing method"],
  ["规格", "Specification"],
  ["容量", "Capacity"],
  ["材质", "Material"],
  ["颜色", "Color"],
  ["尺寸", "Size"],
  ["重量", "Weight"],
  ["产地", "Origin"],
  ["品牌", "Brand"],
  ["型号", "Model"],
  ["分辨率", "Resolution"],
  ["接口", "Interface"],
  ["功率", "Power"],
  ["电压", "Voltage"],
  ["风格", "Style"],
  ["图案", "Pattern"],
  ["功能", "Function"],
  ["类型", "Type"],
  ["系列", "Series"],
  ["保修期", "Warranty"],
  ["货号", "Item number"],
  ["净重", "Net weight"],
  ["毛重", "Gross weight"],
  ["长度", "Length"],
  ["宽度", "Width"],
  ["高度", "Height"],
  ["直径", "Diameter"],
  ["厚度", "Thickness"],
  ["数量", "Quantity"],
  ["单位", "Unit"],
  ["长", "Length"],
  ["宽", "Width"],
  ["高", "Height"],
  ["毫安时", "mAh"],
  ["毫安", "mAh"],
  ["厘米", "cm"],
  ["毫米", "mm"],
  ["千克", "kg"],
  ["公斤", "kg"],
  ["英寸", "inch"],
  ["伏特", "V"],
  ["赫兹", "Hz"],
  ["克", "g"],
  ["米", "m"],
  ["寸", "inch"],
  ["伏", "V"],
  ["瓦", "W"],
  ["无", "None"],
  ["是", "Yes"],
  ["否", "No"],
];

function glossaryEnglish(value: string) {
  let text = value.normalize("NFKC");
  for (const [zh, en] of GLOSSARY) {
    if (text.includes(zh)) text = text.split(zh).join(` ${en} `);
  }
  return toEnglish(text);
}

export function toEnglish(value: string) {
  const normalized = value.normalize("NFKC");
  const stripped = normalized.replace(CJK_RUN, " ").replace(/\s+/g, " ").trim();
  return stripped
    .replace(/\s+([,.;:!?%)])/g, "$1")
    .replace(/\(\s+/g, "(")
    .trim();
}

const GOOGLE_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function needsTranslation(value: string) {
  return CJK.test(value);
}

async function fetchJson(url: string, timeoutMs: number) {
  try {
    const response = await fetch(url, {
      headers: GOOGLE_HEADERS,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return { ok: false as const, status: response.status };
    return { ok: true as const, data: (await response.json()) as unknown };
  } catch {
    return { ok: false as const, status: 0 };
  }
}

function parseBatch(data: unknown, count: number): string[] | null {
  if (!Array.isArray(data)) return null;
  if (count > 1 && data.length !== count) return null;
  const out: string[] = [];
  for (const entry of data) {
    if (typeof entry === "string") out.push(entry);
    else if (Array.isArray(entry)) out.push(String(entry[0] ?? ""));
    else return null;
  }
  return out.length === count ? out : null;
}

function chunk(values: string[]) {
  const chunks: string[][] = [];
  let current: string[] = [];
  let size = 0;
  for (const value of values) {
    const cost = encodeURIComponent(value).length + 6;
    if (current.length && (size + cost > MAX_CHUNK_CHARS || current.length >= MAX_CHUNK_ITEMS)) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(value);
    size += cost;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

async function translateChunk(values: string[], deadline: number): Promise<(string | null)[]> {
  const params = new URLSearchParams({ client: "gtx", sl: "zh-CN", tl: "en" });
  for (const value of values) params.append("q", value);
  const url = `https://translate.googleapis.com/translate_a/t?${params.toString()}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining < 500) break;
    const result = await fetchJson(url, Math.min(10000, remaining));
    if (result.ok) {
      const parsed = parseBatch(result.data, values.length);
      if (parsed) return parsed.map((value) => value.trim());
    }
    if (!result.ok && result.status !== 0 && result.status !== 429 && result.status < 500) break;
    await delay(500 * (attempt + 1));
  }

  return values.map(() => null);
}

async function translateSingle(text: string, deadline: number): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=${encodeURIComponent(
    text,
  )}`;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining < 500) break;
    const result = await fetchJson(url, Math.min(8000, remaining));
    if (result.ok) {
      const data = result.data;
      if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
      const joined = (data[0] as unknown[])
        .map((item) => (Array.isArray(item) ? String(item[0] ?? "") : ""))
        .join("")
        .trim();
      if (joined) return joined;
      return null;
    }
    await delay(400 * (attempt + 1));
  }
  return null;
}

async function translateMyMemory(text: string, deadline: number): Promise<string | null> {
  if (text.length > 480) return null;
  const remaining = deadline - Date.now();
  if (remaining < 500) return null;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=zh-CN|en`;
  const result = await fetchJson(url, Math.min(6000, remaining));
  if (!result.ok) return null;
  const data = result.data as { responseData?: { translatedText?: unknown } } | null;
  const translated = data?.responseData?.translatedText;
  if (typeof translated !== "string") return null;
  const value = translated.trim();
  if (!value || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(value)) return null;
  return value;
}

function finalizeEnglish(source: string, value: string) {
  let cleaned = toEnglish(value);
  if (!cleaned) cleaned = glossaryEnglish(source);
  if (!cleaned) cleaned = source.trim();
  if (cleaned && !CJK.test(cleaned)) cache.set(source, cleaned);
  return cleaned;
}

export async function translateMany(values: string[]): Promise<string[]> {
  const results = [...values];
  const groups = new Map<string, number[]>();

  values.forEach((value, index) => {
    const text = value.trim();
    if (!text || !needsTranslation(text)) return;
    const cached = cache.get(text);
    if (cached !== undefined) {
      results[index] = cached;
      return;
    }
    const indexes = groups.get(text);
    if (indexes) indexes.push(index);
    else groups.set(text, [index]);
  });

  const unique = [...groups.keys()];
  if (!unique.length) return results;

  const deadline = Date.now() + TRANSLATE_BUDGET_MS;
  for (const batch of chunk(unique)) {
    if (Date.now() >= deadline) break;
    const translated = await translateChunk(batch, deadline);
    for (let index = 0; index < batch.length; index += 1) {
      const source = batch[index];
      let value = translated[index]?.trim() ?? "";

      if (!value || CJK.test(value)) {
        const single = await translateSingle(source, deadline);
        if (single && (!CJK.test(single) || !value)) value = single;
      }

      if (!value || CJK.test(value)) {
        const memory = await translateMyMemory(source, deadline);
        if (memory && (!CJK.test(memory) || !value)) value = memory;
      }

      const cleaned = finalizeEnglish(source, value);
      for (const target of groups.get(source) ?? []) results[target] = cleaned;
    }
  }

  for (const source of unique) {
    const cleaned = finalizeEnglish(source, "");
    for (const target of groups.get(source) ?? []) {
      const current = results[target];
      if (!current || CJK.test(current)) results[target] = cleaned;
    }
  }

  return results;
}

export async function translateText(text: string): Promise<string> {
  const value = text.trim();
  if (!value) return "";
  const [translated] = await translateMany([value]);
  return translated?.trim() ?? "";
}

export async function translateSpecs(specs: Spec[]): Promise<Spec[]> {
  const flat: string[] = [];
  for (const spec of specs) {
    flat.push(spec.label, spec.value);
  }
  const translated = await translateMany(flat);
  return specs.map((spec, index) => ({
    label: translated[index * 2]?.trim() ?? "",
    value: translated[index * 2 + 1]?.trim() ?? "",
  }));
}
