"use client";

import { useEffect, useRef, useState } from "react";
import { BHOPAL_CENTER, CATEGORY_COLORS, formatINRCompact } from "@/lib/format";

export interface MapProperty {
  id: string;
  title: string;
  category: string;
  status?: string;
  askingPrice: number | null;
  totalLandArea: number | null;
  landAreaUnit?: string | null;
  city: string | null;
  locality?: string | null;
  lat: number | null;
  lng: number | null;
}

interface MapComponentProps {
  properties: MapProperty[];
  isAddingMode?: boolean;
  selectedLocation?: { lat: number; lng: number } | null;
  heightClass?: string;
  onMapClick?: (lat: number, lng: number) => void;
  onMarkerClick?: (property: MapProperty) => void;
}

interface LeafletInstance {
  map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts?: Record<string, unknown>) => { addTo: (m: LeafletMap) => unknown };
  circleMarker: (
    latlng: [number, number],
    opts?: Record<string, unknown>
  ) => LeafletMarker;
  layerGroup: () => LeafletLayerGroup;
  latLngBounds: (pts: [number, number][]) => unknown;
}

interface LeafletMap {
  setView: (latlng: [number, number], zoom: number) => LeafletMap;
  fitBounds: (bounds: unknown, opts?: Record<string, unknown>) => void;
  on: (event: string, cb: (e: { latlng: { lat: number; lng: number } }) => void) => void;
  off: (event: string) => void;
  remove: () => void;
  getContainer: () => HTMLElement;
}

interface LeafletMarker {
  bindPopup: (html: string, opts?: Record<string, unknown>) => LeafletMarker;
  on: (event: string, cb: () => void) => LeafletMarker;
  addTo: (target: LeafletLayerGroup | LeafletMap) => LeafletMarker;
}

interface LeafletLayerGroup {
  addTo: (map: LeafletMap) => LeafletLayerGroup;
  clearLayers: () => void;
}

declare global {
  interface Window {
    L?: LeafletInstance;
  }
}

let leafletLoaderPromise: Promise<LeafletInstance> | null = null;

function loadLeafletFromCDN(): Promise<LeafletInstance> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoaderPromise) return leafletLoaderPromise;

  leafletLoaderPromise = new Promise<LeafletInstance>((resolve, reject) => {
    const cssId = "leaflet-cdn-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      link.crossOrigin = "";
      document.head.appendChild(link);
    }

    const existing = document.getElementById("leaflet-cdn-js") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () =>
        window.L ? resolve(window.L) : reject(new Error("Leaflet failed to initialize"))
      );
      existing.addEventListener("error", () => reject(new Error("Failed to load Leaflet")));
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-cdn-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.crossOrigin = "";
    script.async = true;
    script.onload = () => {
      if (window.L) resolve(window.L);
      else reject(new Error("Leaflet object missing"));
    };
    script.onerror = () => {
      leafletLoaderPromise = null;
      reject(new Error("Map tiles library unreachable"));
    };
    document.head.appendChild(script);
  });

  return leafletLoaderPromise;
}

export default function MapComponent({
  properties,
  isAddingMode = false,
  selectedLocation = null,
  heightClass = "h-[560px]",
  onMapClick,
  onMarkerClick,
}: MapComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerGroupRef = useRef<LeafletLayerGroup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const onMapClickRef = useRef(onMapClick);
  const onMarkerClickRef = useRef(onMarkerClick);
  useEffect(() => {
    onMapClickRef.current = onMapClick;
    onMarkerClickRef.current = onMarkerClick;
  }, [onMapClick, onMarkerClick]);

  // Initialize Leaflet map once
  useEffect(() => {
    let cancelled = false;

    loadLeafletFromCDN()
      .then((L) => {
        if (cancelled || !containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
          center: BHOPAL_CENTER,
          zoom: 11,
          zoomControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map);

        const group = L.layerGroup().addTo(map);
        mapRef.current = map;
        layerGroupRef.current = group;

        map.on("click", (e: { latlng: { lat: number; lng: number } }) => {
          onMapClickRef.current?.(
            Number(e.latlng.lat.toFixed(6)),
            Number(e.latlng.lng.toFixed(6))
          );
        });

        setMapReady(true);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Cursor style when adding
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.getContainer().style.cursor = isAddingMode ? "crosshair" : "";
    }
  }, [isAddingMode, mapReady]);

  // Update markers
  useEffect(() => {
    if (!mapReady || !mapRef.current || !layerGroupRef.current || !window.L) return;
    const L = window.L;
    const group = layerGroupRef.current;
    group.clearLayers();

    const boundsPoints: [number, number][] = [];

    for (const property of properties) {
      if (property.lat === null || property.lng === null) continue;
      const color = CATEGORY_COLORS[property.category] || "#0f4c81";
      boundsPoints.push([property.lat, property.lng]);

      const marker = L.circleMarker([property.lat, property.lng], {
        radius: 10,
        fillColor: color,
        color: "#ffffff",
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92,
      });

      const popupHtml = `
        <div style="min-width:200px;font-family:system-ui,sans-serif;">
          <div style="font-size:11px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:.04em;">${property.category}</div>
          <div style="font-size:14px;font-weight:700;color:#0f172a;margin:2px 0;">${property.title}</div>
          <div style="font-size:12px;color:#475569;margin-bottom:6px;">${property.locality || property.city || "Bhopal"}</div>
          <div style="font-size:14px;font-weight:700;color:#0f4c81;">${formatINRCompact(property.askingPrice)}</div>
          ${property.totalLandArea ? `<div style="font-size:11px;color:#64748b;">Area: ${property.totalLandArea} ${property.landAreaUnit || "acres"}</div>` : ""}
          <a href="/properties/${property.id}" style="display:inline-block;margin-top:8px;padding:4px 10px;background:#0f4c81;color:#fff;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;">View Property →</a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on("click", () => {
        onMarkerClickRef.current?.(property);
      });
      marker.addTo(group);
    }

    if (selectedLocation) {
      L.circleMarker([selectedLocation.lat, selectedLocation.lng], {
        radius: 11,
        fillColor: "#c9973e",
        color: "#0b192c",
        weight: 3,
        opacity: 1,
        fillOpacity: 1,
      })
        .bindPopup(
          `<div style="font-size:12px;"><strong>Selected Pin</strong><br/>${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}</div>`
        )
        .addTo(group);
      boundsPoints.push([selectedLocation.lat, selectedLocation.lng]);
    }

    if (boundsPoints.length > 1) {
      mapRef.current.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 13 });
    } else if (boundsPoints.length === 1) {
      mapRef.current.setView(boundsPoints[0], 13);
    }
  }, [properties, selectedLocation, mapReady]);

  // Fallback interactive coordinate grid if CDN unreachable (offline mode)
  if (loadError) {
    const mappable = properties.filter((p) => p.lat !== null && p.lng !== null);
    const minLat = 23.06;
    const maxLat = 23.34;
    const minLng = 77.28;
    const maxLng = 77.56;

    return (
      <div
        className={`relative w-full ${heightClass} rounded-xl border border-slate-200 bg-gradient-to-br from-slate-100 via-sky-50 to-slate-100 overflow-hidden select-none`}
        onClick={(e) => {
          if (!onMapClick) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const xPct = (e.clientX - rect.left) / rect.width;
          const yPct = (e.clientY - rect.top) / rect.height;
          const lng = minLng + xPct * (maxLng - minLng);
          const lat = maxLat - yPct * (maxLat - minLat);
          onMapClick(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
        }}
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-3 left-3 bg-white/90 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 shadow-xs">
          Bhopal Regional Grid (offline mode — OpenStreetMap tiles unavailable)
        </div>
        {mappable.map((p) => {
          const left = Math.max(5, Math.min(95, (((p.lng as number) - minLng) / (maxLng - minLng)) * 100));
          const top = Math.max(8, Math.min(92, ((maxLat - (p.lat as number)) / (maxLat - minLat)) * 100));
          const color = CATEGORY_COLORS[p.category] || "#0f4c81";
          return (
            <button
              key={p.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMarkerClick?.(p);
              }}
              style={{ left: `${left}%`, top: `${top}%`, backgroundColor: color }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md hover:scale-125 transition-transform"
              title={`${p.title} (${formatINRCompact(p.askingPrice)})`}
            />
          );
        })}
        {selectedLocation && (
          <div
            style={{
              left: `${Math.max(5, Math.min(95, ((selectedLocation.lng - minLng) / (maxLng - minLng)) * 100))}%`,
              top: `${Math.max(8, Math.min(92, ((maxLat - selectedLocation.lat) / (maxLat - minLat)) * 100))}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#c9973e] border-2 border-[#0b192c] shadow-lg"
          />
        )}
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}>
      <div ref={containerRef} className="w-full h-full" />
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/90 z-10">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <div className="w-5 h-5 rounded-full border-2 border-[#0f4c81] border-t-transparent animate-spin" />
            <span>Loading Bhopal OpenStreetMap...</span>
          </div>
        </div>
      )}
    </div>
  );
}
