import type { StyleSpecification } from "maplibre-gl";

const OPENFREEMAP_STYLES = {
  liberty: "https://tiles.openfreemap.org/styles/liberty",
  dark: "https://tiles.openfreemap.org/styles/dark",
  positron: "https://tiles.openfreemap.org/styles/positron",
  bright: "https://tiles.openfreemap.org/styles/bright",
} as const;

type OpenFreeMapStyle = keyof typeof OPENFREEMAP_STYLES;

/**
 * Returns a MapLibre style URL.
 * - If BASEMAP_URL is set → uses Osiris's own /api/basemap proxy.
 * - Otherwise → falls back to OpenFreeMap.
 */
export function getBasemapStyle(
  preferred: OpenFreeMapStyle = "dark"
): string | StyleSpecification {
  const baseUrl = process.env.NEXT_PUBLIC_BASEMAP_URL?.trim();
  const tileset = process.env.NEXT_PUBLIC_BASEMAP_TILESET?.trim();

  if (baseUrl && tileset) {
    return "/api/basemap/style";
  }

  return OPENFREEMAP_STYLES[preferred];
}
