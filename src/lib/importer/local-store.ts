import fs from "node:fs/promises";
import path from "node:path";
import type { Draft } from "./types";
import { toEnglish } from "./translate";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "importer-drafts.json");
const PRODUCTS = path.join(DATA_DIR, "importer-approved-products.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2), "utf8");
}

export async function localListDrafts(): Promise<Draft[]> {
  const drafts = await readJson<Draft[]>(FILE, []);
  return drafts.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function localGetDraft(id: string): Promise<Draft | null> {
  const drafts = await readJson<Draft[]>(FILE, []);
  return drafts.find((draft) => draft.id === id) ?? null;
}

export async function localSaveDraft(draft: Draft): Promise<Draft> {
  const drafts = await readJson<Draft[]>(FILE, []);
  const index = drafts.findIndex((item) => item.id === draft.id);
  if (index >= 0) drafts[index] = draft;
  else drafts.unshift(draft);
  await writeJson(FILE, drafts);
  return draft;
}

export async function localUpdateDraft(id: string, patch: Partial<Draft>): Promise<Draft | null> {
  const drafts = await readJson<Draft[]>(FILE, []);
  const index = drafts.findIndex((item) => item.id === id);
  if (index < 0) return null;
  drafts[index] = { ...drafts[index], ...patch, id: drafts[index].id, updatedAt: new Date().toISOString() };
  await writeJson(FILE, drafts);
  return drafts[index];
}

function localSlug(draft: Draft) {
  return `1688-${draft.offerId ?? draft.id.slice(0, 8)}-${draft.id.slice(0, 6)}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function localApproveDraft(id: string): Promise<Draft | null> {
  const draft = await localUpdateDraft(id, { status: "APPROVED" });
  if (!draft) return null;
  const products = await readJson<Array<Record<string, unknown>>>(PRODUCTS, []);
  const record = {
    id: draft.id,
    slug: localSlug(draft),
    title: toEnglish(draft.titleEn || draft.titleOriginal) || "Imported product",
    description: toEnglish(draft.descriptionEn || draft.descriptionOriginal),
    category: "Accessories",
    status: "AVAILABLE_TO_ORDER",
    source: "HYBRID_1688",
    specifications: (draft.specsEn.length ? draft.specsEn : draft.specsOriginal).map(
      (spec) => ({ label: toEnglish(spec.label), value: toEnglish(spec.value) }),
    ),
    images: draft.images.filter(
      (url, index) => Boolean(url) && draft.selectedImages[String(index)] !== false,
    ),
    itemPriceGhs: draft.itemPriceGhs,
    shippingAndMarginGhs: draft.shippingAndMarginGhs,
    localDeliveryGhs: draft.localDeliveryGhs,
    sourceUrl: draft.sourceUrl,
    location: "Accra, Ghana",
    deliveredOn: "Ready to order",
    isPublished: true,
    art: 1,
    approvedAt: new Date().toISOString(),
  };
  const existing = products.findIndex((product) => product.id === draft.id);
  if (existing >= 0) products[existing] = record;
  else products.unshift(record);
  await writeJson(PRODUCTS, products);
  return draft;
}

export async function localApprovedProducts(): Promise<Array<Record<string, unknown>>> {
  return readJson<Array<Record<string, unknown>>>(PRODUCTS, []);
}

export async function localRejectDraft(id: string): Promise<Draft | null> {
  return localUpdateDraft(id, { status: "REJECTED" });
}

export async function localDeleteDraft(id: string): Promise<boolean> {
  const drafts = await readJson<Draft[]>(FILE, []);
  const next = drafts.filter((draft) => draft.id !== id);
  if (next.length === drafts.length) return false;
  await writeJson(FILE, next);
  return true;
}
