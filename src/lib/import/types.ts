import type { ImportSource, ListingStatus, Specification } from "@/lib/data";

export type ImportJobStatus = "DRAFT" | "PUBLISHED" | "FAILED" | "ARCHIVED";
export type TranslationStatus = "pending" | "translated" | "manual" | "skipped" | "failed";

export interface ImportJobImage {
  id: string;
  sourceUrl: string;
  storagePath?: string | null;
  publicUrl?: string | null;
  sortOrder: number;
  selected: boolean;
}

export interface ImportJob {
  id: string;
  sourceUrl: string;
  sourceOfferId?: string | null;
  status: ImportJobStatus;
  titleOriginal: string;
  titleEn: string;
  descriptionOriginal: string;
  descriptionEn: string;
  specsOriginal: Specification[];
  specsEn: Specification[];
  priceTiers: Array<Record<string, unknown>>;
  rawPayload: Record<string, unknown>;
  translationStatus: TranslationStatus;
  translationProvider?: string | null;
  errorMessage?: string | null;
  draftProductId?: string | null;
  publishedProductId?: string | null;
  images: ImportJobImage[];
  createdAt: string;
  updatedAt: string;
}

export interface IngestPayload {
  sourceUrl: string;
  offerId?: string;
  title?: string;
  titleOriginal?: string;
  description?: string;
  descriptionOriginal?: string;
  specs?: Specification[] | string | Record<string, string>;
  images?: Array<string | { url: string; selected?: boolean }>;
  priceTiers?: Array<Record<string, unknown>>;
  raw?: Record<string, unknown>;
}

export interface PublishDraftInput {
  title: string;
  description: string;
  category: string;
  status: ListingStatus;
  specifications: Specification[];
  itemPriceGhs: number;
  shippingAndMarginGhs: number;
  localDeliveryGhs: number;
  estimatedWeightKg?: number | null;
  internalNotes?: string;
  location?: string;
  deliveredOn?: string;
  isPublished?: boolean;
  selectedImageIds: string[];
  source: ImportSource;
}

export interface ImportStore {
  listDrafts(): Promise<ImportJob[]>;
  getDraft(id: string): Promise<ImportJob | null>;
  upsertFromIngest(payload: IngestPayload): Promise<ImportJob>;
  updateDraft(id: string, patch: Partial<ImportJob>): Promise<ImportJob | null>;
  publishDraft(id: string, input: PublishDraftInput): Promise<{ job: ImportJob; productId: string } | null>;
}
