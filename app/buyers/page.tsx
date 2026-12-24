"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PRIORITY_COLORS } from "@/lib/format";

interface Requirement {
  id: string;
  category: string;
  minBudget?: number | null;
  maxBudget?: number | null;
  locations?: string | null;
}

interface Buyer {
  id: string;
  name: string;
  company?: string | null;
  phone?: string | null;
  email?: string | null;
  industry?: string | null;
  type?: string | null;
  status: string;
  priority: string;
  requirements: Requirement[];
  _count?: { deals: number };
}

export default function BuyersPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchBuyers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (filterType) params.append("type", filterType);
      if (filterPriority) params.append("priority", filterPriority);
      const res = await fetch(`/api/buyers?${params.toString()}`);
      const data = await res.json();
      setBuyers(Array.isArray(data.buyers) ? data.buyers : []);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterType, filterPriority]);

  useEffect(() => {
    const t = setTimeout(fetchBuyers, 150);
    return () => clearTimeout(t);
  }, [fetchBuyers]);

  useEffect(() => {
    const channel = new BroadcastChannel("buyer-updates");
    channel.onmessage = (event) => {
      if (event.data?.type === "buyer-updated") fetchBuyers();
    };
    return () => channel.close();
  }, [fetchBuyers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buyers & Investors</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {buyers.length} qualified buyer{buyers.length === 1 ? "" : "s"} with automated property matching
          </p>
        </div>
        <Link
          href="/buyers/register"
          className="px-4 py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg"
        >
          + Register Buyer
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search name, company, industry..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Types</option>
          <option value="Individual">Individual</option>
          <option value="Company">Company</option>
          <option value="Broker">Broker</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading buyers...</div>
      ) : buyers.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
          No buyers found. Register a buyer to start automatic matching.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {buyers.map((buyer) => {
            const categories = Array.from(new Set(buyer.requirements.map((r) => r.category)));
            return (
              <Link
                key={buyer.id}
                href={`/buyers/${buyer.id}`}
                className="card-elevated p-5 flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0f4c81] truncate">
                        {buyer.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {buyer.company || buyer.type || "Buyer"}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        PRIORITY_COLORS[buyer.priority] ||
                        "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {buyer.priority}
                    </span>
                  </div>

                  {buyer.industry && (
                    <div className="text-xs text-slate-600">{buyer.industry}</div>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {categories.length === 0 ? (
                      <span className="text-[11px] text-slate-400">No requirements added</span>
                    ) : (
                      categories.map((cat) => (
                        <span
                          key={cat}
                          className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-[#0f4c81] border border-blue-100"
                        >
                          {cat}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {buyer.requirements.length} requirement{buyer.requirements.length === 1 ? "" : "s"}
                  </span>
                  <span className="text-[#0f4c81] font-semibold">View Matches →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
