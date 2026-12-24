"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface UserSession {
  name: string;
  email: string;
  role: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserSession>({
    name: "Bhopal Estate Admin",
    email: "admin@bhopalestateco.in",
    role: "Managing Director",
  });
  const [counts, setCounts] = useState<{
    totalProperties: number;
    totalBuyers: number;
    totalDeals: number;
    totalBrokers: number;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("bec_user");
      if (saved) setUser(JSON.parse(saved));
    } catch {
      // ignore
    }

    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => {
        if (d.summary) {
          setCounts({
            totalProperties: d.summary.totalProperties,
            totalBuyers: d.summary.totalBuyers,
            totalDeals: d.summary.totalDeals,
            totalBrokers: d.summary.totalBrokers,
          });
        }
      })
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile & Platform Settings</h1>
        <p className="text-sm text-slate-600 mt-0.5">Account overview and workspace status</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0b192c] text-[#c9973e] flex items-center justify-center font-bold text-xl">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 capitalize">{user.name}</h2>
            <p className="text-sm text-slate-600">{user.email}</p>
            <span className="inline-block mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              {user.role}
            </span>
          </div>
        </div>
        <Link
          href="/login"
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 text-center"
        >
          Switch Account
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Workspace Diagnostics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xl font-bold text-[#0f4c81]">{counts?.totalProperties ?? "—"}</div>
            <div className="text-xs text-slate-500">Properties</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xl font-bold text-emerald-700">{counts?.totalBuyers ?? "—"}</div>
            <div className="text-xs text-slate-500">Buyers</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xl font-bold text-amber-700">{counts?.totalDeals ?? "—"}</div>
            <div className="text-xs text-slate-500">Deals</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xl font-bold text-purple-700">{counts?.totalBrokers ?? "—"}</div>
            <div className="text-xs text-slate-500">Brokers</div>
          </div>
        </div>
        <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
          <div>• Database: Local SQLite (`prisma/dev.db`) via Prisma ORM</div>
          <div>• Map Engine: Interactive OpenStreetMap via Leaflet (zero API key required)</div>
          <div>• Matching Engine: Server-side scoring across category, budget, area & location</div>
        </div>
      </div>
    </div>
  );
}
