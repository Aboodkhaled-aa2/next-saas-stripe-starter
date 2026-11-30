"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Loader2, X } from "lucide-react";

export function CalendarAddAppointment() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") || ""),
      customerPhone: String(form.get("customerPhone") || ""),
      customerEmail: String(form.get("customerEmail") || ""),
      service: String(form.get("service") || ""),
      address: String(form.get("address") || ""),
      notes: String(form.get("notes") || ""),
      startAt: new Date(String(form.get("startAt") || "")).toISOString(),
      durationMinutes: Number(form.get("durationMinutes")),
      status: String(form.get("status") || "PENDING"),
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Unable to create appointment.");
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => { setError(""); setOpen(true); }} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-500">
        <CalendarPlus className="h-4 w-4" /> Add Appointment
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="add-appointment-title" className="my-8 w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 id="add-appointment-title" className="text-lg font-semibold text-white">Add Appointment</h2>
                <p className="mt-1 text-sm text-slate-400">Create an appointment in your booking calendar.</p>
              </div>
              <button type="button" aria-label="Close" disabled={saving} onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">Customer name *
                  <input name="customerName" required maxLength={120} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500" />
                </label>
                <label className="block text-sm text-slate-300">Service *
                  <input name="service" required maxLength={120} placeholder="House cleaning" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500" />
                </label>
                <label className="block text-sm text-slate-300">Phone
                  <input name="customerPhone" type="tel" maxLength={40} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500" />
                </label>
                <label className="block text-sm text-slate-300">Email
                  <input name="customerEmail" type="email" maxLength={254} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500" />
                </label>
                <label className="block text-sm text-slate-300 sm:col-span-2">Address
                  <input name="address" maxLength={500} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500" />
                </label>
                <label className="block text-sm text-slate-300">Date and time *
                  <input name="startAt" type="datetime-local" required min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white scheme-dark outline-none focus:border-blue-500" />
                </label>
                <label className="block text-sm text-slate-300">Duration *
                  <select name="durationMinutes" required defaultValue="120" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500">
                    <option value="30">30 minutes</option><option value="60">1 hour</option><option value="90">1.5 hours</option><option value="120">2 hours</option><option value="180">3 hours</option><option value="240">4 hours</option><option value="300">5 hours</option><option value="360">6 hours</option><option value="480">8 hours</option>
                  </select>
                </label>
                <label className="block text-sm text-slate-300">Status
                  <select name="status" defaultValue="PENDING" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500">
                    <option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option>
                  </select>
                </label>
                <label className="block text-sm text-slate-300 sm:col-span-2">Notes
                  <textarea name="notes" rows={3} maxLength={3000} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-blue-500" />
                </label>
              </div>
              {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" disabled={saving} onClick={() => setOpen(false)} className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-900">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Saving..." : "Save Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
