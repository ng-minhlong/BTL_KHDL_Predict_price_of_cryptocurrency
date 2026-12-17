import React from "react";
import { ExternalLink, Database, Sigma, Cpu, CheckSquare } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      {/* Project Objective */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-bold">Project Objective</h2>
          <a
            href="https://www.kaggle.com/datasets/vbmokin/forecasting-top-cryptocurrencies/data"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-medium w-fit"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Kaggle Dataset
          </a>
        </div>
        <p className="text-sm text-[#475569] leading-relaxed">
          QuantCrypto Lab is a financial data science platform built to forecast short- and medium-horizon prices (1D,
          7D, and 30D) for top-capitalization cryptocurrencies using classical statistical baselines, regularized linear
          models, ensemble trees, gradient boosting, and neural networks.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div className="text-[11px] text-[#64748b]">Dataset Author</div>
            <div className="text-sm font-semibold mt-1">Vitalii Mokin (vbmokin) + Yahoo Finance</div>
          </div>
          <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div className="text-[11px] text-[#64748b]">Primary Schema</div>
            <div className="text-sm font-semibold mt-1">Date, OHLC, Volume, Market Cap</div>
          </div>
          <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
            <div className="text-[11px] text-[#64748b]">Validation Split</div>
            <div className="text-sm font-semibold mt-1">Chronological 80/20 Walk-Forward</div>
          </div>
        </div>
      </div>

      {/* 4 Methodology Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Database className="w-4 h-4 text-[#1d4ed8]" /> Data Preprocessing
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            Static metadata from the Kaggle CSV (83 top-cap cryptocurrencies) is aligned by symbol with 2-year daily
            OHLCV series from Yahoo Finance. Features are scaled with a fit-on-train MinMaxScaler to prevent look-ahead
            leakage.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Sigma className="w-4 h-4 text-[#1d4ed8]" /> Feature Engineering
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            Each asset row is enriched with lagged closing prices (t-1..t-14), 7/14/20/30-day SMA &amp; EMA, 14-day RSI,
            Bollinger Band width, daily log returns, and rolling 30-day annualized volatility.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Cpu className="w-4 h-4 text-[#1d4ed8]" /> Machine Learning Methodology
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            Ten distinct models are benchmarked side-by-side: Persistence Baseline, OLS Linear Regression, Ridge (α=1,
            α=10), Lasso (α=0.01), Random Forest (100 &amp; 200 trees), HistGradientBoosting, ExtraTrees, and a 2-layer
            MLP Neural Network.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <CheckSquare className="w-4 h-4 text-[#1d4ed8]" /> Model Evaluation Methodology
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            Models are scored strictly on out-of-sample chronological test splits using MAE, RMSE, MAPE, and R²,
            alongside residual error distributions and daily APE stability diagnostics.
          </p>
        </div>
      </div>
    </div>
  );
}
