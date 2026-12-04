import { NextResponse, type NextRequest } from "next/server";
import { checkImporterAccess, importerAuthFromRequest } from "@/lib/importer/auth";
import { deleteDraft, getDraft, updateDraft } from "@/lib/importer/store";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  const { id } = await context.params;
  const draft = await getDraft(id, importerAuthFromRequest(request));
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  return NextResponse.json({ draft });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  const auth = importerAuthFromRequest(request);
  const { id } = await context.params;
  let patch: Record<string, unknown>;
  try {
    patch = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const draft = await updateDraft(id, patch as never, auth);
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  return NextResponse.json({ draft });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  const { id } = await context.params;
  const deleted = await deleteDraft(id, importerAuthFromRequest(request));
  if (!deleted) return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
