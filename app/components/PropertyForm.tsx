"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PROPERTY_CATEGORIES, PROPERTY_STATUSES } from "@/lib/format";
import MapComponent from "@/components/MapComponent";

interface BrokerOption {
  id: string;
  name: string;
  company?: string | null;
}

export interface PropertyFormData {
  title: string;
  category: string;
  subcategory: string;
  description: string;
  status: string;
  ownershipType: string;
  source: string;
  state: string;
  district: string;
  city: string;
  locality: string;
  address: string;
  pinCode: string;
  askingPrice: string;
  expectedPrice: string;
  monthlyRent: string;
  brokeragePct: string;
  negotiable: boolean;
  totalLandArea: string;
  landAreaUnit: string;
  builtUpArea: string;
  roadWidth: string;
  powerAvailable: boolean;
  waterAvailable: boolean;
  isVerified: boolean;
  landUse: string;
  ownerName: string;
  ownerPhone: string;
  brokerId: string;
  lat: number | null;
  lng: number | null;
}

interface PropertyFormProps {
  initialLat?: number | null;
  initialLng?: number | null;
  propertyId?: string;
  initialData?: Partial<PropertyFormData>;
}

const DEFAULT_DATA: PropertyFormData = {
  title: "",
  category: "Industrial",
  subcategory: "",
  description: "",
  status: "Available",
  ownershipType: "Freehold",
  source: "Direct Owner",
  state: "Madhya Pradesh",
  district: "Bhopal",
  city: "Bhopal",
  locality: "",
  address: "",
  pinCode: "",
  askingPrice: "",
  expectedPrice: "",
  monthlyRent: "",
  brokeragePct: "2",
  negotiable: true,
  totalLandArea: "",
  landAreaUnit: "acres",
  builtUpArea: "",
  roadWidth: "",
  powerAvailable: true,
  waterAvailable: true,
  isVerified: false,
  landUse: "",
  ownerName: "",
  ownerPhone: "",
  brokerId: "",
  lat: null,
  lng: null,
};

export default function PropertyForm({
  initialLat = null,
  initialLng = null,
  propertyId,
  initialData,
}: PropertyFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<PropertyFormData>({
    ...DEFAULT_DATA,
    ...initialData,
    lat: initialData?.lat ?? initialLat ?? null,
    lng: initialData?.lng ?? initialLng ?? null,
  });
  const [brokers, setBrokers] = useState<BrokerOption[]>([]);
  const [showMapPicker, setShowMapPicker] = useState(Boolean(initialLat && initialLng));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/brokers")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.brokers)) setBrokers(d.brokers);
      })
      .catch(() => null);
  }, []);

  const update = <K extends keyof PropertyFormData>(key: K, value: PropertyFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const url = propertyId ? `/api/properties/${propertyId}` : "/api/properties";
      const method = propertyId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to save property");
      }

      if (typeof window !== "undefined") {
        const ch = new BroadcastChannel("property-updates");
        ch.postMessage({ type: "property-updated" });
        ch.close();
      }

      router.push(`/properties/${result.property.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c81] focus:border-[#0f4c81]";
  const labelClass = "block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
          1. Property Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Property Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="e.g., Mandideep Sector-C Heavy Industrial Plot"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={formData.category}
              onChange={(e) => update("category", e.target.value)}
              className={inputClass}
            >
              {PROPERTY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Subcategory</label>
            <input
              type="text"
              value={formData.subcategory}
              onChange={(e) => update("subcategory", e.target.value)}
              placeholder="e.g., Corner PEB Shed, Showroom Plot"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select
              value={formData.status}
              onChange={(e) => update("status", e.target.value)}
              className={inputClass}
            >
              {PROPERTY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Ownership Type</label>
            <select
              value={formData.ownershipType}
              onChange={(e) => update("ownershipType", e.target.value)}
              className={inputClass}
            >
              <option value="Freehold">Freehold</option>
              <option value="Leasehold (MPIDC)">Leasehold (MPIDC)</option>
              <option value="Leasehold (BDA)">Leasehold (BDA)</option>
              <option value="Joint Venture">Joint Venture</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Key highlights, infrastructure, proximity to highways, power capacity..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Location & Map Pin */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h3 className="text-base font-semibold text-slate-900">2. Location & Coordinates</h3>
          <button
            type="button"
            onClick={() => setShowMapPicker((v) => !v)}
            className="text-xs font-semibold text-[#0f4c81] hover:underline"
          >
            {showMapPicker ? "Hide Map Picker" : "Pick on Interactive Map"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Locality / Corridor</label>
            <input
              type="text"
              value={formData.locality}
              onChange={(e) => update("locality", e.target.value)}
              placeholder="Mandideep, MP Nagar, Misrod..."
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => update("city", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>District</label>
            <input
              type="text"
              value={formData.district}
              onChange={(e) => update("district", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => update("state", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Full Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => update("address", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>PIN Code</label>
            <input
              type="text"
              value={formData.pinCode}
              onChange={(e) => update("pinCode", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Latitude</label>
            <input
              type="number"
              step="any"
              value={formData.lat ?? ""}
              onChange={(e) => update("lat", e.target.value ? parseFloat(e.target.value) : null)}
              placeholder="23.2599"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Longitude</label>
            <input
              type="number"
              step="any"
              value={formData.lng ?? ""}
              onChange={(e) => update("lng", e.target.value ? parseFloat(e.target.value) : null)}
              placeholder="77.4126"
              className={inputClass}
            />
          </div>
        </div>

        {showMapPicker && (
          <div className="space-y-2">
            <p className="text-xs text-slate-600">
              Click anywhere on the map below to set the exact property coordinates.
            </p>
            <MapComponent
              properties={[]}
              isAddingMode={true}
              heightClass="h-[320px]"
              selectedLocation={
                formData.lat !== null && formData.lng !== null
                  ? { lat: formData.lat, lng: formData.lng }
                  : null
              }
              onMapClick={(lat, lng) => {
                setFormData((prev) => ({ ...prev, lat, lng }));
              }}
            />
          </div>
        )}
      </section>

      {/* Financials & Dimensions */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
          3. Financials & Land Specs
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Asking Price (₹)</label>
            <input
              type="number"
              value={formData.askingPrice}
              onChange={(e) => update("askingPrice", e.target.value)}
              placeholder="e.g., 50000000"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Expected Price (₹)</label>
            <input
              type="number"
              value={formData.expectedPrice}
              onChange={(e) => update("expectedPrice", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Monthly Rent (₹)</label>
            <input
              type="number"
              value={formData.monthlyRent}
              onChange={(e) => update("monthlyRent", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Total Land Area</label>
            <div className="flex gap-2">
              <input
                type="number"
                step="any"
                value={formData.totalLandArea}
                onChange={(e) => update("totalLandArea", e.target.value)}
                placeholder="Area"
                className={inputClass}
              />
              <select
                value={formData.landAreaUnit}
                onChange={(e) => update("landAreaUnit", e.target.value)}
                className="px-2.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="acres">Acres</option>
                <option value="sqft">Sq Ft</option>
                <option value="sqm">Sq M</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Built-Up Area (Sq Ft)</label>
            <input
              type="number"
              step="any"
              value={formData.builtUpArea}
              onChange={(e) => update("builtUpArea", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Road Width (ft)</label>
            <input
              type="number"
              step="any"
              value={formData.roadWidth}
              onChange={(e) => update("roadWidth", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          {[
            { key: "negotiable" as const, label: "Price Negotiable" },
            { key: "powerAvailable" as const, label: "Power Available" },
            { key: "waterAvailable" as const, label: "Water Available" },
            { key: "isVerified" as const, label: "Title Verified" },
          ].map((flag) => (
            <label key={flag.key} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData[flag.key]}
                onChange={(e) => update(flag.key, e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#0f4c81] focus:ring-[#0f4c81]"
              />
              {flag.label}
            </label>
          ))}
        </div>
      </section>

      {/* Contacts */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
          4. Ownership & Broker
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Owner Name</label>
            <input
              type="text"
              value={formData.ownerName}
              onChange={(e) => update("ownerName", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Owner Phone</label>
            <input
              type="text"
              value={formData.ownerPhone}
              onChange={(e) => update("ownerPhone", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Assigned Broker</label>
            <select
              value={formData.brokerId}
              onChange={(e) => update("brokerId", e.target.value)}
              className={inputClass}
            >
              <option value="">Direct / No Broker</option>
              {brokers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} {b.company ? `(${b.company})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
        >
          {isLoading
            ? "Saving..."
            : propertyId
              ? "Save Changes"
              : "Register Property"}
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
