export const PROPERTY_CATEGORIES = [
  "Industrial",
  "Commercial",
  "Agricultural",
  "Warehouses",
  "Factories",
  "Industrial Plots",
  "Office",
  "Retail",
] as const;

export const DEAL_STAGES = [
  "New Inquiry",
  "Site Visit",
  "Negotiation",
  "Due Diligence",
  "Closing",
  "Closed Won",
  "Closed Lost",
] as const;

export const PROPERTY_STATUSES = [
  "Available",
  "Under Offer",
  "Sold",
  "Leased",
  "Hold",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Industrial: "#dc2626",
  Commercial: "#0f4c81",
  Agricultural: "#16a34a",
  Warehouses: "#d97706",
  Factories: "#9333ea",
  "Industrial Plots": "#ea580c",
  Office: "#0284c7",
  Retail: "#0d9488",
};

export const CATEGORY_BADGE_CLASSES: Record<string, string> = {
  Industrial: "bg-red-50 text-red-700 border-red-200",
  Commercial: "bg-blue-50 text-blue-800 border-blue-200",
  Agricultural: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Warehouses: "bg-amber-50 text-amber-800 border-amber-200",
  Factories: "bg-purple-50 text-purple-700 border-purple-200",
  "Industrial Plots": "bg-orange-50 text-orange-700 border-orange-200",
  Office: "bg-sky-50 text-sky-700 border-sky-200",
  Retail: "bg-teal-50 text-teal-700 border-teal-200",
};

export const STAGE_COLORS: Record<string, string> = {
  "New Inquiry": "bg-slate-100 text-slate-700 border-slate-200",
  "Site Visit": "bg-sky-50 text-sky-700 border-sky-200",
  Negotiation: "bg-amber-50 text-amber-800 border-amber-200",
  "Due Diligence": "bg-purple-50 text-purple-700 border-purple-200",
  Closing: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Closed Won": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Closed Lost": "bg-rose-50 text-rose-700 border-rose-200",
};

export const STATUS_COLORS: Record<string, string> = {
  Available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Under Offer": "bg-amber-50 text-amber-700 border-amber-200",
  Sold: "bg-slate-100 text-slate-700 border-slate-200",
  Leased: "bg-blue-50 text-blue-700 border-blue-200",
  Hold: "bg-rose-50 text-rose-700 border-rose-200",
};

export const PRIORITY_COLORS: Record<string, string> = {
  High: "bg-rose-50 text-rose-700 border-rose-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-slate-100 text-slate-600 border-slate-200",
};

export function formatINR(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "Price on request";
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatINRCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "₹0";
  const abs = Math.abs(value);
  if (abs >= 1e7) return `₹${(value / 1e7).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (abs >= 1e5) return `₹${(value / 1e5).toFixed(2).replace(/\.00$/, "")} L`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export function parseOptionalFloat(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : parseFloat(String(value));
  return Number.isFinite(num) ? num : null;
}

export const BHOPAL_CENTER: [number, number] = [23.2599, 77.4126];
