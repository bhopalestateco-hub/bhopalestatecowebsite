"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatINRCompact } from "@/lib/format";

interface Broker {
  id: string;
  name: string;
  company: string | null;
  phone: string | null;
  email: string | null;
  specialization: string | null;
  properties: {
    id: string;
    title: string;
    category: string;
    status: string;
    askingPrice: number | null;
  }[];
}

export default function BrokersPage() {
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    specialization: "",
  });

  const loadBrokers = async () => {
    try {
      const res = await fetch("/api/brokers");
      const data = await res.json();
      setBrokers(Array.isArray(data.brokers) ? data.brokers : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrokers();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/brokers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({ name: "", company: "", phone: "", email: "", specialization: "" });
      loadBrokers();
    }
  };

  const deleteBroker = async (id: string) => {
    if (!confirm("Delete this broker? Linked properties will be preserved.")) return;
    await fetch(`/api/brokers/${id}`, { method: "DELETE" });
    loadBrokers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Partner Brokers</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {brokers.length} channel partner{brokers.length === 1 ? "" : "s"} supplying verified Bhopal inventory
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg"
        >
          + Add Broker
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading brokers...</div>
      ) : brokers.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
          No brokers added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {brokers.map((b) => {
            const totalValue = b.properties.reduce((s, p) => s + (p.askingPrice || 0), 0);
            return (
              <div key={b.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{b.name}</h3>
                    {b.company && <p className="text-xs text-slate-500">{b.company}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBroker(b.id)}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                {b.specialization && (
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                    {b.specialization}
                  </div>
                )}

                <div className="space-y-1 text-xs text-slate-600">
                  {b.phone && <div>📞 {b.phone}</div>}
                  {b.email && <div>✉️ {b.email}</div>}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {b.properties.length} Active Listing{b.properties.length === 1 ? "" : "s"}
                    </span>
                    <span className="font-bold text-[#0f4c81]">{formatINRCompact(totalValue)}</span>
                  </div>
                  {b.properties.slice(0, 3).map((p) => (
                    <Link
                      key={p.id}
                      href={`/properties/${p.id}`}
                      className="block text-xs text-slate-600 hover:text-[#0f4c81] truncate"
                    >
                      • {p.title}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Add Partner Broker</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <input
                type="text"
                placeholder="Broker Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="text"
                placeholder="Company / Agency"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Specialization (e.g., Mandideep Industrial)"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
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
                  Add Broker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
