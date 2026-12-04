import { NextResponse, type NextRequest } from "next/server";
import { checkImporterAccess, importerAuthFromRequest } from "@/lib/importer/auth";
import { approveDraft, rejectDraft } from "@/lib/importer/store";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  const auth = importerAuthFromRequest(request);
  const { id } = await context.params;
  let body: { action?: "approve" | "reject" };
  try {
    body = (await request.json()) as { action?: "approve" | "reject" };
  } catch {
    body = {};
  }
  const draft = body.action === "reject" ? await rejectDraft(id, auth) : await approveDraft(id, auth);
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  return NextResponse.json({ draft });
}
