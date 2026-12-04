import { NextResponse } from "next/server";

export const maxDuration = 15;

const CACHE_MS = 6 * 60 * 60 * 1000;

let cached: { base: "CNY"; quote: "GHS"; rate: number; asOf: string; fetchedAt: number } | null = null;

export async function GET() {
  const now = Date.now();
  if (cached && now - cached.fetchedAt < CACHE_MS) {
    return NextResponse.json(cached, {
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=21600" },
    });
  }

  try {
    const response = await fetch("https://open.er-api.com/v6/latest/CNY", {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) {
      const data = (await response.json()) as {
        rates?: Record<string, unknown>;
        time_last_update_utc?: string;
      };
      const rate = Number(data.rates?.GHS);
      if (Number.isFinite(rate) && rate > 0) {
        cached = {
          base: "CNY",
          quote: "GHS",
          rate,
          asOf: data.time_last_update_utc ?? new Date().toUTCString(),
          fetchedAt: now,
        };
        return NextResponse.json(cached, {
          headers: { "Cache-Control": "public, max-age=3600, s-maxage=21600" },
        });
      }
    }
  } catch {
    // Fall back to the configured rate below.
  }

  const fallback = Number(process.env.CNY_TO_GHS_RATE ?? "");
  if (Number.isFinite(fallback) && fallback > 0) {
    return NextResponse.json({
      base: "CNY",
      quote: "GHS",
      rate: fallback,
      asOf: "configured",
      fetchedAt: now,
    });
  }

  return NextResponse.json({ error: "FX rate unavailable" }, { status: 503 });
}
