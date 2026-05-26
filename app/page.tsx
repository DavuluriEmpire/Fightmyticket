import Link from "next/link";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">

      {/* Hero */}
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900">
          Fight Your Traffic Ticket
          <span className="block text-blue-600">Without a $500 Attorney</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-xl text-gray-600">
          Get an AI-powered defense strategy, a professional court letter, and a
          hearing script — for $29. The same outcome an attorney charges $500+ to deliver.
        </p>
        <Link
          href="/ticket/new"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-8 py-4 text-lg font-semibold text-white hover:bg-blue-700"
        >
          Analyze My Ticket Free →
        </Link>
        <p className="mt-3 text-sm text-gray-500">No credit card needed for the free analysis</p>
      </div>

      {/* Cost comparison */}
      <div className="mt-20">
        <h2 className="text-center text-2xl font-bold text-gray-900">See the difference</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="font-semibold text-red-800">Without any help</p>
            <p className="mt-2 text-3xl font-bold text-red-700">$3,300+</p>
            <ul className="mt-4 space-y-2 text-sm text-red-700">
              <li>$1,500 full fine</li>
              <li>3 license points</li>
              <li>$600/yr insurance hike × 3 years</li>
            </ul>
          </div>
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6">
            <p className="font-semibold text-yellow-800">With an attorney</p>
            <p className="mt-2 text-3xl font-bold text-yellow-700">$1,100+</p>
            <ul className="mt-4 space-y-2 text-sm text-yellow-700">
              <li>$500–1,000 attorney fee</li>
              <li>Fine often reduced to $150</li>
              <li>But who can afford this?</li>
            </ul>
          </div>
          <div className="rounded-xl border border-green-200 bg-green-50 p-6">
            <p className="font-semibold text-green-800">With FightMyTicket</p>
            <p className="mt-2 text-3xl font-bold text-green-700">$29</p>
            <ul className="mt-4 space-y-2 text-sm text-green-700">
              <li>Attorney-quality court letter</li>
              <li>Hearing script for the judge</li>
              <li>Money-back if fine not reduced</li>
            </ul>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="mt-20">
        <h2 className="text-center text-2xl font-bold text-gray-900">How it works</h2>
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-4">
          {[
            { step: "1", title: "Enter your ticket", desc: "State, violation type, and circumstances — takes 2 minutes" },
            { step: "2", title: "Get free analysis", desc: "AI identifies your strongest defenses with real statute citations" },
            { step: "3", title: "Get your documents", desc: "Pay $29 for a print-ready court letter and hearing script" },
            { step: "4", title: "Mail it or say it", desc: "Send the letter to the court or use the script at your hearing" },
          ].map(item => (
            <div key={item.step} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                {item.step}
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">{item.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Trust signals */}
      <div className="mt-20 rounded-xl bg-gray-50 p-8">
        <div className="grid grid-cols-1 gap-6 text-center md:grid-cols-3">
          <div>
            <p className="text-3xl font-bold text-gray-900">$0</p>
            <p className="mt-1 text-gray-600">Free strategy analysis — no credit card</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900">100%</p>
            <p className="mt-1 text-gray-600">Money back if your fine isn&apos;t reduced</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900">5 states</p>
            <p className="mt-1 text-gray-600">TX, CA, FL, NY, IL — more coming soon</p>
          </div>
        </div>
      </div>

      {/* Founder story */}
      <div className="mt-20 rounded-xl border border-gray-200 bg-white p-8">
        <blockquote className="text-lg text-gray-700">
          &quot;I got two traffic tickets — $1,500 and $700. I paid $1,000 in attorney fees
          and got them reduced to $650 total. I was lucky I could afford that attorney.
          Most people can&apos;t. I built FightMyTicket so everyone gets the same shot.&quot;
        </blockquote>
        <p className="mt-4 font-semibold text-gray-900">— Founder, FightMyTicket</p>
      </div>

      {/* Final CTA */}
      <div className="mt-16 text-center">
        <Link
          href="/ticket/new"
          className="inline-block rounded-lg bg-blue-600 px-8 py-4 text-lg font-semibold text-white hover:bg-blue-700"
        >
          Analyze My Ticket Free →
        </Link>
      </div>
    </div>
  );
}
