import { NextResponse, type NextRequest } from "next/server";
import { getImportStore } from "@/lib/import/store";
import type { PublishDraftInput } from "@/lib/import/types";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  let input: PublishDraftInput;
  try {
    input = (await request.json()) as PublishDraftInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!input?.title || typeof input.title !== "string") {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  const result = await getImportStore().publishDraft(id, input);
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, ...result });
}
