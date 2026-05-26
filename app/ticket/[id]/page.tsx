"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Ticket } from "@/types/ticket";

const RECOMMENDATION_LABELS: Record<string, string> = {
  fight_not_guilty: "Fight it — plead not guilty",
  request_mitigation: "Request mitigation — reduce the fine",
  driving_class: "Take a driving class to dismiss points",
  pay_fine: "Pay the fine — fighting may not be worth it",
};

const STRENGTH_COLORS: Record<string, string> = {
  strong: "bg-green-100 text-green-800 border-green-200",
  moderate: "bg-yellow-100 text-yellow-800 border-yellow-200",
  weak: "bg-gray-100 text-gray-700 border-gray-200",
};

export default function TicketResultsPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTicket() {
      const supabase = createClient();
      const { data } = await supabase
        .from("tickets")
        .select("*")
        .eq("id", ticketId)
        .single();
      setTicket(data);
      setLoading(false);
    }
    fetchTicket();
  }, [ticketId]);

  async function handleCheckout(tier: "letter_only" | "full") {
    setCheckoutLoading(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket_id: ticketId, tier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.error || "Payment failed. Please try again.");
        setCheckoutLoading(false);
        return;
      }
      window.location.href = data.checkout_url;
    } catch {
      setCheckoutError("Something went wrong. Please try again.");
      setCheckoutLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12 text-center">
        <div className="text-gray-500">Loading your analysis...</div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12 text-center">
        <p className="text-gray-500">Ticket not found.</p>
      </div>
    );
  }

  // Triage failed — refer to attorney
  if (ticket.triage_result && !ticket.triage_result.can_handle) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-8">
          <h1 className="text-2xl font-bold text-orange-900">You need an attorney for this case</h1>
          <p className="mt-4 text-orange-800">{ticket.triage_result.attorney_reason}</p>
          {ticket.triage_result.risk_flags.length > 0 && (
            <div className="mt-4">
              <p className="font-medium text-orange-900">Risk factors identified:</p>
              <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-orange-800">
                {ticket.triage_result.risk_flags.map(flag => (
                  <li key={flag}>{flag.replace(/_/g, " ")}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-6 text-sm text-orange-700">
            We only handle simple civil infractions. For this case, a licensed traffic attorney
            will significantly improve your outcome. We&apos;re not charging you for this assessment.
          </p>
          <a
            href="https://www.avvo.com/traffic-ticket-lawyer.html"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
          >
            Find a Traffic Attorney Near You →
          </a>
        </div>
      </div>
    );
  }

  const analysis = ticket.analysis;
  if (!analysis) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12 text-center">
        <p className="text-gray-500">Analysis not ready yet. Please refresh.</p>
      </div>
    );
  }

  // Already paid — redirect to documents
  if (ticket.status === "paid" || ticket.status === "generated") {
    router.push(`/ticket/${ticketId}/documents`);
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">

      {/* Confidence badge */}
      <div className="flex items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-sm font-medium border ${
          ticket.triage_result?.confidence === "high" ? "bg-green-100 text-green-800 border-green-200" :
          ticket.triage_result?.confidence === "medium" ? "bg-yellow-100 text-yellow-800 border-yellow-200" :
          "bg-gray-100 text-gray-700 border-gray-200"
        }`}>
          {ticket.triage_result?.confidence === "high" ? "Strong case" :
           ticket.triage_result?.confidence === "medium" ? "Moderate case" : "Challenging case"}
        </span>
        {ticket.triage_result?.confidence !== "high" && (
          <span className="text-sm text-gray-500">Consider consulting an attorney</span>
        )}
      </div>

      <h1 className="mt-4 text-3xl font-bold text-gray-900">Your Free Strategy Analysis</h1>

      {/* Violation summary */}
      <div className="mt-6 rounded-xl bg-gray-50 p-6">
        <h2 className="font-semibold text-gray-900">What this violation means</h2>
        <p className="mt-2 text-gray-700">{analysis.violation_summary}</p>
      </div>

      {/* Recommendation */}
      <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-6">
        <h2 className="font-semibold text-blue-900">Our recommendation</h2>
        <p className="mt-1 text-lg font-bold text-blue-800">
          {RECOMMENDATION_LABELS[analysis.recommendation]}
        </p>
        <p className="mt-2 text-blue-700">{analysis.recommendation_reason}</p>
        <p className="mt-3 text-sm font-medium text-blue-800">
          Estimated outcome: {analysis.estimated_outcome}
        </p>
      </div>

      {/* Defenses */}
      <div className="mt-6">
        <h2 className="font-semibold text-gray-900">
          Available defenses ({analysis.defenses.length})
        </h2>
        <div className="mt-3 space-y-3">
          {analysis.defenses.map((defense, i) => (
            <div key={i} className={`rounded-lg border p-4 ${STRENGTH_COLORS[defense.strength]}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{defense.name}</p>
                  <p className="mt-1 text-sm">{defense.description}</p>
                  <p className="mt-1 text-xs opacity-75">{defense.statute_citation}</p>
                </div>
                <span className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize border">
                  {defense.strength}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {analysis.urgency_note && (
        <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {analysis.urgency_note}
        </div>
      )}

      {checkoutError && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {checkoutError}
        </div>
      )}

      {/* Paywall */}
      <div className="mt-10 rounded-xl border-2 border-blue-200 bg-white p-8">
        <h2 className="text-xl font-bold text-gray-900">Get your court documents</h2>
        <p className="mt-2 text-gray-600">
          Use the defenses above in a professional court letter and hearing script.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            onClick={() => handleCheckout("letter_only")}
            disabled={checkoutLoading}
            className="rounded-xl border-2 border-gray-200 p-5 text-left hover:border-blue-300 disabled:opacity-50"
          >
            <p className="text-2xl font-bold text-gray-900">$19</p>
            <p className="font-semibold text-gray-800">Court Letter</p>
            <ul className="mt-2 space-y-1 text-sm text-gray-600">
              <li>✓ Print-ready letter to the court</li>
              <li>✓ Cites your specific statutes</li>
              <li>✓ PDF download</li>
            </ul>
          </button>

          <button
            onClick={() => handleCheckout("full")}
            disabled={checkoutLoading}
            className="rounded-xl border-2 border-blue-500 bg-blue-50 p-5 text-left hover:bg-blue-100 disabled:opacity-50"
          >
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-blue-900">$29</p>
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">
                Recommended
              </span>
            </div>
            <p className="font-semibold text-blue-900">Full Defense Kit</p>
            <ul className="mt-2 space-y-1 text-sm text-blue-800">
              <li>✓ Court letter (PDF)</li>
              <li>✓ Hearing script for the judge</li>
              <li>✓ Preparation checklist</li>
            </ul>
          </button>
        </div>

        <p className="mt-4 text-center text-sm text-gray-500">
          100% money-back guarantee if your fine is not reduced
        </p>
      </div>
    </div>
  );
}
