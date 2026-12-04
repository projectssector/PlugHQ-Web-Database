import { NextResponse, type NextRequest } from "next/server";
import { checkImporterAccess, importerAuthFromRequest } from "@/lib/importer/auth";
import { getDraft, updateDraft } from "@/lib/importer/store";
import { translateMany, toEnglish } from "@/lib/importer/translate";

export const maxDuration = 60;

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;

  const auth = importerAuthFromRequest(request);
  const { id } = await context.params;
  const draft = await getDraft(id, auth);
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 });

  const specsOriginal = Array.isArray(draft.specsOriginal) ? draft.specsOriginal : [];
  const sourceTitle = (draft.titleOriginal || draft.titleEn || "").trim();
  const sourceDescription = (draft.descriptionOriginal || draft.descriptionEn || "").trim();

  try {
    const translated = await translateMany([
      sourceTitle,
      sourceDescription,
      ...specsOriginal.flatMap((spec) => [spec.label, spec.value]),
    ]);

    const specsEn = specsOriginal
      .map((spec, index) => ({
        label: translated[2 + index * 2]?.trim() || toEnglish(spec.label) || "Specification",
        value: translated[3 + index * 2]?.trim() || toEnglish(spec.value) || spec.value,
      }))
      .filter((spec) => spec.label !== "Specification" || spec.value);

    const updated = await updateDraft(
      id,
      {
        titleEn: translated[0]?.trim() || toEnglish(sourceTitle) || "Imported product",
        descriptionEn: translated[1]?.trim() || toEnglish(sourceDescription),
        specsEn,
      },
      auth,
    );

    if (!updated) return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    return NextResponse.json({ draft: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Translation failed" },
      { status: 502 },
    );
  }
}
