export const EGOV_BASE = "https://data.egov.kz/api/v4";

export interface EgovRecord {
  latitude?: string | number;
  longitude?: string | number;
  [key: string]: unknown;
}

export interface GeoFeature {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: Record<string, unknown>;
}

export interface GeoCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

export async function fetchEgovDataset(
  dataset: string,
  options: { size?: number; version?: string; source?: object } = {}
): Promise<EgovRecord[]> {
  const key = process.env.DATA_EGOV_API_KEY;
  if (!key) return [];

  const version = options.version ?? "v1";
  const source = options.source ?? { size: options.size ?? 500 };

  const params = new URLSearchParams({
    apiKey: key,
    source: JSON.stringify(source),
  });

  const url = `${EGOV_BASE}/${dataset}/${version}?${params}`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) return [];

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export function recordsToGeoJSON(
  records: EgovRecord[],
  latKey = "latitude",
  lonKey = "longitude"
): GeoCollection {
  const features: GeoFeature[] = [];

  for (const r of records) {
    const lat = parseFloat(String(r[latKey] ?? ""));
    const lon = parseFloat(String(r[lonKey] ?? ""));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const { [latKey]: _lat, [lonKey]: _lon, ...props } = r;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [lon, lat] },
      properties: props,
    });
  }

  return { type: "FeatureCollection", features };
}
