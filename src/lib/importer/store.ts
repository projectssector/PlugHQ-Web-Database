import type { Draft, Specification } from "./types";
import { toEnglish } from "./translate";
import {
  localApproveDraft,
  localDeleteDraft,
  localGetDraft,
  localListDrafts,
  localRejectDraft,
  localSaveDraft,
  localUpdateDraft,
} from "./local-store";

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export type ImporterAuth = { accessToken?: string };

type DbStatus = "DRAFT" | "PUBLISHED" | "FAILED" | "ARCHIVED";

type ImportJobImageRow = {
  id: string;
  job_id: string;
  source_url: string;
  public_url: string | null;
  sort_order: number | string | null;
  selected: boolean | null;
};

type ImportJobRow = {
  id: string;
  source_url: string;
  source_offer_id: string | null;
  status: DbStatus;
  title_original: string | null;
  title_en: string | null;
  description_original: string | null;
  description_en: string | null;
  specs_original: Specification[] | null;
  specs_en: Specification[] | null;
  raw_payload: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  import_job_images?: ImportJobImageRow[] | null;
};

type RestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: string;
  prefer?: string;
};

function isSupabaseConfigured(auth?: ImporterAuth) {
  return Boolean(supabaseUrl && (auth?.accessToken ? anonKey : serviceRoleKey));
}

function shouldUseSupabase(auth?: ImporterAuth) {
  if (isSupabaseConfigured(auth)) return true;
  if (auth?.accessToken) throw new Error("Supabase is not configured");
  if (process.env.VERCEL) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  }
  return false;
}

async function rest<T>(path: string, options: RestOptions = {}, auth?: ImporterAuth): Promise<T> {
  const key = auth?.accessToken ? anonKey : serviceRoleKey;
  const bearer = auth?.accessToken ?? serviceRoleKey;
  if (!supabaseUrl || !key || !bearer) {
    throw new Error(auth?.accessToken ? "Supabase is not configured" : "SUPABASE_SERVICE_ROLE_KEY is not configured");
  }
  const headers: Record<string, string> = {
    apikey: key,
    Authorization: `Bearer ${bearer}`,
    "Content-Type": "application/json",
  };
  if (options.prefer) headers.Prefer = options.prefer;
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body,
    cache: "no-store",
  });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : `Supabase request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

function toNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function toUiStatus(status: DbStatus): Draft["status"] {
  if (status === "PUBLISHED") return "APPROVED";
  if (status === "ARCHIVED") return "REJECTED";
  return "DRAFT";
}

function toDbStatus(status: Draft["status"]): DbStatus {
  if (status === "APPROVED") return "PUBLISHED";
  if (status === "REJECTED") return "ARCHIVED";
  return "DRAFT";
}

function jobToDraft(job: ImportJobRow): Draft {
  const rows = [...(job.import_job_images ?? [])].sort(
    (a, b) => toNumber(a.sort_order) - toNumber(b.sort_order),
  );
  const raw = job.raw_payload ?? {};
  return {
    id: job.id,
    sourceUrl: job.source_url,
    offerId: job.source_offer_id,
    status: toUiStatus(job.status),
    titleOriginal: job.title_original ?? "",
    titleEn: job.title_en ?? job.title_original ?? "",
    descriptionOriginal: job.description_original ?? "",
    descriptionEn: job.description_en ?? job.description_original ?? "",
    specsOriginal: Array.isArray(job.specs_original) ? job.specs_original : [],
    specsEn: Array.isArray(job.specs_en) ? job.specs_en : [],
    images: rows.map((row) => row.public_url || row.source_url),
    selectedImages: Object.fromEntries(
      rows.map((row, index) => [String(index), row.selected !== false]),
    ),
    priceCny: raw.priceCny === null || raw.priceCny === undefined ? null : toNumber(raw.priceCny),
    itemPriceGhs: toNumber(raw.itemPriceGhs),
    shippingAndMarginGhs: toNumber(raw.shippingAndMarginGhs),
    localDeliveryGhs: toNumber(raw.localDeliveryGhs),
    internalNotes: typeof raw.internalNotes === "string" ? raw.internalNotes : "",
    createdAt: job.created_at,
    updatedAt: job.updated_at,
  };
}

function jobPayload(draft: Draft) {
  return {
    id: draft.id,
    source_url: draft.sourceUrl,
    source_offer_id: draft.offerId,
    status: toDbStatus(draft.status),
    title_original: draft.titleOriginal,
    title_en: draft.titleEn,
    description_original: draft.descriptionOriginal,
    description_en: draft.descriptionEn,
    specs_original: draft.specsOriginal,
    specs_en: draft.specsEn,
    raw_payload: {
      priceCny: draft.priceCny,
      itemPriceGhs: draft.itemPriceGhs,
      shippingAndMarginGhs: draft.shippingAndMarginGhs,
      localDeliveryGhs: draft.localDeliveryGhs,
      internalNotes: draft.internalNotes,
    },
    translation_status: "translated",
    translation_provider: "google-gtx",
    created_at: draft.createdAt,
    updated_at: draft.updatedAt,
  };
}

function imageRows(jobId: string, draft: Draft) {
  return draft.images.map((url, index) => ({
    job_id: jobId,
    source_url: url,
    public_url: url,
    sort_order: index,
    selected: draft.selectedImages[String(index)] !== false,
  }));
}

async function supabaseListDrafts(auth?: ImporterAuth): Promise<Draft[]> {
  const params = new URLSearchParams({
    select: "*,import_job_images(*)",
    order: "updated_at.desc",
  });
  const rows = await rest<ImportJobRow[]>(`import_jobs?${params.toString()}`, {}, auth);
  return rows.map(jobToDraft);
}

async function supabaseGetDraft(id: string, auth?: ImporterAuth): Promise<Draft | null> {
  const params = new URLSearchParams({
    select: "*,import_job_images(*)",
    id: `eq.${id}`,
    limit: "1",
  });
  const rows = await rest<ImportJobRow[]>(`import_jobs?${params.toString()}`, {}, auth);
  return rows[0] ? jobToDraft(rows[0]) : null;
}

async function supabaseSaveDraft(draft: Draft, auth?: ImporterAuth): Promise<Draft> {
  const existing = await supabaseGetDraft(draft.id, auth);
  if (existing) {
    const updated = await supabaseUpdateDraft(draft.id, draft, auth);
    return updated ?? draft;
  }
  const [row] = await rest<ImportJobRow[]>("import_jobs", {
    method: "POST",
    prefer: "return=representation",
    body: JSON.stringify(jobPayload(draft)),
  }, auth);
  if (draft.images.length) {
    await rest("import_job_images", {
      method: "POST",
      prefer: "return=minimal",
      body: JSON.stringify(imageRows(draft.id, draft)),
    }, auth);
  }
  return (await supabaseGetDraft(draft.id, auth)) ?? jobToDraft(row);
}

async function supabaseUpdateDraft(id: string, patch: Partial<Draft>, auth?: ImporterAuth): Promise<Draft | null> {
  const existing = await supabaseGetDraft(id, auth);
  if (!existing) return null;
  const merged: Draft = {
    ...existing,
    ...patch,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
  const payload: Record<string, unknown> = { ...jobPayload(merged) };
  delete payload.id;
  delete payload.created_at;
  await rest(`import_jobs?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    prefer: "return=minimal",
    body: JSON.stringify(payload),
  }, auth);
  if (patch.images) {
    await rest(`import_job_images?job_id=eq.${encodeURIComponent(id)}`, { method: "DELETE" }, auth);
    if (merged.images.length) {
      await rest("import_job_images", {
        method: "POST",
        prefer: "return=minimal",
        body: JSON.stringify(imageRows(id, merged)),
      }, auth);
    }
  } else if (patch.selectedImages) {
    await Promise.all(
      Object.entries(patch.selectedImages).map(([index, selected]) =>
        rest(`import_job_images?job_id=eq.${encodeURIComponent(id)}&sort_order=eq.${Number(index)}`, {
          method: "PATCH",
          prefer: "return=minimal",
          body: JSON.stringify({ selected: Boolean(selected) }),
        }, auth),
      ),
    );
  }
  return supabaseGetDraft(id, auth);
}

async function productSourceOfferId(draft: Draft, auth?: ImporterAuth): Promise<string | null> {
  if (!draft.offerId) return null;
  const params = new URLSearchParams({
    select: "id",
    source_offer_id: `eq.${draft.offerId}`,
    id: `neq.${draft.id}`,
    limit: "1",
  });
  const rows = await rest<{ id: string }[]>(`products?${params.toString()}`, {}, auth);
  return rows.length ? null : draft.offerId;
}

async function supabaseApproveDraft(id: string, auth?: ImporterAuth): Promise<Draft | null> {
  const draft = await supabaseGetDraft(id, auth);
  if (!draft) return null;
  const sourceOfferId = await productSourceOfferId(draft, auth);
  const slugBase = `1688-${draft.offerId ?? draft.id.slice(0, 8)}-${draft.id.slice(0, 6)}`;
  const slug = slugBase
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const title =
    toEnglish(draft.titleEn || draft.titleOriginal) || "Imported product";
  const specs = (draft.specsEn.length ? draft.specsEn : draft.specsOriginal).map(
    (spec) => ({ label: toEnglish(spec.label), value: toEnglish(spec.value) }),
  );
  const product = {
    id: draft.id,
    slug,
    title,
    description: toEnglish(draft.descriptionEn || draft.descriptionOriginal),
    category: "Accessories",
    status: "AVAILABLE_TO_ORDER",
    source: "HYBRID_1688",
    source_1688_url: draft.sourceUrl,
    source_offer_id: sourceOfferId,
    raw_imported_data: { importer: draft },
    item_price_ghs: draft.itemPriceGhs,
    shipping_and_margin_ghs: draft.shippingAndMarginGhs,
    local_delivery_ghs: draft.localDeliveryGhs,
    specifications: specs,
    internal_notes: draft.internalNotes,
    is_published: true,
  };
  await rest("products?on_conflict=id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: JSON.stringify(product),
  }, auth);
  await rest(`product_images?product_id=eq.${encodeURIComponent(draft.id)}`, { method: "DELETE" }, auth);
  const selected = draft.images.filter(
    (url, index) => Boolean(url) && draft.selectedImages[String(index)] !== false,
  );
  if (selected.length) {
    await rest("product_images", {
      method: "POST",
      prefer: "return=minimal",
      body: JSON.stringify(
        selected.map((url, index) => ({
          product_id: draft.id,
          storage_path: "",
          public_url: url,
          source_url: url,
          sort_order: index,
          is_primary: index === 0,
        })),
      ),
    }, auth);
  }
  return (await supabaseUpdateDraft(id, { status: "APPROVED" }, auth)) ?? draft;
}

export async function listDrafts(auth?: ImporterAuth): Promise<Draft[]> {
  return shouldUseSupabase(auth) ? supabaseListDrafts(auth) : localListDrafts();
}

export async function getDraft(id: string, auth?: ImporterAuth): Promise<Draft | null> {
  return shouldUseSupabase(auth) ? supabaseGetDraft(id, auth) : localGetDraft(id);
}

export async function saveDraft(draft: Draft, auth?: ImporterAuth): Promise<Draft> {
  return shouldUseSupabase(auth) ? supabaseSaveDraft(draft, auth) : localSaveDraft(draft);
}

export async function updateDraft(id: string, patch: Partial<Draft>, auth?: ImporterAuth): Promise<Draft | null> {
  return shouldUseSupabase(auth) ? supabaseUpdateDraft(id, patch, auth) : localUpdateDraft(id, patch);
}

export async function approveDraft(id: string, auth?: ImporterAuth): Promise<Draft | null> {
  return shouldUseSupabase(auth) ? supabaseApproveDraft(id, auth) : localApproveDraft(id);
}

export async function rejectDraft(id: string, auth?: ImporterAuth): Promise<Draft | null> {
  return shouldUseSupabase(auth) ? supabaseUpdateDraft(id, { status: "REJECTED" }, auth) : localRejectDraft(id);
}

async function supabaseDeleteDraft(id: string, auth?: ImporterAuth): Promise<boolean> {
  const existing = await supabaseGetDraft(id, auth);
  if (!existing) return false;
  await rest(`import_job_images?job_id=eq.${encodeURIComponent(id)}`, { method: "DELETE" }, auth);
  await rest(`import_jobs?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" }, auth);
  return true;
}

export async function deleteDraft(id: string, auth?: ImporterAuth): Promise<boolean> {
  return shouldUseSupabase(auth) ? supabaseDeleteDraft(id, auth) : localDeleteDraft(id);
}
