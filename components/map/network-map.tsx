"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export type MapPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  kind: "branch" | "agent" | "jamaah";
  subtitle?: string;
  stats?: string;
};

export function NetworkMap({ points }: { points: MapPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const map = new maplibregl.Map({
      container: ref.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
      center: [104.0, -3.2],
      zoom: 5.4,
    });
    points.forEach((p) => {
      const el = document.createElement("div");
      el.style.width = "14px";
      el.style.height = "14px";
      el.style.borderRadius = "999px";
      el.style.border = "2px solid white";
      el.style.boxShadow = "0 2px 8px rgba(14,59,52,.35)";
      el.style.background = p.kind === "branch" ? "#C9A96E" : p.kind === "agent" ? "#0E3B34" : "#527C91";
      new maplibregl.Marker({ element: el })
        .setLngLat([p.lng, p.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 12 }).setHTML(
            `<div style="font-family:sans-serif;min-width:160px">
              <strong>${p.name}</strong>
              <div style="color:#707875;font-size:12px;margin-top:4px">${p.subtitle ?? p.kind}</div>
              ${p.stats ? `<div style="margin-top:6px;font-size:12px">${p.stats}</div>` : ""}
            </div>`
          )
        )
        .addTo(map);
    });
    return () => map.remove();
  }, [points]);
  return <div ref={ref} className="h-[640px] w-full rounded-2xl overflow-hidden border border-line" />;
}
