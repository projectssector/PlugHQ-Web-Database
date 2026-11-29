import { NextResponse, type NextRequest } from "next/server";
import { getImportStore } from "@/lib/import/store";
import { importerSecret } from "@/lib/import/env";
import type { IngestPayload } from "@/lib/import/types";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(request: NextRequest) {
  const secret = importerSecret();
  const provided = request.headers.get("x-importer-secret") || "";
  if (secret && provided !== secret) return unauthorized();
  if (!secret && process.env.NODE_ENV === "production") return unauthorized();

  let payload: IngestPayload;
  try {
    payload = (await request.json()) as IngestPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!payload?.sourceUrl || typeof payload.sourceUrl !== "string") {
    return NextResponse.json({ error: "sourceUrl is required" }, { status: 400 });
  }

  try {
    const job = await getImportStore().upsertFromIngest(payload);
    return NextResponse.json({ ok: true, job }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to ingest draft";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
