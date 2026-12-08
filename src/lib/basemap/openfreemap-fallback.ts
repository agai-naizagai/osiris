// Fallback basemap for Osiris when BASEMAP_URL is empty.
// Drop this logic into the map initialization (OsirisMap.tsx or equivalent).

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
 * - Otherwise → falls back to OpenFreeMap (free, no key).
 */
export function getBasemapStyle(
  preferred: OpenFreeMapStyle = "dark"
): string | StyleSpecification {
  const baseUrl = process.env.NEXT_PUBLIC_BASEMAP_URL?.trim();
  const tileset = process.env.NEXT_PUBLIC_BASEMAP_TILESET?.trim();

  if (baseUrl && tileset) {
    // Use Osiris internal basemap proxy
    return "/api/basemap/style";
  }

  // Fallback to OpenFreeMap
  return OPENFREEMAP_STYLES[preferred];
}

/**
 * Example usage in map initialization:
 *
 * const map = new maplibregl.Map({
 *   container: "map",
 *   style: getBasemapStyle("dark"),   // or "liberty", "positron", "bright"
 *   center: [71.43, 51.13],            // Astana
 *   zoom: 11,
 * });
 */
