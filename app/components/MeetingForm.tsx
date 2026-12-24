"use client";

import { useState } from "react";

export default function MeetingForm({
  defaultDate,
  onSuccess,
}: {
  defaultDate?: string;
  onSuccess?: () => void;
}) {
  const [meeting, setMeeting] = useState({
    title: "",
    date: defaultDate || new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    location: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meeting),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to schedule meeting");

      setMeeting({
        title: "",
        date: defaultDate || new Date(Date.now() + 3600000).toISOString().slice(0, 16),
        location: "",
        notes: "",
      });
      setSuccess(true);
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <h3 className="text-base font-semibold text-slate-900 mb-4">Schedule New Meeting</h3>
      {error && (
        <div className="p-2.5 mb-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {error}
        </div>
      )}
      {success && (
        <div className="p-2.5 mb-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
          Meeting scheduled successfully!
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Title *
          </label>
          <input
            type="text"
            value={meeting.title}
            onChange={(e) => setMeeting({ ...meeting, title: e.target.value })}
            placeholder="e.g., Site visit with buyer"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Date & Time *
          </label>
          <input
            type="datetime-local"
            value={meeting.date}
            onChange={(e) => setMeeting({ ...meeting, date: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Location
          </label>
          <input
            type="text"
            value={meeting.location}
            onChange={(e) => setMeeting({ ...meeting, location: e.target.value })}
            placeholder="Site address or office"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Notes
          </label>
          <textarea
            rows={2}
            value={meeting.notes}
            onChange={(e) => setMeeting({ ...meeting, notes: e.target.value })}
            placeholder="Agenda or documents required..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#0f4c81] hover:bg-[#0a365c] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {loading ? "Scheduling..." : "Schedule Meeting"}
        </button>
      </form>
    </div>
  );
}
