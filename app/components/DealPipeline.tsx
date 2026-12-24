"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEAL_STAGES, STAGE_COLORS, formatINRCompact } from "@/lib/format";

interface Deal {
  id: string;
  stage: string;
  value: number | null;
  expectedComm: number | null;
  actualComm: number | null;
  closingDate: string | null;
  property: {
    id: string;
    title: string;
    category: string;
    locality: string | null;
    city: string | null;
    askingPrice: number | null;
  };
  buyer: {
    id: string;
    name: string;
    company: string | null;
    priority: string;
  };
}

interface OptionItem {
  id: string;
  title?: string;
  name?: string;
  company?: string | null;
  askingPrice?: number | null;
}

export default function DealPipeline() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [properties, setProperties] = useState<OptionItem[]>([]);
  const [buyers, setBuyers] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newDeal, setNewDeal] = useState({
    propertyId: "",
    buyerId: "",
    stage: "New Inquiry",
    value: "",
    expectedComm: "",
    closingDate: "",
  });

  const loadAll = async () => {
    try {
      const [dRes, pRes, bRes] = await Promise.all([
        fetch("/api/deals"),
        fetch("/api/properties?take=200"),
        fetch("/api/buyers"),
      ]);
      const [dData, pData, bData] = await Promise.all([
        dRes.json(),
        pRes.json(),
        bRes.json(),
      ]);
      setDeals(Array.isArray(dData.deals) ? dData.deals : []);
      setProperties(Array.isArray(pData.properties) ? pData.properties : []);
      setBuyers(Array.isArray(bData.buyers) ? bData.buyers : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateStage = async (dealId: string, stage: string) => {
    const res = await fetch(`/api/deals/${dealId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (res.ok) {
      setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage } : d)));
    }
  };

  const deleteDeal = async (dealId: string) => {
    if (!confirm("Remove this deal from the pipeline?")) return;
    const res = await fetch(`/api/deals/${dealId}`, { method: "DELETE" });
    if (res.ok) {
      setDeals((prev) => prev.filter((d) => d.id !== dealId));
    }
  };

  const createDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newDeal),
    });
    if (res.ok) {
      setShowNewModal(false);
      setNewDeal({
        propertyId: "",
        buyerId: "",
        stage: "New Inquiry",
        value: "",
        expectedComm: "",
        closingDate: "",
      });
      loadAll();
    }
  };

  const totalPipeline = deals
    .filter((d) => d.stage !== "Closed Lost")
    .reduce((sum, d) => sum + (d.value || 0), 0);
  const totalComm = deals
    .filter((d) => d.stage !== "Closed Lost")
    .reduce((sum, d) => sum + (d.expectedComm || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Deal Pipeline</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {deals.length} deals • Pipeline value{" "}
            <span className="font-semibold text-slate-900">{formatINRCompact(totalPipeline)}</span> •
            Est. brokerage{" "}
            <span className="font-semibold text-emerald-700">{formatINRCompact(totalComm)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg"
        >
          + Create Deal
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading deal pipeline...</div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {DEAL_STAGES.map((stage) => {
            const stageDeals = deals.filter((d) => d.stage === stage);
            const stageValue = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);
            const badgeStyle = STAGE_COLORS[stage] || "bg-slate-100 text-slate-700 border-slate-200";

            return (
              <div
                key={stage}
                className="w-[290px] shrink-0 bg-slate-100/80 border border-slate-200 rounded-xl p-3 flex flex-col max-h-[72vh]"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <div>
                    <span
                      className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
                    >
                      {stage}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {stageDeals.length} deal{stageDeals.length === 1 ? "" : "s"} •{" "}
                      {formatINRCompact(stageValue)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 overflow-y-auto pr-0.5">
                  {stageDeals.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg">
                      No deals in stage
                    </div>
                  ) : (
                    stageDeals.map((deal) => (
                      <div
                        key={deal.id}
                        className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-xs space-y-2.5"
                      >
                        <div>
                          <Link
                            href={`/properties/${deal.property.id}`}
                            className="text-sm font-semibold text-slate-900 hover:text-[#0f4c81] leading-snug block"
                          >
                            {deal.property.title}
                          </Link>
                          <Link
                            href={`/buyers/${deal.buyer.id}`}
                            className="text-xs text-slate-600 hover:underline mt-0.5 block"
                          >
                            {deal.buyer.name}
                            {deal.buyer.company ? ` • ${deal.buyer.company}` : ""}
                          </Link>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="font-bold text-[#0f4c81]">
                            {formatINRCompact(deal.value ?? deal.property.askingPrice)}
                          </span>
                          {deal.expectedComm ? (
                            <span className="text-emerald-700 font-medium">
                              Comm: {formatINRCompact(deal.expectedComm)}
                            </span>
                          ) : null}
                        </div>

                        {deal.closingDate && (
                          <div className="text-[11px] text-slate-500">
                            Target close:{" "}
                            {new Date(deal.closingDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <select
                            value={deal.stage}
                            onChange={(e) => updateStage(deal.id, e.target.value)}
                            className="flex-1 text-[11px] px-2 py-1 rounded border border-slate-300 bg-slate-50"
                          >
                            {DEAL_STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteDeal(deal.id)}
                            className="text-[11px] text-rose-600 hover:underline"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Deal Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Create New Deal</h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={createDeal} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Property *
                </label>
                <select
                  value={newDeal.propertyId}
                  onChange={(e) => {
                    const prop = properties.find((p) => p.id === e.target.value);
                    setNewDeal({
                      ...newDeal,
                      propertyId: e.target.value,
                      value: prop?.askingPrice ? String(prop.askingPrice) : newDeal.value,
                      expectedComm: prop?.askingPrice
                        ? String(Math.round(prop.askingPrice * 0.02))
                        : newDeal.expectedComm,
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                >
                  <option value="">Select property...</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Buyer *
                </label>
                <select
                  value={newDeal.buyerId}
                  onChange={(e) => setNewDeal({ ...newDeal, buyerId: e.target.value })}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Deal Value (₹)
                  </label>
                  <input
                    type="number"
                    value={newDeal.value}
                    onChange={(e) => setNewDeal({ ...newDeal, value: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Est. Commission (₹)
                  </label>
                  <input
                    type="number"
                    value={newDeal.expectedComm}
                    onChange={(e) => setNewDeal({ ...newDeal, expectedComm: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Stage
                  </label>
                  <select
                    value={newDeal.stage}
                    onChange={(e) => setNewDeal({ ...newDeal, stage: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {DEAL_STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Target Close
                  </label>
                  <input
                    type="date"
                    value={newDeal.closingDate}
                    onChange={(e) => setNewDeal({ ...newDeal, closingDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0f4c81] hover:bg-[#0a365c] text-white font-semibold rounded-lg text-sm"
                >
                  Create Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
