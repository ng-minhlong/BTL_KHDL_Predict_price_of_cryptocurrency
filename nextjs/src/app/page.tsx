"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Coins, Landmark, Percent, TrendingUp, ArrowRight, Search } from "lucide-react";
import { fetchApi, OverviewResponse } from "@/lib/api";

const ASSET_COLORS: Record<string, string> = {
  BTC: "#1d4ed8",
  ETH: "#059669",
  SOL: "#d97706",
  BNB: "#64748b",
};

export default function OverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeAssets, setActiveAssets] = useState<string[]>(["BTC", "ETH", "SOL", "BNB"]);
  const [timeframe, setTimeframe] = useState<"30D" | "90D">("90D");
  const [search, setSearch] = useState("");
  const [trendFilter, setTrendFilter] = useState<"ALL" | "Bullish" | "Bearish">("ALL");

  useEffect(() => {
    fetchApi<OverviewResponse>("/api/overview")
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleAsset = (sym: string) => {
    setActiveAssets((prev) =>
      prev.includes(sym) ? (prev.length > 1 ? prev.filter((s) => s !== sym) : prev) : [...prev, sym]
    );
  };

  const chartData = useMemo(() => {
    if (!data) return [];
    const slice = timeframe === "30D" ? data.index_series.slice(-30) : data.index_series;
    return slice;
  }, [data, timeframe]);

  const filteredSignals = useMemo(() => {
    if (!data) return [];
    return data.market_signals.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.symbol.toLowerCase().includes(search.toLowerCase());
      const matchTrend = trendFilter === "ALL" || s.trend === trendFilter;
      return matchSearch && matchTrend;
    });
  }, [data, search, trendFilter]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-[#e2e8f0]" />
          ))}
        </div>
        <div className="h-80 bg-white rounded-xl border border-[#e2e8f0]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load market overview from Python API: {error || "Unknown error"}
      </div>
    );
  }

  const { kpis } = data;
  const formatCap = (v: number) =>
    v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${v.toLocaleString()}`;

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#64748b]">
            <span>Total Cryptocurrencies</span>
            <Coins className="w-4 h-4 text-[#1d4ed8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums">{kpis.total_assets}</span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#eff6ff] text-[#1d4ed8] font-medium">
              Active Models
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#64748b]">Top-cap digital assets in Kaggle corpus</div>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#64748b]">
            <span>Total Market Capitalization</span>
            <Landmark className="w-4 h-4 text-[#1d4ed8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums">{formatCap(kpis.total_market_cap)}</span>
          </div>
          <div className="mt-1 text-[11px] text-[#64748b]">Aggregate spot valuation (USD)</div>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#64748b]">
            <span>Average Daily Return</span>
            <Percent className="w-4 h-4 text-[#059669]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold tabular-nums ${
                kpis.avg_daily_return >= 0 ? "text-[#059669]" : "text-[#dc2626]"
              }`}
            >
              {kpis.avg_daily_return >= 0 ? "+" : ""}
              {kpis.avg_daily_return}%
            </span>
            <span className="text-xs text-[#64748b] tabular-nums">σ = {kpis.return_std}%</span>
          </div>
          <div className="mt-1 text-[11px] text-[#64748b]">Equal-weighted 24h cross-asset return</div>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#64748b]">
            <span>Best Performing Crypto</span>
            <TrendingUp className="w-4 h-4 text-[#059669]" />
          </div>
          {kpis.best_performer ? (
            <>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="text-xl font-bold truncate">
                  {kpis.best_performer.name}{" "}
                  <span className="text-xs font-normal text-[#64748b]">{kpis.best_performer.symbol}</span>
                </span>
                <span className="text-xs font-semibold text-[#059669] tabular-nums">
                  +{kpis.best_performer.change_24h}%
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[#64748b] tabular-nums">
                Spot ${kpis.best_performer.price.toLocaleString()}
              </div>
            </>
          ) : (
            <div className="mt-2 text-sm text-[#64748b]">N/A</div>
          )}
        </div>
      </div>

      {/* Normalized Multi-Asset Price Index */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#0f172a]">Normalized Multi-Asset Price Index</h2>
            <p className="text-xs text-[#64748b]">
              Compare indexed performance (Base 100) across leading cryptocurrencies.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              {["BTC", "ETH", "SOL", "BNB"].map((sym) => {
                const active = activeAssets.includes(sym);
                return (
                  <button
                    key={sym}
                    onClick={() => toggleAsset(sym)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                      active
                        ? "bg-[#eff6ff] border-[#1d4ed8] text-[#1d4ed8]"
                        : "bg-white border-[#e2e8f0] text-[#64748b]"
                    }`}
                  >
                    ● {sym}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center rounded-md border border-[#e2e8f0] overflow-hidden text-xs">
              {(["30D", "90D"] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 font-medium ${
                    timeframe === tf ? "bg-[#1d4ed8] text-white" : "bg-white text-[#64748b]"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} minTickGap={24} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} domain={["auto", "auto"]} />
              <Tooltip />
              {activeAssets.map((sym) => (
                <Line
                  key={sym}
                  type="monotone"
                  dataKey={sym}
                  stroke={ASSET_COLORS[sym]}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Market & Forecast Signals Table */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden">
        <div className="p-5 border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0f172a]">Cryptocurrency Market & Forecast Signals</h2>
            <p className="text-xs text-[#64748b]">Select any asset to open in Price Prediction.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter name or symbol..."
                className="pl-8 pr-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>
            <select
              value={trendFilter}
              onChange={(e) => setTrendFilter(e.target.value as "ALL" | "Bullish" | "Bearish")}
              className="px-2.5 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            >
              <option value="ALL">All Trends</option>
              <option value="Bullish">Bullish</option>
              <option value="Bearish">Bearish</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-[#64748b] border-b border-[#e2e8f0]">
              <tr>
                <th className="px-5 py-3 font-medium">Cryptocurrency</th>
                <th className="px-5 py-3 font-medium text-right">Price (USD)</th>
                <th className="px-5 py-3 font-medium text-right">24h Change</th>
                <th className="px-5 py-3 font-medium text-right">Market Cap</th>
                <th className="px-5 py-3 font-medium text-right">7D Signal</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {filteredSignals.map((coin) => (
                <tr key={coin.symbol} className="hover:bg-[#f8fafc]">
                  <td className="px-5 py-3 font-medium text-[#0f172a]">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#eff6ff] text-[#1d4ed8] text-[10px] font-bold flex items-center justify-center">
                        {coin.symbol.slice(0, 3)}
                      </span>
                      <span>{coin.name}</span>
                      <span className="text-[#64748b] font-normal">{coin.symbol}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">
                    ${coin.price.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-mono tabular-nums ${
                      coin.change_24h >= 0 ? "text-[#059669]" : "text-[#dc2626]"
                    }`}
                  >
                    {coin.change_24h >= 0 ? "+" : ""}
                    {coin.change_24h}%
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">
                    {formatCap(coin.market_cap)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        coin.trend === "Bullish"
                          ? "bg-emerald-50 text-[#059669]"
                          : "bg-red-50 text-[#dc2626]"
                      }`}
                    >
                      {coin.trend} {coin.trend_pct >= 0 ? "+" : ""}
                      {coin.trend_pct}%
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/predict?symbol=${coin.symbol}`}
                      className="inline-flex items-center gap-1 text-[#1d4ed8] hover:underline font-medium"
                    >
                      Forecast <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
