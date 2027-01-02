"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  SlidersHorizontal,
  TrendingUp,
  BarChart3,
  Database,
  Info,
  Search,
  Clock,
  Menu,
  X,
} from "lucide-react";
import { AskAiWidget } from "@/components/AskAiWidget";
import { QRCodeSVG } from "qrcode.react";

const NAV_ITEMS = [
  { href: "/home", label: "Overview", icon: LayoutGrid },
  { href: "/explorer", label: "Cryptocurrency Explorer", icon: SlidersHorizontal },
  { href: "/predict", label: "Price Prediction", icon: TrendingUp },
  { href: "/models", label: "Model Performance", icon: BarChart3 },
  { href: "/historical", label: "Historical Data", icon: Database },
  { href: "/about", label: "About Project", icon: Info },
];

const PAGE_TITLES: Record<string, { breadcrumb: string; title: string }> = {
  "/home": { breadcrumb: "Overview", title: "Market Overview" },
  "/explorer": { breadcrumb: "Cryptocurrency Explorer", title: "Cryptocurrency Explorer" },
  "/predict": { breadcrumb: "Price Prediction", title: "ML Price Prediction Workspace" },
  "/models": { breadcrumb: "Model Performance", title: "Model Evaluation & Benchmarking" },
  "/historical": { breadcrumb: "Historical Data", title: "Historical OHLCV Dataset Explorer" },
  "/about": { breadcrumb: "About Project", title: "Research Methodology & Dataset" },
};

const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (AUTH_ROUTES.some((r) => pathname.startsWith(r))) {
    return <div className="min-h-screen bg-[#f8fafc]">{children}</div>;
  }

  if (pathname === "/") {
    return <>{children}</>;
  }

  const meta = PAGE_TITLES[pathname] || { breadcrumb: "Dashboard", title: "QuantCrypto" };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-[#0f172a]">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-[#e2e8f0] flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-4 py-5 border-b border-[#e2e8f0]/60">
            <Link href="/home" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1d4ed8] flex items-center justify-center text-white">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight text-[#0f172a]">QuantCrypto</div>
                <div className="text-[11px] text-[#64748b] leading-tight">Research Lab</div>
              </div>
            </Link>
            <button
              className="lg:hidden p-1 text-[#64748b]"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]"
                      : "text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Quick links: three compact QR codes stay visible without sidebar scrolling. */}
        <div className="px-3 pb-3 pt-2">
          <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748b]">
            Project links
          </div>
          <div className="space-y-2">
            {[
              { label: "Live website", url: "https://khdl-group39.vercel.app/", hint: "Open app" },
              { label: "Source code", url: "https://github.com/ng-minhlong/BTL_KHDL_Predict_price_of_cryptocurrency", hint: "GitHub repo" },
              { label: "Demo video", url: "https://drive.google.com/drive/folders/1uq3TjXOmL2aj4aDD4ZymOeE21vT5oiaz?usp=sharing", hint: "Google Drive" },
            ].map((item) => (
              <a key={item.label} href={item.url} target="_blank" rel="noreferrer"
                className="flex items-center gap-2.5 rounded-lg border border-[#e2e8f0] bg-white p-1.5 transition-colors hover:border-[#bfdbfe] hover:bg-[#f8fafc]"
                aria-label={`${item.label}: ${item.url}`}>
                <span className="shrink-0 rounded-md bg-white p-0.5">
                  <QRCodeSVG value={item.url} size={54} level="M" includeMargin={false} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-semibold text-[#0f172a]">{item.label}</span>
                  <span className="block text-[10px] text-[#64748b]">{item.hint}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-[#e2e8f0] px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-1.5 rounded-md border border-[#e2e8f0] text-[#475569]"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-[#64748b] truncate">
                QuantCrypto / <span className="text-[#1d4ed8] font-medium">{meta.breadcrumb}</span>
              </div>
              <h1 className="text-lg font-bold text-[#0f172a] truncate">{meta.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-xs text-[#64748b] w-56">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Search BTC, ETH, SOL...</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e2e8f0] bg-white text-xs text-[#475569]">
              <Clock className="w-3.5 h-3.5 text-[#64748b]" />
              <span>Daily UTC</span>
            </div>
            <Link
              href="/login"
              className="w-8 h-8 rounded-full bg-[#1d4ed8] text-white text-xs font-bold flex items-center justify-center hover:bg-[#1e40af] transition-colors"
              title="Account / Sign In"
            >
              ER
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
      <AskAiWidget />
    </div>
  );
}



