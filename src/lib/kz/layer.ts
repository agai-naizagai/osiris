import * as maplibregl from "maplibre-gl";

export function addKzCrimeLayer(map: maplibregl.Map) {
  if (map.getSource("kz-crime")) return;

  const update = () => {
    const b = map.getBounds();
    const url = `/api/kz/crime?west=${b.getWest()}&south=${b.getSouth()}&east=${b.getEast()}&north=${b.getNorth()}`;
    const src = map.getSource("kz-crime") as maplibregl.GeoJSONSource;
    if (src) src.setData(url);
  };

  map.addSource("kz-crime", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });

  map.addLayer({
    id: "kz-crime-points",
    type: "circle",
    source: "kz-crime",
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 3, 12, 5, 16, 8],
      "circle-color": [
        "match",
        ["get", "hard_code"],
        "1", "#fbbf24",
        "2", "#f97316",
        "3", "#ef4444",
        "#94a3b8",
      ],
      "circle-opacity": 0.85,
      "circle-stroke-width": 1,
      "circle-stroke-color": "#ffffff",
    },
  });

  update();
  map.on("moveend", update);

  map.on("click", "kz-crime-points", (e) => {
    const f = e.features?.[0];
    if (!f) return;
    const p = f.properties ?? {};
    const html = `
      <div style="font-size:13px;line-height:1.4">
        <strong>${p.stat ?? "Crime"}</strong><br>
        ${p.street ?? ""} ${p.home_number ?? ""}<br>
        <span style="opacity:0.8">${p.organ ?? ""}</span><br>
        <span style="opacity:0.7">${p.year}-${p.month} · ${p.reg_code ?? ""}</span>
      </div>
    `;
    new maplibregl.Popup({ offset: 8 })
      .setLngLat(e.lngLat)
      .setHTML(html)
      .addTo(map);
  });

  map.on("mouseenter", "kz-crime-points", () => {
    map.getCanvas().style.cursor = "pointer";
  });
  map.on("mouseleave", "kz-crime-points", () => {
    map.getCanvas().style.cursor = "";
  });
}

export function removeKzCrimeLayer(map: maplibregl.Map) {
  if (map.getLayer("kz-crime-points")) map.removeLayer("kz-crime-points");
  if (map.getSource("kz-crime")) map.removeSource("kz-crime");
}
