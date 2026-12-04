import { NextResponse, type NextRequest } from "next/server";
import { checkImporterAccess, importerAuthFromRequest } from "@/lib/importer/auth";
import { listDrafts, saveDraft } from "@/lib/importer/store";
import { scrape1688 } from "@/lib/importer/scraper";
import { translateMany, toEnglish } from "@/lib/importer/translate";
import type { Draft, IngestPayload } from "@/lib/importer/types";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  return NextResponse.json({ drafts: await listDrafts(importerAuthFromRequest(request)) });
}

export async function POST(request: NextRequest) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  const auth = importerAuthFromRequest(request);
  let body: IngestPayload & { sourceUrl?: string };
  try {
    body = (await request.json()) as IngestPayload & { sourceUrl?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const sourceUrl = body.sourceUrl?.trim();
  if (!sourceUrl) return NextResponse.json({ error: "sourceUrl is required" }, { status: 400 });

  try {
    const scraped = body.titleOriginal || body.title || body.descriptionOriginal || body.description
      ? {
          sourceUrl,
          offerId: body.offerId ?? null,
          titleOriginal: body.titleOriginal ?? body.title ?? "",
          title: body.title ?? body.titleOriginal ?? "",
          descriptionOriginal: body.descriptionOriginal ?? body.description ?? "",
          description: body.description ?? body.descriptionOriginal ?? "",
          specs: body.specs ?? [],
          images: body.images ?? [],
          priceCny: body.priceCny ?? null,
        }
      : await scrape1688(sourceUrl);

    const specList = Array.isArray(scraped.specs) ? scraped.specs : [];
    const sourceTitle = scraped.titleOriginal || scraped.title;
    const sourceDescription = scraped.descriptionOriginal || scraped.description;
    const translated = await translateMany([
      sourceTitle,
      sourceDescription,
      ...specList.flatMap((spec) => [spec.label, spec.value]),
    ]);
    const titleEn = translated[0]?.trim() || toEnglish(sourceTitle) || "Imported product";
    const descriptionEn = translated[1]?.trim() || toEnglish(sourceDescription);
    const specsEn = specList
      .map((spec, index) => ({
        label: translated[2 + index * 2]?.trim() || toEnglish(spec.label) || "Specification",
        value: translated[3 + index * 2]?.trim() || toEnglish(spec.value) || spec.value,
      }))
      .filter((spec) => spec.label !== "Specification" || spec.value);

    const now = new Date().toISOString();
    const draft: Draft = {
      id: crypto.randomUUID(),
      sourceUrl,
      offerId: scraped.offerId ?? null,
      status: "DRAFT",
      titleOriginal: scraped.titleOriginal || scraped.title,
      titleEn,
      descriptionOriginal: scraped.descriptionOriginal || scraped.description,
      descriptionEn,
      specsOriginal: Array.isArray(scraped.specs) ? scraped.specs : [],
      specsEn,
      images: scraped.images,
      selectedImages: Object.fromEntries(scraped.images.map((_, index) => [String(index), true])),
      priceCny: scraped.priceCny,
      itemPriceGhs: 0,
      shippingAndMarginGhs: 0,
      localDeliveryGhs: 0,
      internalNotes: "",
      createdAt: now,
      updatedAt: now,
    };
    await saveDraft(draft, auth);
    return NextResponse.json({ ok: true, job: draft }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create draft";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
