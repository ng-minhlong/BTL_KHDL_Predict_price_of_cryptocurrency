const API_BASE =
  process.env.NEXT_PUBLIC_PYTHON_API_BASE_URL ||
  process.env.PYTHON_API_BASE_URL ||
  "http://localhost:8000";

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      throw new Error(`API ${res.status}: ${errText}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export interface OverviewResponse {
  latest_date: string;
  kpis: {
    total_assets: number;
    total_market_cap: number;
    avg_daily_return: number;
    return_std: number;
    best_performer: {
      symbol: string;
      name: string;
      price: number;
      change_24h: number;
    } | null;
  };
  index_series: Array<{ date: string; BTC?: number; ETH?: number; SOL?: number; BNB?: number }>;
  market_signals: Array<{
    symbol: string;
    name: string;
    price: number;
    change_24h: number;
    market_cap: number;
    volume_24h: number;
    trend: "Bullish" | "Bearish";
    trend_pct: number;
  }>;
}

export interface CoinHistoryResponse {
  symbol: string;
  name: string;
  price: number;
  change_24h: number;
  series: Array<{
    date: string;
    close: number;
    sma_20: number | null;
    volume: number;
    log_return_pct: number;
  }>;
  stats: {
    mean: number;
    median: number;
    std: number;
    low: number;
    high: number;
    skewness: number;
  };
  risk: {
    annualized_volatility_pct: number;
    atr_14: number;
    sharpe_ratio: number;
    max_drawdown_pct: number;
  };
}

export interface ModelPerformanceResponse {
  symbol: string;
  best_model_id: string;
  models: Array<{
    id: string;
    name: string;
    category: string;
    status: string;
    mae: number;
    rmse: number;
    mape: number;
    r2: number;
    train_time_sec: number;
    inference_time_ms: number;
  }>;
  actual_vs_predicted: Array<{ date: string; actual: number; predicted: number }>;
  residuals: number[];
  ape_over_time: Array<{ date: string; ape: number }>;
}

export interface PredictResponse {
  symbol: string;
  name: string;
  model_id: string;
  model_name: string;
  horizon_days: number;
  latest_observed: number;
  predicted_target: number;
  expected_change_pct: number;
  direction: "Bullish" | "Bearish";
  series: Array<{ date: string; actual: number | null; forecast: number | null }>;
  schedule: Array<{
    date: string;
    predicted_price: number;
    expected_daily_change_pct: number;
  }>;
}

export interface HistoricalResponse {
  records: Array<{
    date: string;
    symbol: string;
    name: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    market_cap: number;
  }>;
  total: number;
  page: number;
  total_pages: number;
}
