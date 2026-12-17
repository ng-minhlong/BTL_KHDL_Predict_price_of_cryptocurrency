"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { fetchApi, CoinHistoryResponse } from "@/lib/api";

const SYMBOLS = ["BTC", "ETH", "BNB", "XRP", "SOL", "ADA", "DOGE", "AVAX", "DOT", "LTC", "LINK", "ATOM"];

export default function ExplorerPage() {
  const [symbol, setSymbol] = useState("BTC");
  const [data, setData] = useState<CoinHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchApi<CoinHistoryResponse>(`/api/coins/${symbol}/history?days=90`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [symbol]);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#1d4ed8] text-white font-bold text-xs flex items-center justify-center">
            {symbol}
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="text-lg font-bold">{data?.name || symbol}</h2>
              <span className="text-xs text-[#64748b]">{symbol} / USD</span>
            </div>
            {data && (
              <div className="flex items-baseline gap-2 text-sm tabular-nums">
                <span className="font-bold">${data.price.toLocaleString()}</span>
                <span className={data.change_24h >= 0 ? "text-[#059669]" : "text-[#dc2626]"}>
                  {data.change_24h >= 0 ? "+" : ""}
                  {data.change_24h}% (24h)
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs text-[#64748b]" htmlFor="asset-select">
            Select Asset
          </label>
          <select
            id="asset-select"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white font-medium"
          >
            {SYMBOLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <Link
            href={`/predict?symbol=${symbol}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-medium"
          >
            <TrendingUp className="w-3.5 h-3.5" /> Run Price Forecast
          </Link>
        </div>
      </div>

      {loading && <div className="h-80 bg-white rounded-xl border border-[#e2e8f0] animate-pulse" />}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {data && !loading && (
        <>
          {/* Historical Closing Price (90D) */}
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
            <div className="mb-4">
              <h3 className="text-base font-bold">Historical Closing Price (90D)</h3>
              <p className="text-xs text-[#64748b]">Daily USD close with 20-day simple moving average (SMA-20)</p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} minTickGap={20} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} domain={["auto", "auto"]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="close" name="Close" stroke="#1d4ed8" strokeWidth={2} dot={false} />
                  <Line
                    type="monotone"
                    dataKey="sma_20"
                    name="SMA-20"
                    stroke="#d97706"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Returns & Volume */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
              <h3 className="text-sm font-bold">Daily Percentage Returns</h3>
              <p className="text-xs text-[#64748b] mb-3">Positive (green) vs. negative (red) daily log returns</p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.series.slice(-30)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="date" hide />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip />
                    <Bar dataKey="log_return_pct" name="Return (%)">
                      {data.series.slice(-30).map((entry, idx) => (
                        <Cell key={idx} fill={entry.log_return_pct >= 0 ? "#059669" : "#dc2626"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
              <h3 className="text-sm font-bold">24h Trading Volume</h3>
              <p className="text-xs text-[#64748b] mb-3">Spot exchange liquidity across trailing 30 sessions</p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.series.slice(-30)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="date" hide />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip />
                    <Bar dataKey="volume" name="Volume" fill="#4f6d9a" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Descriptive Stats & Risk */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
              <h3 className="text-sm font-bold mb-3">Descriptive Statistics</h3>
              <div className="grid grid-cols-3 gap-3 text-xs">
                {[
                  { label: "Mean Price", val: `$${data.stats.mean.toLocaleString()}` },
                  { label: "Median Price", val: `$${data.stats.median.toLocaleString()}` },
                  { label: "Std Deviation", val: `$${data.stats.std.toLocaleString()}` },
                  { label: "90D Low", val: `$${data.stats.low.toLocaleString()}` },
                  { label: "90D High", val: `$${data.stats.high.toLocaleString()}` },
                  { label: "Skewness", val: `${data.stats.skewness}` },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
                    <div className="text-[#64748b] text-[11px]">{item.label}</div>
                    <div className="font-bold tabular-nums mt-1">{item.val}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
              <h3 className="text-sm font-bold mb-3">Volatility & Risk Indicators</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <div className="text-[#64748b] text-[11px]">Annualized Volatility</div>
                  <div className="font-bold tabular-nums mt-1">{data.risk.annualized_volatility_pct}%</div>
                </div>
                <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <div className="text-[#64748b] text-[11px]">ATR (14-Day)</div>
                  <div className="font-bold tabular-nums mt-1">${data.risk.atr_14.toLocaleString()}</div>
                </div>
                <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <div className="text-[#64748b] text-[11px]">Sharpe Ratio (90D)</div>
                  <div className="font-bold tabular-nums mt-1 text-[#059669]">{data.risk.sharpe_ratio}</div>
                </div>
                <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <div className="text-[#64748b] text-[11px]">Max Drawdown (90D)</div>
                  <div className="font-bold tabular-nums mt-1 text-[#dc2626]">{data.risk.max_drawdown_pct}%</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
