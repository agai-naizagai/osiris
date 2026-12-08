import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 100;
const MAX_PAGES = 30; // up to 3000 records

async function fetchPage(key: string, from: number): Promise<any[]> {
  const source = encodeURIComponent(JSON.stringify({ size: PAGE_SIZE, from }));
  const url = `https://data.egov.kz/api/v4/astana_kalasynyn_kylmystyk_kuk1/v1?apiKey=${key}&source=${source}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function GET(req: NextRequest) {
  const key = process.env.DATA_EGOV_API_KEY ?? "";
  if (!key) {
    return NextResponse.json({ type: "FeatureCollection", features: [] });
  }

  const sp = req.nextUrl?.searchParams;
  const west = parseFloat(sp?.get("west") ?? "");
  const south = parseFloat(sp?.get("south") ?? "");
  const east = parseFloat(sp?.get("east") ?? "");
  const north = parseFloat(sp?.get("north") ?? "");
  const hasBounds = [west, south, east, north].every(Number.isFinite);

  // Fetch pages in parallel (batches of 5 to avoid overwhelming the API)
  const all: any[] = [];
  for (let batch = 0; batch < MAX_PAGES; batch += 5) {
    const pages = await Promise.all(
      Array.from({ length: 5 }, (_, i) => fetchPage(key, (batch + i) * PAGE_SIZE))
    );
    let gotAny = false;
    for (const chunk of pages) {
      if (chunk.length > 0) {
        all.push(...chunk);
        gotAny = true;
      }
    }
    if (!gotAny) break;
    // Stop early if the last page in the batch was short
    if (pages[pages.length - 1].length < PAGE_SIZE) break;
  }

  const features = all
    .map((r) => {
      const lat = parseFloat(String(r?.latitude ?? ""));
      const lon = parseFloat(String(r?.longitude ?? ""));
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      if (hasBounds && (lon < west || lon > east || lat < south || lat > north)) return null;

      const { latitude, longitude, ...props } = r;
      return {
        type: "Feature" as const,
        geometry: { type: "Point" as const, coordinates: [lon, lat] },
        properties: props,
      };
    })
    .filter(Boolean);

  return NextResponse.json(
    { type: "FeatureCollection", features },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}