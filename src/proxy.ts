import { NextResponse, type NextRequest } from "next/server";
import { checkImporterAccess } from "@/lib/importer/auth";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/importer" && request.nextUrl.searchParams.get("embed") === "1") {
    return NextResponse.next();
  }

  const denied = await checkImporterAccess(request);
  if (denied) return denied;
  return NextResponse.next();
}

export const config = {
  matcher: ["/importer/:path*", "/api/import/:path*"],
};
