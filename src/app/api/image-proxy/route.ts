import { NextResponse, type NextRequest } from "next/server";

export const maxDuration = 30;

const ALICDN_HOST = /(^|\.)alicdn\.com$/i;

const UPSTREAM_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Referer: "https://detail.1688.com/",
  Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
};

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url");
  if (!raw) return NextResponse.json({ error: "url is required" }, { status: 400 });

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: "Invalid image url" }, { status: 400 });
  }
  if (target.protocol !== "https:") {
    return NextResponse.json({ error: "Only https image urls are allowed" }, { status: 400 });
  }
  if (!ALICDN_HOST.test(target.hostname)) {
    return NextResponse.json({ error: "Image host is not allowed" }, { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: UPSTREAM_HEADERS,
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "Image unavailable" }, { status: 502 });
    }
    const finalUrl = new URL(upstream.url);
    if (finalUrl.protocol !== "https:" || !ALICDN_HOST.test(finalUrl.hostname)) {
      return NextResponse.json({ error: "Image unavailable" }, { status: 502 });
    }
    const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "Image unavailable" }, { status: 502 });
    }
    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400, immutable",
    };
    return new NextResponse(upstream.body, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Image unavailable" }, { status: 502 });
  }
}
