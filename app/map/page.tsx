"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MapComponent, { type MapProperty } from "@/components/MapComponent";
import { CATEGORY_COLORS, PROPERTY_CATEGORIES, formatINRCompact } from "@/lib/format";

export default function MapPage() {
  const router = useRouter();
  const [properties, setProperties] = useState<MapProperty[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [selectedProperty, setSelectedProperty] = useState<MapProperty | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const fetchProperties = async () => {
    const res = await fetch("/api/properties?take=200");
    const data = await res.json();
    setProperties(Array.isArray(data.properties) ? data.properties : []);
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
    return properties.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false;
      return true;
    });
  }, [properties, activeCategory]);

  const mappableCount = filtered.filter((p) => p.lat !== null && p.lng !== null).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Interactive Map Explorer</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {mappableCount} geolocated properties across Bhopal • Powered by OpenStreetMap (no API key needed)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAdding((v) => !v)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              isAdding
                ? "bg-rose-600 hover:bg-rose-700 text-white"
                : "bg-[#0f4c81] hover:bg-[#0a365c] text-white"
            }`}
          >
            {isAdding ? "Cancel Pin Mode" : "+ Pin New Property"}
          </button>
          <Link
            href="/properties"
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
          >
            List View
          </Link>
        </div>
      </div>

      {isAdding && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
          Pin mode active — click anywhere on the map to register a property at that exact location.
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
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
              onClick={() => setActiveCategory(active ? "" : cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                active
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              {cat} ({count})
            </button>
          );
        })}
      </div>

      <div className="relative">
        <MapComponent
          properties={filtered}
          isAddingMode={isAdding}
          heightClass="h-[580px]"
          onMarkerClick={(p) => setSelectedProperty(p)}
          onMapClick={(lat, lng) => {
            if (isAdding) {
              router.push(`/add?lat=${lat}&lng=${lng}`);
            }
          }}
        />

        {selectedProperty && (
          <div className="absolute bottom-4 right-4 z-[400] bg-white rounded-xl border border-slate-200 p-4 shadow-xl w-72">
            <button
              type="button"
              onClick={() => setSelectedProperty(null)}
              className="absolute top-2.5 right-3 text-slate-400 hover:text-slate-700 text-lg leading-none"
            >
              ×
            </button>
            <div className="text-[10px] font-bold uppercase text-[#0f4c81]">
              {selectedProperty.category}
            </div>
            <h3 className="text-sm font-bold text-slate-900 pr-5 mt-0.5">
              {selectedProperty.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedProperty.locality || selectedProperty.city || "Bhopal"}
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-base font-bold text-[#0f4c81]">
                {formatINRCompact(selectedProperty.askingPrice)}
              </span>
              {selectedProperty.totalLandArea && (
                <span className="text-xs text-slate-600">
                  {selectedProperty.totalLandArea} {selectedProperty.landAreaUnit || "acres"}
                </span>
              )}
            </div>
            <Link
              href={`/properties/${selectedProperty.id}`}
              className="block mt-3 py-2 text-center rounded-lg bg-[#0f4c81] hover:bg-[#0a365c] text-white text-xs font-semibold"
            >
              Open Full Details →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
