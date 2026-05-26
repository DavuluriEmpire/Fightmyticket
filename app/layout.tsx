import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FightMyTicket — Fight Your Traffic Ticket Without a $500 Attorney",
  description: "Get a professional court letter and hearing script for $29. AI-powered traffic ticket defense for people who can't afford an attorney.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white">
        <nav className="border-b border-gray-200 bg-white px-6 py-4">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <a href="/" className="text-xl font-bold text-gray-900">
              FightMyTicket
            </a>
            <p className="text-sm text-gray-500">Not a law firm · Self-help tool</p>
          </div>
        </nav>
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-gray-200 bg-gray-50 px-6 py-8 text-center text-sm text-gray-500">
          <p className="mx-auto max-w-2xl">
            FightMyTicket is not a law firm and does not provide legal advice. Documents generated
            are self-help templates for pro se representation in traffic court. For DUI, reckless
            driving, or any violation involving injury, please consult a licensed attorney.
          </p>
        </footer>
      </body>
    </html>
  );
}
