"use client";

import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Play } from "lucide-react";
import { fetchApi, PredictResponse } from "@/lib/api";

const MODELS = [
  { id: "M5", name: "Lasso Regression (alpha=0.01)" },
  { id: "M3", name: "Ridge Regression (alpha=1.0)" },
  { id: "M4", name: "Ridge Tuned (alpha=0.01)" },
  { id: "M2", name: "Linear Regression (OLS)" },
  { id: "M6", name: "Random Forest (100 trees)" },
  { id: "M7", name: "Random Forest Tuned (100 trees, depth 8)" },
  { id: "M8", name: "HistGradientBoosting" },
  { id: "M9", name: "ExtraTrees Regressor" },
  { id: "M10", name: "MLP Neural Network" },
  { id: "M1", name: "Persistence Baseline" },
];

const SYMBOLS = ["ADA", "ATOM", "AVAX", "BNB", "BTC", "DOGE", "DOT", "ETH", "LINK", "LTC", "SHIB", "SOL", "XRP"];

export default function PredictPage() {
  const [symbol, setSymbol] = useState("BTC");
  const [modelId, setModelId] = useState("M1");
  const [horizon, setHorizon] = useState<1 | 7 | 30>(7);
  const [windowDays, setWindowDays] = useState(180);
  const [data, setData] = useState<PredictResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runPredict = () => {
    setLoading(true);
    setError(null);
    fetchApi<PredictResponse>("/api/predict", {
      method: "POST",
      body: JSON.stringify({
        symbol,
        model_id: modelId,
        horizon_days: horizon,
        window_days: windowDays,
      }),
    })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    runPredict();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Config Panel */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-4 h-fit">
          <div>
            <h2 className="text-base font-bold">Forecast Configuration</h2>
            <p className="text-xs text-[#64748b]">Per-asset model, recursively extended to the selected horizon</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569]">Cryptocurrency</label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            >
              {SYMBOLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569]">Prediction Model</label>
            <select
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569]">Prediction Horizon</label>
            <div className="grid grid-cols-3 gap-2">
              {([1, 7, 30] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHorizon(h)}
                  className={`py-2 rounded-lg text-xs font-medium border ${
                    horizon === h
                      ? "bg-[#eff6ff] border-[#1d4ed8] text-[#1d4ed8]"
                      : "bg-white border-[#e2e8f0] text-[#475569]"
                  }`}
                >
                  {h} {h === 1 ? "Day" : "Days"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#475569]">Historical Training Window</label>
            <select
              value={windowDays}
              onChange={(e) => setWindowDays(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white"
            >
              <option value={90}>Trailing 90 Days</option>
              <option value={180}>Trailing 180 Days</option>
              <option value={365}>Trailing 365 Days</option>
            </select>
          </div>

          <button
            type="button"
            onClick={runPredict}
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Play className="w-3.5 h-3.5" /> {loading ? "Predicting..." : "Predict Price"}
          </button>
        </div>

        {/* Right KPIs + Chart */}
        <div className="lg:col-span-8 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">{error}</div>
          )}

          {data && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                  <div className="text-[11px] text-[#64748b]">Latest Observed</div>
                  <div className="text-base font-bold tabular-nums mt-1">
                    ${data.latest_observed.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                  <div className="text-[11px] text-[#64748b]">Predicted Target</div>
                  <div className="text-base font-bold text-[#1d4ed8] tabular-nums mt-1">
                    ${data.predicted_target.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                  <div className="text-[11px] text-[#64748b]">Expected Change</div>
                  <div
                    className={`text-base font-bold tabular-nums mt-1 ${
                      data.expected_change_pct >= 0 ? "text-[#059669]" : "text-[#dc2626]"
                    }`}
                  >
                    {data.expected_change_pct >= 0 ? "+" : ""}
                    {data.expected_change_pct}%
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                  <div className="text-[11px] text-[#64748b]">Direction</div>
                  <div className="mt-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                        data.direction === "Bullish"
                          ? "bg-emerald-50 text-[#059669]"
                          : "bg-red-50 text-[#dc2626]"
                      }`}
                    >
                      {data.direction}
                    </span>
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#e2e8f0] p-3">
                  <div className="text-[11px] text-[#64748b]">Horizon</div>
                  <div className="text-base font-bold tabular-nums mt-1">{data.horizon_days} Days</div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
                <h3 className="text-base font-bold">
                  {data.name} ({data.symbol}) — {data.horizon_days}-Day {data.model_name} Forecast
                </h3>
                <p className="text-xs text-[#64748b] mb-4">
                  Solid line: historical observed close · Dashed line: predicted trajectory
                </p>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.series}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} minTickGap={20} />
                      <YAxis tick={{ fontSize: 11, fill: "#64748b" }} domain={["auto", "auto"]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="actual" name="Actual" stroke="#0f172a" strokeWidth={2} dot={false} />
                      <Line
                        type="monotone"
                        dataKey="forecast"
                        name="Forecast"
                        stroke="#1d4ed8"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Forecast Schedule Table */}
      {data && (
        <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden">
          <div className="p-5 border-b border-[#e2e8f0] flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold">Forecast Schedule</h3>
              <p className="text-xs text-[#64748b]">Daily point forecasts and expected daily return</p>
            </div>
            <span className="px-2.5 py-1 rounded-md border border-[#e2e8f0] text-xs text-[#475569]">
              Model: {data.model_name}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-[#64748b] border-b border-[#e2e8f0]">
                <tr>
                  <th className="px-5 py-3 font-medium">Forecast Date</th>
                  <th className="px-5 py-3 font-medium text-right">Predicted Price</th>
                  <th className="px-5 py-3 font-medium text-right">Expected Daily Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {data.schedule.map((row) => (
                  <tr key={row.date} className="hover:bg-[#f8fafc]">
                    <td className="px-5 py-3 font-mono">{row.date}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-medium">
                      ${row.predicted_price.toLocaleString()}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-mono tabular-nums ${
                        row.expected_daily_change_pct >= 0 ? "text-[#059669]" : "text-[#dc2626]"
                      }`}
                    >
                      {row.expected_daily_change_pct >= 0 ? "+" : ""}
                      {row.expected_daily_change_pct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
