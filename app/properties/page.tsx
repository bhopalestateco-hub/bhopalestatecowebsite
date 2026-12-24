"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CATEGORY_BADGE_CLASSES,
  PROPERTY_CATEGORIES,
  PROPERTY_STATUSES,
  STATUS_COLORS,
  formatINRCompact,
} from "@/lib/format";

interface Property {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  status: string;
  askingPrice: number | null;
  totalLandArea: number | null;
  landAreaUnit: string | null;
  locality: string | null;
  city: string | null;
  isVerified: boolean;
  broker: { name: string } | null;
  _count?: { deals: number };
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    status: "All",
    minBudget: "",
    maxBudget: "",
    minArea: "",
    maxArea: "",
  });

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== "All") params.append(k, v);
    });
    try {
      const res = await fetch(`/api/properties?${params.toString()}`);
      const data = await res.json();
      setProperties(Array.isArray(data.properties) ? data.properties : []);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchProperties, 150);
    return () => clearTimeout(timer);
  }, [fetchProperties]);

  const clearFilters = () =>
    setFilters({
      search: "",
      category: "",
      status: "All",
      minBudget: "",
      maxBudget: "",
      minArea: "",
      maxArea: "",
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Inventory</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {properties.length} listing{properties.length === 1 ? "" : "s"} matching your criteria
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/map"
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
          >
            Map View
          </Link>
          <Link
            href="/add"
            className="px-4 py-2 rounded-lg bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold"
          >
            + Add Property
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Title, locality, owner..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">All Categories</option>
              {PROPERTY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="All">All Statuses</option>
              {PROPERTY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Max Budget (₹)
            </label>
            <input
              type="number"
              placeholder="Any"
              value={filters.maxBudget}
              onChange={(e) => setFilters({ ...filters, maxBudget: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              className="w-full py-2 px-4 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading properties...</div>
      ) : properties.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <p className="text-slate-600">No properties match your current filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-[#0f4c81] hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {properties.map((p) => (
            <Link
              key={p.id}
              href={`/properties/${p.id}`}
              className="card-elevated p-5 flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      CATEGORY_BADGE_CLASSES[p.category] ||
                      "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {p.category}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      STATUS_COLORS[p.status] || "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0f4c81] transition-colors leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {p.locality || p.city || "Bhopal"}
                    {p.isVerified ? " • ✓ Verified" : ""}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-slate-500">Asking Price</div>
                  <div className="text-lg font-bold text-[#0f4c81]">
                    {formatINRCompact(p.askingPrice)}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-600">
                  {p.totalLandArea ? (
                    <div className="font-semibold">
                      {p.totalLandArea} {p.landAreaUnit || "acres"}
                    </div>
                  ) : null}
                  {p.broker?.name && <div className="text-[11px] text-slate-400">{p.broker.name}</div>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
