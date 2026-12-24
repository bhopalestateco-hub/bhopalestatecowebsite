"use client";

import { useEffect, useState } from "react";
import { CATEGORY_COLORS, formatINRCompact } from "@/lib/format";

interface AnalyticsPayload {
  summary: {
    totalProperties: number;
    availableProperties: number;
    verifiedProperties: number;
    totalBuyers: number;
    totalBrokers: number;
    totalDeals: number;
    activeDealsCount: number;
    wonDealsCount: number;
    totalRequirements: number;
    upcomingMeetings: number;
    totalPortfolioValue: number;
    totalAreaAcres: number;
    pipelineValue: number;
    closedValue: number;
    expectedCommission: number;
    earnedCommission: number;
    conversionRate: number;
  };
  byCategory: { category: string; count: number; value: number; area: number }[];
  byStage: { stage: string; count: number; value: number }[];
  byStatus: { status: string; count: number }[];
  demandByCategory: { category: string; count: number }[];
  topLocalities: { locality: string; count: number; value: number }[];
  topBrokers: { id: string; name: string; company: string | null; listings: number }[];
}

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data?.summary) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading portfolio analytics...
      </div>
    );
  }

  const { summary, byCategory, byStage, demandByCategory, topLocalities, topBrokers } = data;
  const maxCatValue = Math.max(1, ...byCategory.map((c) => c.value));
  const maxStageValue = Math.max(1, ...byStage.map((s) => s.value));
  const maxDemand = Math.max(1, ...demandByCategory.map((d) => d.count));

  const kpis = [
    {
      label: "Total Portfolio Value",
      value: formatINRCompact(summary.totalPortfolioValue),
      sub: `${summary.totalProperties} listings • ${summary.totalAreaAcres} acres`,
      accent: "text-[#0f4c81]",
    },
    {
      label: "Active Deal Pipeline",
      value: formatINRCompact(summary.pipelineValue),
      sub: `${summary.activeDealsCount} active negotiations`,
      accent: "text-amber-700",
    },
    {
      label: "Expected Commission",
      value: formatINRCompact(summary.expectedCommission),
      sub: `${formatINRCompact(summary.earnedCommission)} realized`,
      accent: "text-emerald-700",
    },
    {
      label: "Deal Conversion Rate",
      value: `${summary.conversionRate}%`,
      sub: `${summary.wonDealsCount} won of ${summary.totalDeals} total deals`,
      accent: "text-purple-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics & Market Intelligence</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Real-time performance metrics computed directly from your Bhopal inventory & CRM database
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {kpi.label}
            </div>
            <div className={`text-2xl font-bold mt-2 ${kpi.accent}`}>{kpi.value}</div>
            <div className="text-xs text-slate-500 mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory by Category */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Inventory Value by Category
          </h2>
          <div className="space-y-3.5">
            {byCategory.map((item) => {
              const pct = Math.max(4, Math.round((item.value / maxCatValue) * 100));
              const color = CATEGORY_COLORS[item.category] || "#0f4c81";
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800">
                      {item.category} ({item.count})
                    </span>
                    <span className="text-slate-600 font-medium">
                      {formatINRCompact(item.value)}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Deal Stage Funnel */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Deal Pipeline by Stage</h2>
          <div className="space-y-3.5">
            {byStage.map((item) => {
              const pct = item.value > 0 ? Math.max(4, Math.round((item.value / maxStageValue) * 100)) : 0;
              return (
                <div key={item.stage}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800">
                      {item.stage} ({item.count})
                    </span>
                    <span className="text-slate-600 font-medium">
                      {formatINRCompact(item.value)}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0f4c81] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Buyer Demand */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Active Buyer Demand by Category
          </h2>
          <div className="space-y-3">
            {demandByCategory.length === 0 ? (
              <p className="text-xs text-slate-500">No requirements registered yet.</p>
            ) : (
              demandByCategory.map((item) => {
                const pct = Math.max(8, Math.round((item.count / maxDemand) * 100));
                return (
                  <div key={item.category}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800">{item.category}</span>
                      <span className="text-slate-600">{item.count} requirement(s)</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#c9973e]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top Localities & Brokers */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Top Corridors & Localities
            </h2>
            <div className="divide-y divide-slate-100">
              {topLocalities.map((loc) => (
                <div key={loc.locality} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-slate-800">{loc.locality}</span>
                    <span className="text-xs text-slate-500 ml-2">({loc.count} listings)</span>
                  </div>
                  <span className="font-semibold text-[#0f4c81]">{formatINRCompact(loc.value)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Top Partner Brokers</h3>
            <div className="space-y-1.5">
              {topBrokers.map((b) => (
                <div key={b.id} className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 font-medium">
                    {b.name} {b.company ? `• ${b.company}` : ""}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                    {b.listings} listings
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
