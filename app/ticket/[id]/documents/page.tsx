"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TicketDocuments } from "@/types/ticket";

export default function DocumentsPage() {
  const params = useParams();
  const ticketId = params.id as string;

  const [docs, setDocs] = useState<TicketDocuments | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"letter" | "script" | "checklist">("letter");

  useEffect(() => {
    async function loadDocs() {
      const supabase = createClient();

      // Check if documents exist
      const { data } = await supabase
        .from("ticket_documents")
        .select("*")
        .eq("ticket_id", ticketId)
        .single();

      if (data) {
        setDocs(data);
        setLoading(false);
        return;
      }

      // Generate if ticket is paid but docs not yet created
      setGenerating(true);
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket_id: ticketId }),
      });

      if (res.ok) {
        const generated = await res.json();
        setDocs(generated);
      }

      setLoading(false);
      setGenerating(false);
    }

    loadDocs();
  }, [ticketId]);

  function downloadText(content: string, filename: string) {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading || generating) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12 text-center">
        <div className="text-lg font-medium text-gray-700">
          {generating ? "Generating your court documents..." : "Loading..."}
        </div>
        <p className="mt-2 text-gray-500">
          {generating && "This takes about 15 seconds. Please don't close this page."}
        </p>
      </div>
    );
  }

  if (!docs) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12 text-center">
        <p className="text-gray-500">
          Documents not found. If you completed payment, please refresh this page.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Your Court Documents</h1>
      </div>
      <p className="mt-2 text-gray-600">Download and use these to fight your ticket.</p>

      {/* Tabs */}
      <div className="mt-8 flex gap-1 rounded-lg bg-gray-100 p-1">
        {(["letter", "script", "checklist"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab === "letter" ? "Court Letter" : tab === "script" ? "Hearing Script" : "Checklist"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-4">
        {activeTab === "letter" && (
          <div>
            <div className="flex justify-end mb-3">
              <button
                onClick={() => downloadText(docs.court_letter, "court-letter.txt")}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Download Letter
              </button>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 font-mono text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
              {docs.court_letter}
            </div>
          </div>
        )}

        {activeTab === "script" && (
          <div>
            <div className="flex justify-end mb-3">
              <button
                onClick={() => downloadText(docs.hearing_script, "hearing-script.txt")}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Download Script
              </button>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
              {docs.hearing_script}
            </div>
          </div>
        )}

        {activeTab === "checklist" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-green-200 bg-green-50 p-5">
              <h3 className="font-semibold text-green-900">Bring to court</h3>
              <ul className="mt-3 space-y-2">
                {docs.checklist.bring.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-green-800">
                    <span className="mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
              <h3 className="font-semibold text-blue-900">Things to say / do</h3>
              <ul className="mt-3 space-y-2">
                {docs.checklist.say.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-blue-800">
                    <span className="mt-0.5">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
              <h3 className="font-semibold text-red-900">Do NOT say or do</h3>
              <ul className="mt-3 space-y-2">
                {docs.checklist.avoid.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-red-800">
                    <span className="mt-0.5">✗</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Legal disclaimer */}
      <div className="mt-8 rounded-lg bg-gray-50 border border-gray-200 px-4 py-3 text-xs text-gray-500">
        These documents are self-help templates for pro se representation. FightMyTicket is not a
        law firm. Results vary by case and jurisdiction. If your situation changes or becomes more
        complex, consult a licensed traffic attorney.
      </div>
    </div>
  );
}
