import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "LoqopedPRO – rəqəmsal loqopedik qiymətləndirmə",
  description:
    "Nitq inkişafı, dislaliya, disleksiya, disqrafiya, diskalkuliya və fonematik qavrama üzrə kompleks rəqəmsal qiymətləndirmə və hesabat sistemi.",
};

const NAV = [
  { href: "/", label: "Panel" },
  { href: "/children", label: "Uşaqlar" },
  { href: "/assessments/new", label: "Yeni qiymətləndirmə" },
  { href: "/research", label: "Beynəlxalq təcrübə" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="az">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-lg text-white shadow">
                🗣️
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                Loqoped<span className="text-indigo-600">PRO</span>
              </span>
            </Link>
            <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="rounded-lg px-3 py-2 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="no-print mx-auto max-w-6xl px-4 pb-10 pt-4 text-center text-xs text-slate-400">
          LoqopedPRO © {new Date().getFullYear()} · Skrininq vasitəsidir, klinik diaqnoz əvəz etmir.
        </footer>
      </body>
    </html>
  );
}
