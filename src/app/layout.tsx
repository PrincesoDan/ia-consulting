import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DSAMM – AI Readiness",
  description: "Data Science Architecture Maturity Model: staged AI-readiness assessment tools.",
};

const NAV = [
  { href: "/check", label: "Self-check" },
  { href: "/discovery", label: "Discovery" },
  { href: "/deep-dive", label: "Deep-dive" },
  { href: "/library", label: "Question library" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NZ" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="no-print border-b border-border bg-surface">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="font-bold tracking-tight">
              DSAMM <span className="font-normal text-muted">· AI Readiness</span>
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="text-muted hover:text-foreground">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="no-print border-t border-border py-4 text-center text-xs text-muted">
          DSAMM MVP · ERA Group × University of Canterbury DATA605 · Your answers stay in this browser unless you export them.
        </footer>
      </body>
    </html>
  );
}
