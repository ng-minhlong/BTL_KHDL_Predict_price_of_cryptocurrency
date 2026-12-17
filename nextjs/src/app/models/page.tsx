"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Award } from "lucide-react";
import { fetchApi, ModelPerformanceResponse } from "@/lib/api";

export default function ModelsPage() {
  const [data, setData] = useState<ModelPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<ModelPerformanceResponse>("/api/models/performance")
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const residualBins = useMemo(() => {
    if (!data?.residuals?.length) return [];
    const min = Math.min(...data.residuals);
    const max = Math.max(...data.residuals);
    const bins = 10;
    const step = (max - min) / bins || 1;
    const counts = Array.from({ length: bins }, (_, i) => ({
      bin: `${Math.round(min + i * step)}`,
      count: 0,
    }));
    for (const r of data.residuals) {
      const idx = Math.min(bins - 1, Math.max(0, Math.floor((r - min) / step)));
      counts[idx].count += 1;
    }
    return counts;
  }, [data]);

  if (loading) return <div className="h-96 bg-white rounded-xl border border-[#e2e8f0] animate-pulse" />;
  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Failed to load model performance: {error}
      </div>
    );
  }

  const best = data.models[0];

  return (
    <div className="space-y-6">
      {/* Top Performing Model Banner */}
      {best && (
        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Top Performing Model: {best.name}</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[11px] font-medium">
                  Best Overall
                </span>
              </div>
              <p className="text-xs text-[#64748b] mt-0.5">
                Evaluated on chronological out-of-sample test split ({data.symbol}/USD, next-day close).
              </p>
              <div className="flex items-center gap-6 mt-3 text-xs">
                <div>
                  <span className="text-[#64748b] block">R² Score</span>
                  <span className="text-base font-bold text-[#059669] tabular-nums">{best.r2}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block">RMSE</span>
                  <span className="text-base font-bold tabular-nums">${best.rmse.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block">MAPE</span>
                  <span className="text-base font-bold tabular-nums">{best.mape}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cross-Model Error Metrics Table (10 Models) */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden">
        <div className="p-5 border-b border-[#e2e8f0]">
          <h3 className="text-base font-bold">Cross-Model Error Metrics (Test Set — 10 Models)</h3>
          <p className="text-xs text-[#64748b]">
            Lower MAE, RMSE, and MAPE indicate higher accuracy; higher R² indicates stronger variance explanation.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-[#64748b] border-b border-[#e2e8f0]">
              <tr>
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-5 py-3 font-medium">Algorithm</th>
                <th className="px-5 py-3 font-medium text-right">MAE (USD)</th>
                <th className="px-5 py-3 font-medium text-right">RMSE (USD)</th>
                <th className="px-5 py-3 font-medium text-right">MAPE (%)</th>
                <th className="px-5 py-3 font-medium text-right">R² Score</th>
                <th className="px-5 py-3 font-medium text-right">Train (s)</th>
                <th className="px-5 py-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {data.models.map((m) => (
                <tr key={m.id} className="hover:bg-[#f8fafc]">
                  <td className="px-5 py-3 font-mono text-[#64748b]">{m.id}</td>
                  <td className="px-5 py-3 font-medium text-[#0f172a]">{m.name}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">${m.mae.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">${m.rmse.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">{m.mape}%</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">{m.r2}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">{m.train_time_sec}s</td>
                  <td className="px-5 py-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        m.status === "Best Model"
                          ? "bg-emerald-50 text-[#059669]"
                          : "bg-[#f1f5f9] text-[#475569]"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
          <h3 className="text-sm font-bold">Model Comparison (RMSE vs. MAE)</h3>
          <p className="text-xs text-[#64748b] mb-3">Lower error bars indicate superior out-of-sample fit</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.models.slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="id" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip />
                <Bar dataKey="rmse" name="RMSE" fill="#1d4ed8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="mae" name="MAE" fill="#cbd5e1" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
          <h3 className="text-sm font-bold">Actual vs. Predicted Price (Best Model Test Set)</h3>
          <p className="text-xs text-[#64748b] mb-3">Trailing 40-day out-of-sample tracking accuracy</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.actual_vs_predicted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" hide />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} domain={["auto", "auto"]} />
                <Tooltip />
                <Line type="monotone" dataKey="actual" name="Actual" stroke="#0f172a" strokeWidth={2} dot={false} />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="Predicted"
                  stroke="#1d4ed8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
          <h3 className="text-sm font-bold">Residual Error Distribution</h3>
          <p className="text-xs text-[#64748b] mb-3">Distribution of (Actual − Predicted) on test set</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={residualBins}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="bin" tick={{ fontSize: 10, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip />
                <Bar dataKey="count" name="Count" fill="#4f6d9a" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5">
          <h3 className="text-sm font-bold">Absolute Percentage Error Over Time</h3>
          <p className="text-xs text-[#64748b] mb-3">Daily APE (%) across trailing 40 test sessions</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.ape_over_time}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" hide />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip />
                <Line type="monotone" dataKey="ape" name="APE (%)" stroke="#dc2626" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
