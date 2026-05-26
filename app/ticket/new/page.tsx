"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SUPPORTED_STATES, IN_SCOPE_VIOLATIONS } from "@/lib/violations";
import { TicketInput, State, ViolationType, DrivingRecord } from "@/types/ticket";

export default function NewTicketPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<Partial<TicketInput>>({
    driving_record: "clean",
    prior_violation_count: 0,
    is_cdl_holder: false,
    violation_details: {},
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Analysis failed");

      router.push(`/ticket/${data.ticket_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold text-gray-900">Tell us about your ticket</h1>
      <p className="mt-2 text-gray-600">
        Takes 2 minutes. Your free strategy analysis is instant.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">

        {/* State */}
        <div>
          <label className="block text-sm font-medium text-gray-700">State where you got the ticket</label>
          <select
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
            value={form.state ?? ""}
            onChange={e => setForm(f => ({ ...f, state: e.target.value as State }))}
          >
            <option value="">Select state...</option>
            {SUPPORTED_STATES.map(s => (
              <option key={s.code} value={s.code}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Violation type */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Type of violation</label>
          <select
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
            value={form.violation_type ?? ""}
            onChange={e => setForm(f => ({ ...f, violation_type: e.target.value as ViolationType }))}
          >
            <option value="">Select violation...</option>
            {IN_SCOPE_VIOLATIONS.map(v => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        </div>

        {/* Speeding-specific fields */}
        {form.violation_type === "speeding_minor" && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Posted speed limit (mph)</label>
              <input
                type="number"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="e.g. 65"
                onChange={e => setForm(f => ({
                  ...f,
                  violation_details: { ...f.violation_details, posted_limit: Number(e.target.value) }
                }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">How fast were you going? (mph)</label>
              <input
                type="number"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="e.g. 78"
                onChange={e => {
                  const actual = Number(e.target.value);
                  const posted = form.violation_details?.posted_limit ?? 0;
                  setForm(f => ({
                    ...f,
                    violation_details: {
                      ...f.violation_details,
                      speed_over_limit: actual - posted,
                    }
                  }));
                }}
              />
            </div>
          </div>
        )}

        {/* Fine amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Fine amount on the ticket (optional)</label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <input
              type="number"
              className="block w-full rounded-lg border border-gray-300 py-2 pl-7 pr-3 focus:border-blue-500 focus:outline-none"
              placeholder="e.g. 285"
              onChange={e => setForm(f => ({ ...f, fine_amount: Number(e.target.value) }))}
            />
          </div>
        </div>

        {/* Court date */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Court date (if known)</label>
          <input
            type="date"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            onChange={e => setForm(f => ({ ...f, court_date: e.target.value }))}
          />
        </div>

        {/* Driving record */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Your driving record</label>
          <div className="mt-2 space-y-2">
            {(["clean", "prior_violations"] as DrivingRecord[]).map(record => (
              <label key={record} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="driving_record"
                  value={record}
                  checked={form.driving_record === record}
                  onChange={() => setForm(f => ({ ...f, driving_record: record }))}
                  className="text-blue-600"
                />
                <span className="text-gray-700">
                  {record === "clean" ? "Clean record (no violations in past 3 years)" : "I have prior violations"}
                </span>
              </label>
            ))}
          </div>
        </div>

        {form.driving_record === "prior_violations" && (
          <div>
            <label className="block text-sm font-medium text-gray-700">How many violations in the past 12 months?</label>
            <input
              type="number"
              min="1"
              max="10"
              className="mt-1 block w-32 rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              onChange={e => setForm(f => ({ ...f, prior_violation_count: Number(e.target.value) }))}
            />
          </div>
        )}

        {/* CDL */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_cdl_holder ?? false}
              onChange={e => setForm(f => ({ ...f, is_cdl_holder: e.target.checked }))}
              className="text-blue-600"
            />
            <span className="text-gray-700">I hold a Commercial Driver&apos;s License (CDL)</span>
          </label>
        </div>

        {/* Circumstances */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Any relevant circumstances? (optional but helps)
          </label>
          <textarea
            rows={3}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            placeholder="e.g. Road construction changed speed limit, sign was not visible, emergency situation..."
            onChange={e => setForm(f => ({
              ...f,
              violation_details: { ...f.violation_details, circumstances: e.target.value }
            }))}
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !form.state || !form.violation_type}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Analyzing your ticket..." : "Analyze My Ticket Free →"}
        </button>

        <p className="text-center text-sm text-gray-500">
          Free analysis · No credit card needed
        </p>
      </form>
    </div>
  );
}
