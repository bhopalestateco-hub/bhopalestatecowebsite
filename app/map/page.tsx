"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MapComponent, {
  type MapBaseLayer,
  type MapProperty,
} from "@/components/MapComponent";
import {
  CATEGORY_BADGE_CLASSES,
  CATEGORY_COLORS,
  PROPERTY_CATEGORIES,
  formatINRCompact,
} from "@/lib/format";

export default function MapPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<MapProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [baseLayer, setBaseLayer] = useState<MapBaseLayer>("street");
  const [isAdding, setIsAdding] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const fetchProperties = async () => {
    try {
      const res = await fetch("/api/properties?take=200");
      const data = await res.json();
      setProperties(Array.isArray(data.properties) ? data.properties : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    const channel = new BroadcastChannel("property-updates");
    channel.onmessage = (event) => {
      if (event.data?.type === "property-updated") {
        fetchProperties();
      }
    };
    return () => channel.close();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false;
      if (q) {
        const hay = `${p.title} ${p.locality || ""} ${p.city || ""} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, activeCategory, search]);

  const mappable = useMemo(
    () => filtered.filter((p) => p.lat !== null && p.lng !== null),
    [filtered]
  );

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) || null,
    [properties, selectedPropertyId]
  );

  const handleResetView = () => {
    setSelectedPropertyId(null);
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Interactive Map Explorer</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {mappable.length} geolocated propert{mappable.length === 1 ? "y" : "ies"} across Bhopal
            • Click any marker or listing to inspect
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetView}
            className="whitespace-nowrap px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
          >
            Reset View
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding((v) => !v);
              setSelectedPropertyId(null);
            }}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              isAdding
                ? "bg-rose-600 hover:bg-rose-700 text-white"
                : "bg-[#0f4c81] hover:bg-[#0a365c] text-white"
            }`}
          >
            {isAdding ? "Cancel Pin Mode" : "+ Pin New Property"}
          </button>
          <Link
            href="/properties"
            className="whitespace-nowrap px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
          >
            List View
          </Link>
        </div>
      </div>

      {isAdding && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
          Pin mode active — click anywhere on the map to register a new property at those exact coordinates.
        </div>
      )}

      {/* Search, Basemap Switcher & Category Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedPropertyId(null);
            }}
            placeholder="Search locality, title, or corridor (e.g., Mandideep, MP Nagar)..."
            className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          />
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 shrink-0">
            {(
              [
                { id: "street", label: "Street" },
                { id: "light", label: "Light" },
                { id: "satellite", label: "Satellite" },
              ] as const
            ).map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setBaseLayer(layer.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  baseLayer === layer.id
                    ? "bg-white text-[#0b192c] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("");
              setSelectedPropertyId(null);
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              activeCategory === ""
                ? "bg-[#0b192c] text-white border-[#0b192c]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            All ({properties.length})
          </button>
          {PROPERTY_CATEGORIES.map((cat) => {
            const count = properties.filter((p) => p.category === cat).length;
            if (count === 0) return null;
            const color = CATEGORY_COLORS[cat] || "#0f4c81";
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(active ? "" : cat);
                  setSelectedPropertyId(null);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                  active
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split View: Map + Synced Listings Panel (no overlapping floating card!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 xl:col-span-9">
          <MapComponent
            properties={filtered}
            isAddingMode={isAdding}
            selectedPropertyId={selectedPropertyId}
            baseLayer={baseLayer}
            heightClass="h-[540px] lg:h-[600px]"
            enablePopup={true}
            resetSignal={resetSignal}
            onMarkerClick={(p) => setSelectedPropertyId(p.id)}
            onMapClick={(lat, lng) => {
              if (isAdding) {
                router.push(`/add?lat=${lat}&lng=${lng}`);
              } else {
                setSelectedPropertyId(null);
              }
            }}
          />
        </div>

        {/* Side List Panel */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col max-h-[600px] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {selectedProperty ? "Selected Listing" : `Listings (${filtered.length})`}
            </h2>
            {selectedProperty && (
              <button
                type="button"
                onClick={handleResetView}
                className="text-xs font-semibold text-[#0f4c81] hover:underline"
              >
                Show all
              </button>
            )}
          </div>

          {selectedProperty ? (
            <div className="p-4 space-y-3">
              <span
                className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                  CATEGORY_BADGE_CLASSES[selectedProperty.category] ||
                  "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {selectedProperty.category}
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {selectedProperty.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedProperty.locality || selectedProperty.city || "Bhopal"}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-baseline justify-between">
                <div>
                  <div className="text-[10px] uppercase font-semibold text-slate-500">
                    Asking Price
                  </div>
                  <div className="text-lg font-bold text-[#0f4c81]">
                    {formatINRCompact(selectedProperty.askingPrice)}
                  </div>
                </div>
                {selectedProperty.totalLandArea && (
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-semibold text-slate-500">Area</div>
                    <div className="text-xs font-semibold text-slate-800">
                      {selectedProperty.totalLandArea} {selectedProperty.landAreaUnit || "acres"}
                    </div>
                  </div>
                )}
              </div>
              {selectedProperty.lat !== null && selectedProperty.lng !== null && (
                <div className="text-[11px] font-mono text-slate-500">
                  Coords: {selectedProperty.lat.toFixed(4)}, {selectedProperty.lng.toFixed(4)}
                </div>
              )}
              <Link
                href={`/properties/${selectedProperty.id}`}
                className="block w-full py-2.5 text-center rounded-lg bg-[#0f4c81] hover:bg-[#0a365c] text-white text-xs font-semibold transition-colors"
              >
                Open Full Details →
              </Link>
              <button
                type="button"
                onClick={() => setSelectedPropertyId(null)}
                className="block w-full py-2 text-center rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium"
              >
                Back to All Listings
              </button>
            </div>
          ) : loading ? (
            <div className="p-8 text-center text-xs text-slate-500">Loading listings...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No properties match your filters.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {filtered.map((p) => {
                const color = CATEGORY_COLORS[p.category] || "#0f4c81";
                const hasCoords = p.lat !== null && p.lng !== null;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPropertyId(p.id)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors space-y-1"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-[10px] font-bold uppercase text-slate-500 truncate">
                        {p.category}
                      </span>
                      {!hasCoords && (
                        <span className="ml-auto text-[9px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                          No pin
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 leading-snug">
                      {p.title}
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 truncate pr-2">
                        {p.locality || p.city || "Bhopal"}
                      </span>
                      <span className="font-bold text-[#0f4c81] shrink-0">
                        {formatINRCompact(p.askingPrice)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
