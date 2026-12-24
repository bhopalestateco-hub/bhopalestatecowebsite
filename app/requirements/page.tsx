"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORY_BADGE_CLASSES, PROPERTY_CATEGORIES, formatINRCompact } from "@/lib/format";

interface RequirementRow {
  id: string;
  category: string;
  minBudget: number | null;
  maxBudget: number | null;
  minArea: number | null;
  maxArea: number | null;
  locations: string | null;
  status: string;
  buyer: {
    id: string;
    name: string;
    company: string | null;
    priority: string;
    phone: string | null;
  };
}

interface BuyerOption {
  id: string;
  name: string;
  company: string | null;
}

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<RequirementRow[]>([]);
  const [buyers, setBuyers] = useState<BuyerOption[]>([]);
  const [filterCategory, setFilterCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    buyerId: "",
    category: "Industrial",
    minBudget: "",
    maxBudget: "",
    minArea: "",
    maxArea: "",
    locations: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [rRes, bRes] = await Promise.all([
        fetch(`/api/requirements${filterCategory ? `?category=${encodeURIComponent(filterCategory)}` : ""}`),
        fetch("/api/buyers"),
      ]);
      const [rData, bData] = await Promise.all([rRes.json(), bRes.json()]);
      setRequirements(Array.isArray(rData.requirements) ? rData.requirements : []);
      setBuyers(Array.isArray(bData.buyers) ? bData.buyers : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCategory]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({
        buyerId: "",
        category: "Industrial",
        minBudget: "",
        maxBudget: "",
        minArea: "",
        maxArea: "",
        locations: "",
      });
      loadData();
    }
  };

  const toggleStatus = async (req: RequirementRow) => {
    const next = req.status === "Active" ? "Fulfilled" : "Active";
    await fetch(`/api/requirements/${req.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    loadData();
  };

  const removeReq = async (id: string) => {
    await fetch(`/api/requirements/${id}`, { method: "DELETE" });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buyer Requirements</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Centralized demand board across all active buyers and investors
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg"
        >
          + Add Requirement
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCategory("")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
            filterCategory === ""
              ? "bg-[#0b192c] text-white border-[#0b192c]"
              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
          }`}
        >
          All Categories
        </button>
        {PROPERTY_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterCategory(filterCategory === c ? "" : c)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              filterCategory === c
                ? "bg-[#0b192c] text-white border-[#0b192c]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading requirements...</div>
        ) : requirements.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No requirements found for this filter.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Budget Range</th>
                <th className="px-5 py-3">Area Range</th>
                <th className="px-5 py-3">Preferred Locations</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requirements.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/buyers/${r.buyer.id}`}
                      className="font-semibold text-slate-900 hover:text-[#0f4c81] block"
                    >
                      {r.buyer.name}
                    </Link>
                    {r.buyer.company && (
                      <span className="text-xs text-slate-500">{r.buyer.company}</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                        CATEGORY_BADGE_CLASSES[r.category] ||
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {r.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700 font-medium">
                    {r.minBudget || r.maxBudget
                      ? `${r.minBudget ? formatINRCompact(r.minBudget) : "Any"} – ${
                          r.maxBudget ? formatINRCompact(r.maxBudget) : "No max"
                        }`
                      : "Flexible"}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {r.minArea || r.maxArea
                      ? `${r.minArea ?? "Any"} – ${r.maxArea ?? "No max"} ac`
                      : "Flexible"}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{r.locations || "Any"}</td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleStatus(r)}
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        r.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {r.status}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-3">
                    <Link
                      href={`/buyers/${r.buyer.id}`}
                      className="text-xs font-semibold text-[#0f4c81] hover:underline"
                    >
                      Matches
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeReq(r.id)}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Add Requirement</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                  Buyer *
                </label>
                <select
                  value={form.buyerId}
                  onChange={(e) => setForm({ ...form, buyerId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                >
                  <option value="">Select buyer...</option>
                  {buyers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} {b.company ? `(${b.company})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {PROPERTY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Min Budget (₹)"
                  value={form.minBudget}
                  onChange={(e) => setForm({ ...form, minBudget: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder="Max Budget (₹)"
                  value={form.maxBudget}
                  onChange={(e) => setForm({ ...form, maxBudget: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Min Area (acres)"
                  value={form.minArea}
                  onChange={(e) => setForm({ ...form, minArea: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Max Area (acres)"
                  value={form.maxArea}
                  onChange={(e) => setForm({ ...form, maxArea: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Locations (comma-separated, e.g., Mandideep, Misrod)"
                value={form.locations}
                onChange={(e) => setForm({ ...form, locations: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0f4c81] hover:bg-[#0a365c] text-white font-semibold rounded-lg text-sm"
                >
                  Save Requirement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
