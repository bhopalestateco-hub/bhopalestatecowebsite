"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PROPERTY_CATEGORIES } from "@/lib/format";

interface BuyerData {
  id?: string;
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  industry?: string;
  type?: string;
  priority?: string;
}

interface RequirementDraft {
  id?: string;
  category: string;
  minBudget?: string | number;
  maxBudget?: string | number;
  minArea?: string | number;
  maxArea?: string | number;
  locations?: string;
}

const emptyRequirement = (): RequirementDraft => ({
  category: "Industrial",
  minBudget: "",
  maxBudget: "",
  minArea: "",
  maxArea: "",
  locations: "",
});

export default function BuyerForm({
  buyerId,
  onSuccess,
}: {
  buyerId?: string;
  onSuccess?: (id: string) => void;
}) {
  const router = useRouter();
  const [buyer, setBuyer] = useState<BuyerData>({
    name: "",
    company: "",
    phone: "",
    email: "",
    industry: "",
    type: "Company",
    priority: "High",
  });
  const [requirements, setRequirements] = useState<RequirementDraft[]>([emptyRequirement()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!buyerId) return;
    fetch(`/api/buyers/${buyerId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.buyer) {
          setBuyer({
            id: data.buyer.id,
            name: data.buyer.name || "",
            company: data.buyer.company || "",
            phone: data.buyer.phone || "",
            email: data.buyer.email || "",
            industry: data.buyer.industry || "",
            type: data.buyer.type || "Individual",
            priority: data.buyer.priority || "Medium",
          });
          if (Array.isArray(data.buyer.requirements) && data.buyer.requirements.length > 0) {
            setRequirements(
              data.buyer.requirements.map((r: RequirementDraft) => ({
                id: r.id,
                category: r.category || "Industrial",
                minBudget: r.minBudget ?? "",
                maxBudget: r.maxBudget ?? "",
                minArea: r.minArea ?? "",
                maxArea: r.maxArea ?? "",
                locations: r.locations || "",
              }))
            );
          }
        }
      })
      .catch(() => null);
  }, [buyerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = buyerId ? `/api/buyers/${buyerId}` : "/api/buyers";
      const method = buyerId ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...buyer, requirements }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to save buyer");
      }

      if (typeof window !== "undefined") {
        const ch = new BroadcastChannel("buyer-updates");
        ch.postMessage({ type: "buyer-updated" });
        ch.close();
      }

      if (onSuccess) {
        onSuccess(result.buyer.id);
      } else {
        router.push(`/buyers/${result.buyer.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const updateReq = (index: number, field: keyof RequirementDraft, value: string) => {
    setRequirements((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const inputClass =
    "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c81]";
  const labelClass = "block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <div>
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-4">
          Buyer Profile
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              type="text"
              value={buyer.name}
              onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Company / Organization</label>
            <input
              type="text"
              value={buyer.company || ""}
              onChange={(e) => setBuyer({ ...buyer, company: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input
              type="tel"
              value={buyer.phone || ""}
              onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={buyer.email || ""}
              onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Industry Sector</label>
            <input
              type="text"
              value={buyer.industry || ""}
              onChange={(e) => setBuyer({ ...buyer, industry: e.target.value })}
              placeholder="e.g., Manufacturing, Logistics, Retail"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Type</label>
              <select
                value={buyer.type || "Individual"}
                onChange={(e) => setBuyer({ ...buyer, type: e.target.value })}
                className={inputClass}
              >
                <option value="Individual">Individual</option>
                <option value="Company">Company</option>
                <option value="Broker">Broker</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Priority</label>
              <select
                value={buyer.priority || "Medium"}
                onChange={(e) => setBuyer({ ...buyer, priority: e.target.value })}
                className={inputClass}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4">
          <h3 className="text-base font-semibold text-slate-900">Property Requirements</h3>
          <button
            type="button"
            onClick={() => setRequirements((prev) => [...prev, emptyRequirement()])}
            className="text-xs font-semibold text-[#0f4c81] hover:underline"
          >
            + Add Requirement
          </button>
        </div>

        <div className="space-y-4">
          {requirements.map((req, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 relative space-y-3"
            >
              {requirements.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRequirements((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute top-3 right-3 text-xs font-medium text-rose-600 hover:text-rose-800"
                >
                  Remove
                </button>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    value={req.category}
                    onChange={(e) => updateReq(idx, "category", e.target.value)}
                    className={inputClass}
                    required
                  >
                    {PROPERTY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Min Budget (₹)</label>
                  <input
                    type="number"
                    value={req.minBudget ?? ""}
                    onChange={(e) => updateReq(idx, "minBudget", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Max Budget (₹)</label>
                  <input
                    type="number"
                    value={req.maxBudget ?? ""}
                    onChange={(e) => updateReq(idx, "maxBudget", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Min Area (acres)</label>
                  <input
                    type="number"
                    step="any"
                    value={req.minArea ?? ""}
                    onChange={(e) => updateReq(idx, "minArea", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Max Area (acres)</label>
                  <input
                    type="number"
                    step="any"
                    value={req.maxArea ?? ""}
                    onChange={(e) => updateReq(idx, "maxArea", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Preferred Locations</label>
                  <input
                    type="text"
                    value={req.locations || ""}
                    onChange={(e) => updateReq(idx, "locations", e.target.value)}
                    placeholder="Mandideep, Misrod, MP Nagar"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {loading ? "Saving..." : buyerId ? "Save Changes" : "Register Buyer & Find Matches"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
