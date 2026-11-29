import { NextResponse, type NextRequest } from "next/server";
import { getImportStore } from "@/lib/import/store";

export async function GET() {
  const drafts = await getImportStore().listDrafts();
  return NextResponse.json({ drafts });
}

export async function POST(request: NextRequest) {
  let body: { sourceUrl?: string };
  try {
    body = (await request.json()) as { sourceUrl?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const sourceUrl = body.sourceUrl?.trim();
  if (!sourceUrl) return NextResponse.json({ error: "sourceUrl is required" }, { status: 400 });
  const job = await getImportStore().upsertFromIngest({ sourceUrl, raw: { createdManually: true } });
  return NextResponse.json({ ok: true, job }, { status: 201 });
}
