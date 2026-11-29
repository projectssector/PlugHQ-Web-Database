import { NextResponse, type NextRequest } from "next/server";
import { getImportStore } from "@/lib/import/store";
import type { ImportJob } from "@/lib/import/types";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const job = await getImportStore().getDraft(id);
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ job });
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  let patch: Partial<ImportJob>;
  try {
    patch = (await request.json()) as Partial<ImportJob>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const job = await getImportStore().updateDraft(id, patch);
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ job });
}
