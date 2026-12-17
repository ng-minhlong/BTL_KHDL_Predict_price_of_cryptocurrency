"use client";

import React, { useEffect, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { fetchApi, HistoricalResponse } from "@/lib/api";

const SYMBOLS = ["ALL", "BTC", "ETH", "BNB", "XRP", "SOL", "ADA", "DOGE", "AVAX", "DOT", "LTC", "LINK", "ATOM"];

export default function HistoricalPage() {
  const [symbol, setSymbol] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<HistoricalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = (p = page) => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ symbol, page: String(p), limit: "8" });
    if (startDate) params.set("start_date", startDate);
    if (endDate) params.set("end_date", endDate);
    fetchApi<HistoricalResponse>(`/api/historical?${params.toString()}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, startDate, endDate, page]);

  const handleReset = () => {
    setSymbol("ALL");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const handleExportCsv = () => {
    if (!data?.records.length) return;
    const header = "Date,Symbol,Name,Open,High,Low,Close,Volume,MarketCap\n";
    const rows = data.records
      .map((r) => `${r.date},${r.symbol},${r.name},${r.open},${r.high},${r.low},${r.close},${r.volume},${r.market_cap}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `historical_${symbol.toLowerCase()}_page${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#64748b] block">Cryptocurrency</label>
            <select
              value={symbol}
              onChange={(e) => {
                setSymbol(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            >
              {SYMBOLS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All Cryptocurrencies" : s}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#64748b] block">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#64748b] block">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e2e8f0] text-xs font-medium text-[#475569] hover:bg-[#f8fafc]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">{error}</div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-[#64748b] border-b border-[#e2e8f0]">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Cryptocurrency</th>
                <th className="px-5 py-3 font-medium text-right">Open</th>
                <th className="px-5 py-3 font-medium text-right">High</th>
                <th className="px-5 py-3 font-medium text-right">Low</th>
                <th className="px-5 py-3 font-medium text-right">Close</th>
                <th className="px-5 py-3 font-medium text-right">Volume</th>
                <th className="px-5 py-3 font-medium text-right">Market Cap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748b]">
                    Loading historical records...
                  </td>
                </tr>
              ) : (
                data?.records.map((r, i) => (
                  <tr key={`${r.date}-${r.symbol}-${i}`} className="hover:bg-[#f8fafc]">
                    <td className="px-5 py-3 font-mono">{r.date}</td>
                    <td className="px-5 py-3 font-medium">
                      {r.name} <span className="text-[#64748b] font-normal">{r.symbol}</span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">${r.open.toLocaleString()}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">${r.high.toLocaleString()}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">${r.low.toLocaleString()}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-[#1d4ed8] font-medium">
                      ${r.close.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      ${(r.volume / 1e9).toFixed(2)}B
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      ${(r.market_cap / 1e9).toFixed(1)}B
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data && (
          <div className="px-5 py-3 border-t border-[#e2e8f0] flex items-center justify-between text-xs text-[#64748b]">
            <span>
              Showing {(data.page - 1) * 8 + 1}–{Math.min(data.page * 8, data.total)} of {data.total} records
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded border border-[#e2e8f0] disabled:opacity-50 hover:bg-[#f8fafc]"
              >
                Previous
              </button>
              <span className="font-mono">
                Page {data.page} / {data.total_pages}
              </span>
              <button
                type="button"
                disabled={page >= data.total_pages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-[#e2e8f0] disabled:opacity-50 hover:bg-[#f8fafc]"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
