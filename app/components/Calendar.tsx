"use client";

import { useEffect, useMemo, useState } from "react";
import MeetingForm from "./MeetingForm";

interface Meeting {
  id: string;
  title: string;
  date: string;
  location: string | null;
  notes: string | null;
  status: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function Calendar() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const fetchMeetings = async () => {
    try {
      const res = await fetch("/api/meetings");
      const data = await res.json();
      setMeetings(Array.isArray(data.meetings) ? data.meetings : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/meetings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchMeetings();
  };

  const deleteMeeting = async (id: string) => {
    await fetch(`/api/meetings/${id}`, { method: "DELETE" });
    fetchMeetings();
  };

  const days = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [currentMonth]);

  const displayedMeetings = useMemo(() => {
    if (!selectedDate) return meetings;
    return meetings.filter((m) => isSameDay(new Date(m.date), selectedDate));
  }, [meetings, selectedDate]);

  const monthLabel = currentMonth.toLocaleString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calendar & Meetings</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track site visits, buyer briefings, and due diligence calls
          </p>
        </div>
        {selectedDate && (
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50"
          >
            Show All Meetings ({meetings.length})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">{monthLabel}</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    setSelectedDate(now);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50"
                >
                  Next →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-[11px] font-semibold uppercase text-slate-500 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {days.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-16 sm:h-20" />;
                const isToday = isSameDay(day, new Date());
                const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
                const dayEvents = meetings.filter((m) => isSameDay(new Date(m.date), day));

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDate(isSelected ? null : day)}
                    className={`h-16 sm:h-20 p-1.5 rounded-lg border text-left flex flex-col transition-colors ${
                      isSelected
                        ? "border-[#0f4c81] bg-blue-50"
                        : isToday
                          ? "border-[#c9973e] bg-amber-50/50"
                          : "border-slate-100 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold ${
                        isSelected ? "text-[#0f4c81]" : isToday ? "text-amber-700" : "text-slate-700"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    <div className="mt-auto space-y-0.5 overflow-hidden">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className={`text-[10px] px-1 py-0.5 rounded truncate font-medium ${
                            ev.status === "Completed"
                              ? "bg-emerald-100 text-emerald-700"
                              : ev.status === "Cancelled"
                                ? "bg-slate-200 text-slate-500 line-through"
                                : "bg-[#0f4c81]/10 text-[#0f4c81]"
                          }`}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] text-slate-500 pl-1">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meeting list */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              {selectedDate
                ? `Agenda for ${selectedDate.toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}`
                : "All Scheduled & Past Meetings"}
            </h2>
            {loading ? (
              <p className="text-sm text-slate-500 py-6 text-center">Loading meetings...</p>
            ) : displayedMeetings.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No meetings scheduled {selectedDate ? "on this date" : "yet"}.
              </p>
            ) : (
              <div className="space-y-3">
                {displayedMeetings.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">{m.title}</h3>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            m.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : m.status === "Cancelled"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {new Date(m.date).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {m.location ? ` • ${m.location}` : ""}
                      </p>
                      {m.notes && <p className="text-xs text-slate-500">{m.notes}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={m.status}
                        onChange={(e) => updateStatus(m.id, e.target.value)}
                        className="text-xs px-2 py-1 rounded-md border border-slate-300 bg-white"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteMeeting(m.id)}
                        className="text-xs font-medium text-rose-600 hover:underline px-1.5"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Scheduler sidebar */}
        <div>
          <MeetingForm onSuccess={fetchMeetings} />
        </div>
      </div>
    </div>
  );
}
