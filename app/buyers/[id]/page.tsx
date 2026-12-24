"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import BuyerForm from "../../components/BuyerForm";
import { PRIORITY_COLORS, formatINRCompact } from "@/lib/format";

interface Requirement {
  id: string;
  category: string;
  minBudget: number | null;
  maxBudget: number | null;
  minArea: number | null;
  maxArea: number | null;
  locations: string | null;
  status: string;
}

interface BuyerDetail {
  id: string;
  name: string;
  company: string | null;
  phone: string | null;
  email: string | null;
  industry: string | null;
  type: string | null;
  status: string;
  priority: string;
  requirements: Requirement[];
  deals: {
    id: string;
    stage: string;
    value: number | null;
    property: { id: string; title: string };
  }[];
}

interface MatchItem {
  propertyId: string;
  score: number;
  matchPercentage: number;
  categoryMatch: boolean;
  budgetMatch: boolean;
  areaMatch: boolean;
  locationMatch: boolean;
  property: {
    id: string;
    title: string;
    category: string;
    status: string;
    askingPrice: number | null;
    totalLandArea: number | null;
    landAreaUnit: string | null;
    city: string | null;
    locality: string | null;
    broker: { id: string; name: string } | null;
  };
}

export default function BuyerDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [buyer, setBuyer] = useState<BuyerDetail | null>(null);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const loadBuyer = useCallback(async () => {
    try {
      const res = await fetch(`/api/buyers/${params.id}`);
      if (!res.ok) {
        setBuyer(null);
        return;
      }
      const data = await res.json();
      setBuyer(data.buyer);
      setMatches(Array.isArray(data.matches) ? data.matches : []);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadBuyer();
  }, [loadBuyer]);

  const deleteBuyer = async () => {
    if (!buyer || !confirm("Delete this buyer and all linked requirements?")) return;
    const res = await fetch(`/api/buyers/${buyer.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/buyers");
    }
  };

  const createDeal = async (propertyId: string, askingPrice: number | null) => {
    if (!buyer) return;
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId,
        buyerId: buyer.id,
        stage: "New Inquiry",
        value: askingPrice,
        expectedComm: askingPrice ? Math.round(askingPrice * 0.02) : null,
      }),
    });
    if (res.ok) {
      alert("Deal added to pipeline!");
      loadBuyer();
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-500">Loading buyer profile...</div>;
  }

  if (!buyer) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
        <p className="text-slate-600">Buyer not found.</p>
        <Link href="/buyers" className="text-sm font-semibold text-[#0f4c81] hover:underline">
          ← Back to Buyers
        </Link>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back to Buyer Profile
        </button>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900 mb-6">Edit Buyer</h1>
          <BuyerForm
            buyerId={buyer.id}
            onSuccess={() => {
              setIsEditing(false);
              loadBuyer();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Link href="/buyers" className="text-xs font-medium text-slate-500 hover:text-slate-800">
            ← Back to Buyers
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{buyer.name}</h1>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                PRIORITY_COLORS[buyer.priority] || "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              {buyer.priority} Priority
            </span>
          </div>
          <p className="text-sm text-slate-600">
            {[buyer.company, buyer.industry, buyer.type].filter(Boolean).join(" • ")}
          </p>
          <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
            {buyer.phone && <span>📞 {buyer.phone}</span>}
            {buyer.email && <span>✉️ {buyer.email}</span>}
          </div>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={deleteBuyer}
            className="px-4 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Requirements */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Active Requirements ({buyer.requirements.length})
        </h2>
        {buyer.requirements.length === 0 ? (
          <p className="text-sm text-slate-500">No requirements specified.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {buyer.requirements.map((req) => (
              <div key={req.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{req.category}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
                    {req.status}
                  </span>
                </div>
                {(req.minBudget || req.maxBudget) && (
                  <p className="text-xs text-slate-600">
                    Budget: {req.minBudget ? formatINRCompact(req.minBudget) : "Any"} –{" "}
                    {req.maxBudget ? formatINRCompact(req.maxBudget) : "No max"}
                  </p>
                )}
                {(req.minArea || req.maxArea) && (
                  <p className="text-xs text-slate-600">
                    Area: {req.minArea ?? "Any"} – {req.maxArea ?? "No max"} acres
                  </p>
                )}
                {req.locations && (
                  <p className="text-xs text-slate-600">Locations: {req.locations}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Smart Matches */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Smart Property Matches ({matches.length})
        </h2>
        {matches.length === 0 ? (
          <p className="text-sm text-slate-500">
            No matching available properties right now. Try adjusting requirements or adding new listings.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {matches.map((m) => (
              <div
                key={m.propertyId}
                className="p-4 rounded-xl border border-slate-200 bg-white hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-[#0f4c81]">
                      {m.property.category}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {m.matchPercentage}% match
                    </span>
                  </div>
                  <Link
                    href={`/properties/${m.property.id}`}
                    className="text-sm font-bold text-slate-900 hover:text-[#0f4c81] block"
                  >
                    {m.property.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {m.property.locality || m.property.city || "Bhopal"}
                    {m.property.totalLandArea
                      ? ` • ${m.property.totalLandArea} ${m.property.landAreaUnit || "acres"}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {m.categoryMatch && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        Category ✓
                      </span>
                    )}
                    {m.budgetMatch && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                        Budget ✓
                      </span>
                    )}
                    {m.areaMatch && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800">
                        Area ✓
                      </span>
                    )}
                    {m.locationMatch && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">
                        Location ✓
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0f4c81]">
                    {formatINRCompact(m.property.askingPrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() => createDeal(m.property.id, m.property.askingPrice)}
                    className="px-3 py-1.5 rounded-lg bg-[#0f4c81] hover:bg-[#0a365c] text-white text-xs font-semibold"
                  >
                    + Create Deal
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
