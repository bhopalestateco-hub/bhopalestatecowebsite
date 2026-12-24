"use client";

import { useEffect, useRef, useState } from "react";
import { BHOPAL_CENTER, CATEGORY_COLORS, formatINRCompact } from "@/lib/format";

export type MapBaseLayer = "street" | "light" | "satellite";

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
  selectedPropertyId?: string | null;
  baseLayer?: MapBaseLayer;
  heightClass?: string;
  enablePopup?: boolean;
  resetSignal?: number;
  onMapClick?: (lat: number, lng: number) => void;
  onMarkerClick?: (property: MapProperty) => void;
}

interface LeafletTileLayer {
  addTo: (m: LeafletMap) => LeafletTileLayer;
  remove: () => void;
}

interface LeafletInstance {
  map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts?: Record<string, unknown>) => LeafletTileLayer;
  circleMarker: (
    latlng: [number, number],
    opts?: Record<string, unknown>
  ) => LeafletMarker;
  layerGroup: () => LeafletLayerGroup;
  latLngBounds: (pts: [number, number][]) => unknown;
}

interface LeafletMap {
  setView: (latlng: [number, number], zoom: number, opts?: Record<string, unknown>) => LeafletMap;
  flyTo: (latlng: [number, number], zoom: number, opts?: Record<string, unknown>) => LeafletMap;
  panTo: (latlng: [number, number], opts?: Record<string, unknown>) => LeafletMap;
  fitBounds: (bounds: unknown, opts?: Record<string, unknown>) => void;
  getZoom: () => number;
  invalidateSize: (animate?: boolean) => void;
  on: (event: string, cb: (e: { latlng: { lat: number; lng: number } }) => void) => void;
  off: (event: string) => void;
  remove: () => void;
  getContainer: () => HTMLElement;
}

interface LeafletMarker {
  bindPopup: (html: string, opts?: Record<string, unknown>) => LeafletMarker;
  openPopup: () => LeafletMarker;
  bringToFront: () => LeafletMarker;
  on: (event: string, cb: (e?: { originalEvent?: Event }) => void) => LeafletMarker;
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

const TILE_LAYERS: Record<MapBaseLayer, { url: string; attribution: string; maxZoom: number; subdomains?: string }> = {
  street: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  },
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 19,
    subdomains: "abcd",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
};

const LEAFLET_CDNS = [
  {
    css: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
    js: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  },
  {
    css: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css",
    js: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js",
  },
];

let leafletLoaderPromise: Promise<LeafletInstance> | null = null;

function loadStylesheet(href: string): Promise<void> {
  return new Promise((resolve) => {
    const id = "leaflet-cdn-css";
    const existing = document.getElementById(id) as HTMLLinkElement | null;
    if (existing && existing.sheet) {
      resolve();
      return;
    }
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => resolve(), { once: true });
      return;
    }
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    link.crossOrigin = "";
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.L) {
      resolve();
      return;
    }
    const id = "leaflet-cdn-js";
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Script failed")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.crossOrigin = "";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Script failed"));
    };
    document.head.appendChild(script);
  });
}

function loadLeaflet(): Promise<LeafletInstance> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoaderPromise) return leafletLoaderPromise;

  leafletLoaderPromise = (async () => {
    for (const cdn of LEAFLET_CDNS) {
      try {
        await Promise.all([loadStylesheet(cdn.css), loadScript(cdn.js)]);
        if (window.L) return window.L;
      } catch {
        // Try next CDN
      }
    }
    leafletLoaderPromise = null;
    throw new Error("Leaflet library unreachable");
  })();

  return leafletLoaderPromise;
}

function escapeHtml(value: string | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function MapComponent({
  properties,
  isAddingMode = false,
  selectedLocation = null,
  selectedPropertyId = null,
  baseLayer = "street",
  heightClass = "h-[560px]",
  enablePopup = true,
  resetSignal = 0,
  onMapClick,
  onMarkerClick,
}: MapComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const tileLayerRef = useRef<LeafletTileLayer | null>(null);
  const layerGroupRef = useRef<LeafletLayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, LeafletMarker>>(new Map());
  const hasFittedInitialBoundsRef = useRef(false);
  const lastPropsKeyRef = useRef("");

  const [mapReady, setMapReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const onMapClickRef = useRef(onMapClick);
  const onMarkerClickRef = useRef(onMarkerClick);
  const isAddingModeRef = useRef(isAddingMode);
  useEffect(() => {
    onMapClickRef.current = onMapClick;
    onMarkerClickRef.current = onMarkerClick;
    isAddingModeRef.current = isAddingMode;
  }, [onMapClick, onMarkerClick, isAddingMode]);

  // Initialize Leaflet map once (after BOTH CSS and JS finish loading)
  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    loadLeaflet()
      .then((L) => {
        if (cancelled || !containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
          center: BHOPAL_CENTER,
          zoom: 11,
          zoomControl: true,
        });

        const tileConfig = TILE_LAYERS[baseLayer] || TILE_LAYERS.street;
        tileLayerRef.current = L.tileLayer(tileConfig.url, {
          attribution: tileConfig.attribution,
          maxZoom: tileConfig.maxZoom,
          ...(tileConfig.subdomains ? { subdomains: tileConfig.subdomains } : {}),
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

        // Ensure Leaflet calculates exact container dimensions after layout/paint
        requestAnimationFrame(() => map.invalidateSize(false));
        setTimeout(() => map.invalidateSize(false), 250);

        if (typeof ResizeObserver !== "undefined" && containerRef.current) {
          resizeObserver = new ResizeObserver(() => {
            map.invalidateSize(false);
          });
          resizeObserver.observe(containerRef.current);
        }

        setMapReady(true);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        tileLayerRef.current = null;
        layerGroupRef.current = null;
        markersByIdRef.current.clear();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch tile layer dynamically when baseLayer changes
  useEffect(() => {
    if (!mapReady || !mapRef.current || !window.L) return;
    const L = window.L;
    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }
    const cfg = TILE_LAYERS[baseLayer] || TILE_LAYERS.street;
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
      ...(cfg.subdomains ? { subdomains: cfg.subdomains } : {}),
    }).addTo(mapRef.current);
  }, [baseLayer, mapReady]);

  // Render markers and smartly fit bounds
  useEffect(() => {
    if (!mapReady || !mapRef.current || !layerGroupRef.current || !window.L) return;
    const L = window.L;
    const group = layerGroupRef.current;
    group.clearLayers();
    markersByIdRef.current.clear();

    const boundsPoints: [number, number][] = [];

    for (const property of properties) {
      if (property.lat === null || property.lng === null) continue;
      const color = CATEGORY_COLORS[property.category] || "#0f4c81";
      const isSelected = property.id === selectedPropertyId;
      boundsPoints.push([property.lat, property.lng]);

      const marker = L.circleMarker([property.lat, property.lng], {
        radius: isSelected ? 13 : 10,
        fillColor: color,
        color: isSelected ? "#0b192c" : "#ffffff",
        weight: isSelected ? 3.5 : 2.5,
        opacity: 1,
        fillOpacity: isSelected ? 1 : 0.92,
      });

      if (enablePopup && !isAddingMode) {
        const popupHtml = `
          <div style="min-width:210px;font-family:system-ui,sans-serif;">
            <div style="font-size:10px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:.05em;">${escapeHtml(property.category)}</div>
            <div style="font-size:14px;font-weight:700;color:#0f172a;margin:3px 0 2px;line-height:1.3;">${escapeHtml(property.title)}</div>
            <div style="font-size:12px;color:#475569;margin-bottom:6px;">${escapeHtml(property.locality || property.city || "Bhopal")}</div>
            <div style="font-size:15px;font-weight:700;color:#0f4c81;">${escapeHtml(formatINRCompact(property.askingPrice))}</div>
            ${property.totalLandArea ? `<div style="font-size:11px;color:#64748b;margin-top:1px;">Area: ${escapeHtml(String(property.totalLandArea))} ${escapeHtml(property.landAreaUnit || "acres")}</div>` : ""}
            <a href="/properties/${escapeHtml(property.id)}" style="display:inline-block;margin-top:8px;padding:5px 12px;background:#0f4c81;color:#fff;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;">View Property →</a>
          </div>
        `;
        marker.bindPopup(popupHtml, { autoPanPadding: [40, 40] });
      }

      marker.on("click", (e) => {
        if (isAddingModeRef.current) {
          // Let click bubble up to map click handler in pin mode
          return;
        }
        if (e?.originalEvent) {
          e.originalEvent.stopPropagation();
        }
        onMarkerClickRef.current?.(property);
      });

      marker.addTo(group);
      markersByIdRef.current.set(property.id, marker);
      if (isSelected) {
        marker.bringToFront();
      }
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
          `<div style="font-size:12px;font-family:system-ui,sans-serif;"><strong>Selected Location</strong><br/>${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}</div>`
        )
        .addTo(group);
    }

    const propsKey = properties
      .filter((p) => p.lat !== null && p.lng !== null)
      .map((p) => p.id)
      .join(",");

    if (propsKey !== lastPropsKeyRef.current) {
      lastPropsKeyRef.current = propsKey;
      if (boundsPoints.length > 1) {
        mapRef.current.fitBounds(L.latLngBounds(boundsPoints), { padding: [45, 45], maxZoom: 13 });
        hasFittedInitialBoundsRef.current = true;
      } else if (boundsPoints.length === 1) {
        mapRef.current.setView(boundsPoints[0], 13);
        hasFittedInitialBoundsRef.current = true;
      } else if (selectedLocation && !hasFittedInitialBoundsRef.current) {
        mapRef.current.setView([selectedLocation.lat, selectedLocation.lng], 13);
        hasFittedInitialBoundsRef.current = true;
      }
    } else if (selectedLocation) {
      // Smoothly pan to updated pin without forcing zoom jumps
      if (!hasFittedInitialBoundsRef.current) {
        mapRef.current.setView([selectedLocation.lat, selectedLocation.lng], 13);
        hasFittedInitialBoundsRef.current = true;
      } else {
        mapRef.current.panTo([selectedLocation.lat, selectedLocation.lng], { animate: true });
      }
    }
  }, [properties, selectedLocation, selectedPropertyId, enablePopup, isAddingMode, mapReady]);

  // Fly to selected property when selected from the side list panel
  useEffect(() => {
    if (!mapReady || !mapRef.current || !selectedPropertyId) return;
    const prop = properties.find((p) => p.id === selectedPropertyId);
    if (!prop || prop.lat === null || prop.lng === null) return;

    const currentZoom = mapRef.current.getZoom();
    mapRef.current.flyTo([prop.lat, prop.lng], Math.max(currentZoom, 13), { duration: 0.6 });

    if (enablePopup && !isAddingMode) {
      const marker = markersByIdRef.current.get(prop.id);
      if (marker) {
        setTimeout(() => marker.openPopup(), 250);
      }
    }
  }, [selectedPropertyId, properties, mapReady, enablePopup, isAddingMode]);

  // Handle explicit reset view button
  useEffect(() => {
    if (!mapReady || !mapRef.current || !window.L || resetSignal === 0) return;
    const pts: [number, number][] = properties
      .filter((p) => p.lat !== null && p.lng !== null)
      .map((p) => [p.lat as number, p.lng as number]);
    if (pts.length > 1) {
      mapRef.current.fitBounds(window.L.latLngBounds(pts), { padding: [45, 45], maxZoom: 13 });
    } else if (pts.length === 1) {
      mapRef.current.setView(pts[0], 13);
    } else {
      mapRef.current.setView(BHOPAL_CENTER, 11);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  // Fallback interactive coordinate grid if CDN unreachable (offline mode)
  if (loadError) {
    const mappable = properties.filter((p) => p.lat !== null && p.lng !== null);
    const minLat = 23.06;
    const maxLat = 23.34;
    const minLng = 77.28;
    const maxLng = 77.56;

    return (
      <div
        className={`relative w-full ${heightClass} rounded-xl border border-slate-200 bg-gradient-to-br from-slate-100 via-sky-50 to-slate-100 overflow-hidden select-none ${
          isAddingMode ? "cursor-crosshair" : ""
        }`}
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
          Bhopal Regional Grid (offline mode — map library unavailable)
        </div>
        {mappable.map((p) => {
          const left = Math.max(5, Math.min(95, (((p.lng as number) - minLng) / (maxLng - minLng)) * 100));
          const top = Math.max(8, Math.min(92, ((maxLat - (p.lat as number)) / (maxLat - minLat)) * 100));
          const color = CATEGORY_COLORS[p.category] || "#0f4c81";
          const isSelected = p.id === selectedPropertyId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={(e) => {
                if (isAddingMode) return;
                e.stopPropagation();
                onMarkerClick?.(p);
              }}
              style={{ left: `${left}%`, top: `${top}%`, backgroundColor: color }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-md hover:scale-125 transition-transform ${
                isSelected ? "w-6 h-6 border-[#0b192c] z-20" : "w-5 h-5 border-white"
              }`}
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
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 bg-slate-100 ${
        isAddingMode ? "map-adding-mode" : ""
      }`}
    >
      <div ref={containerRef} className="w-full h-full" />
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/90 z-10">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <div className="w-5 h-5 rounded-full border-2 border-[#0f4c81] border-t-transparent animate-spin" />
            <span>Loading Bhopal Interactive Map...</span>
          </div>
        </div>
      )}
    </div>
  );
}
