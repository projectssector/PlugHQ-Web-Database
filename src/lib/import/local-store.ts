import { promises as fs } from "fs";
import path from "path";
import type { ImportJob, ImportStore, IngestPayload, PublishDraftInput } from "./types";
import { extractOfferId, makeDraftTitle, normalizeImages, normalizeSpecs } from "./normalize";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "import-jobs.json");

async function readAll(): Promise<ImportJob[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as ImportJob[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(jobs: ImportJob[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(jobs, null, 2), "utf8");
}

function now() {
  return new Date().toISOString();
}

export class LocalImportStore implements ImportStore {
  async listDrafts(): Promise<ImportJob[]> {
    const jobs = await readAll();
    return jobs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getDraft(id: string): Promise<ImportJob | null> {
    const jobs = await readAll();
    return jobs.find((j) => j.id === id) ?? null;
  }

  async upsertFromIngest(payload: IngestPayload): Promise<ImportJob> {
    const jobs = await readAll();
    const offerId = extractOfferId(payload.sourceUrl, payload.offerId);
    const existingIdx = offerId ? jobs.findIndex((j) => j.sourceOfferId === offerId) : -1;
    const ts = now();
    const base: ImportJob = {
      id: existingIdx >= 0 ? jobs[existingIdx].id : crypto.randomUUID(),
      sourceUrl: payload.sourceUrl,
      sourceOfferId: offerId,
      status: "DRAFT",
      titleOriginal: (payload.titleOriginal || payload.title || "").trim(),
      titleEn: (payload.title || "").trim(),
      descriptionOriginal: (payload.descriptionOriginal || payload.description || "").trim(),
      descriptionEn: (payload.description || "").trim(),
      specsOriginal: normalizeSpecs(payload.specs),
      specsEn: normalizeSpecs(payload.specs),
      priceTiers: payload.priceTiers ?? [],
      rawPayload: payload.raw ?? (payload as unknown as Record<string, unknown>),
      translationStatus: "manual",
      translationProvider: null,
      errorMessage: null,
      draftProductId: existingIdx >= 0 ? jobs[existingIdx].draftProductId : null,
      publishedProductId: existingIdx >= 0 ? jobs[existingIdx].publishedProductId : null,
      images: normalizeImages(payload.images),
      createdAt: existingIdx >= 0 ? jobs[existingIdx].createdAt : ts,
      updatedAt: ts,
    };
    base.titleEn = base.titleEn || makeDraftTitle(payload, offerId);
    if (existingIdx >= 0) jobs[existingIdx] = { ...jobs[existingIdx], ...base, id: jobs[existingIdx].id, createdAt: jobs[existingIdx].createdAt };
    else jobs.unshift(base);
    await writeAll(jobs);
    return existingIdx >= 0 ? jobs[existingIdx] : base;
  }

  async updateDraft(id: string, patch: Partial<ImportJob>): Promise<ImportJob | null> {
    const jobs = await readAll();
    const idx = jobs.findIndex((j) => j.id === id);
    if (idx < 0) return null;
    jobs[idx] = { ...jobs[idx], ...patch, id: jobs[idx].id, createdAt: jobs[idx].createdAt, updatedAt: now() };
    await writeAll(jobs);
    return jobs[idx];
  }

  async publishDraft(id: string, input: PublishDraftInput): Promise<{ job: ImportJob; productId: string } | null> {
    const jobs = await readAll();
    const idx = jobs.findIndex((j) => j.id === id);
    if (idx < 0) return null;
    const productId = jobs[idx].publishedProductId ?? crypto.randomUUID();
    jobs[idx] = {
      ...jobs[idx],
      status: "PUBLISHED",
      titleEn: input.title,
      descriptionEn: input.description,
      specsEn: input.specifications,
      publishedProductId: productId,
      updatedAt: now(),
      rawPayload: { ...jobs[idx].rawPayload, publishInput: input as unknown as Record<string, unknown> },
    };
    await writeAll(jobs);
    // Local mode: persist published product snapshot alongside jobs for admin preview.
    const productsFile = path.join(DATA_DIR, "published-products.json");
    let products: Array<Record<string, unknown>> = [];
    try { products = JSON.parse(await fs.readFile(productsFile, "utf8")); } catch {}
    const record = { id: productId, ...input, sourceUrl: jobs[idx].sourceUrl, sourceOfferId: jobs[idx].sourceOfferId, updatedAt: jobs[idx].updatedAt };
    const pidx = products.findIndex((p) => p.id === productId);
    if (pidx >= 0) products[pidx] = record; else products.unshift(record);
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2), "utf8");
    return { job: jobs[idx], productId };
  }
}
