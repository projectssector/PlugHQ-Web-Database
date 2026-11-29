import type { Specification } from "@/lib/data";
import type { IngestPayload, ImportJobImage } from "./types";

function slugPart(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "item";
}

export function extractOfferId(sourceUrl: string, explicit?: string) {
  if (explicit?.trim()) return explicit.trim();
  const m = sourceUrl.match(/offer\/(\d+)/i) || sourceUrl.match(/[?&]id=(\d+)/i);
  return m?.[1] ?? null;
}

export function normalizeSpecs(input: IngestPayload["specs"]): Specification[] {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input
      .map((s) => ({ label: String(s.label ?? "").trim(), value: String(s.value ?? "").trim() }))
      .filter((s) => s.label || s.value);
  }
  if (typeof input === "string") {
    return input
      .split(/\n+/)
      .map((line) => line.split(/[:：]/))
      .map(([label, ...rest]) => ({ label: (label ?? "").trim(), value: rest.join(":").trim() }))
      .filter((s) => s.label || s.value);
  }
  return Object.entries(input).map(([label, value]) => ({ label: label.trim(), value: String(value).trim() }));
}

export function normalizeImages(images: IngestPayload["images"]): ImportJobImage[] {
  return (images ?? [])
    .map((img, i) => {
      const url = typeof img === "string" ? img : img.url;
      return {
        id: crypto.randomUUID(),
        sourceUrl: String(url).trim(),
        sortOrder: i,
        selected: typeof img === "string" ? true : img.selected !== false,
        storagePath: null,
        publicUrl: null,
      };
    })
    .filter((img) => /^https?:\/\//i.test(img.sourceUrl));
}

export function makeDraftTitle(payload: IngestPayload, offerId: string | null) {
  return (payload.title || payload.titleOriginal || "").trim() || `1688 Draft ${offerId ?? slugPart(payload.sourceUrl)}`;
}

export function makeSlug(title: string, offerId?: string | null) {
  const base = slugPart(title);
  return offerId ? `${base}-${offerId}` : `${base}-${Date.now().toString(36)}`;
}
