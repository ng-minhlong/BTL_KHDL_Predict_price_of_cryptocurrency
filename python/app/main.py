import gzip
import json
import os
import pickle
from functools import lru_cache
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
import sklearn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "crypto_ohlcv.csv"
METRICS_PATH = BASE_DIR / "artifacts" / "model_metrics.json"
MODELS_PATH = BASE_DIR / "artifacts" / "models.pkl.gz"

app = FastAPI(title="QuantCrypto Research Lab API", version="1.0.0")

cors_origins = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", "http://localhost:3028").split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    symbol: str = Field(default="BTC")
    model_id: str = Field(default="M3")
    horizon_days: int = Field(default=7, ge=1, le=30)
    window_days: int = Field(default=180, ge=30, le=730)


def build_forecast_features(history: list[float], feature_cols: list[str]) -> np.ndarray:
    """Build a feature row from observations available at the forecast origin."""
    close = pd.Series(history, dtype="float64")
    row = {}
    for lag in range(1, 15):
        row[f"lag_{lag}"] = float(close.iloc[-lag])
    for window in (7, 14, 20, 30):
        row[f"sma_{window}"] = float(close.tail(window).mean())
    for span in (7, 14):
        row[f"ema_{span}"] = float(close.ewm(span=span, adjust=False).mean().iloc[-1])
    delta = close.diff()
    gain = delta.clip(lower=0).rolling(14).mean().iloc[-1]
    loss = (-delta.clip(upper=0)).rolling(14).mean().iloc[-1]
    row["rsi_14"] = float(100 - 100 / (1 + gain / loss)) if loss and pd.notna(loss) else 50.0
    std_20 = close.rolling(20).std().iloc[-1]
    row["bb_width"] = float(4 * std_20 / row["sma_20"]) if row["sma_20"] else 0.0
    log_returns = np.log(close / close.shift(1))
    row["log_return"] = float(log_returns.iloc[-1]) if pd.notna(log_returns.iloc[-1]) else 0.0
    row["volatility_30d"] = float(log_returns.tail(30).std() * np.sqrt(365))
    values = np.asarray([row[col] for col in feature_cols], dtype="float64").reshape(1, -1)
    if not np.isfinite(values).all():
        raise HTTPException(status_code=422, detail="Insufficient finite history for forecast features.")
    return values


def load_data() -> pd.DataFrame:
    if not DATA_PATH.exists():
        raise HTTPException(status_code=503, detail="Dataset not prepared yet. Run ingest_and_train.py.")
    return pd.read_csv(DATA_PATH)


@lru_cache(maxsize=1)
def load_metrics() -> dict:
    if not METRICS_PATH.exists():
        raise HTTPException(status_code=503, detail="Model metrics not found.")
    with open(METRICS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


@lru_cache(maxsize=1)
def load_models_bundle() -> dict:
    if not MODELS_PATH.exists():
        raise HTTPException(status_code=503, detail="Trained models not found.")
    try:
        with gzip.open(MODELS_PATH, "rb") as f:
            bundle = pickle.load(f)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Compressed model artifact could not be loaded with scikit-learn {sklearn.__version__}. Ensure this runtime matches the training version (1.9.1) and deploy the matching bundle.",
        ) from exc
    artifact_version = bundle.get("sklearn_version")
    if artifact_version and artifact_version != sklearn.__version__:
        raise HTTPException(
            status_code=503,
            detail=f"Model artifact uses scikit-learn {artifact_version}, but API runtime uses {sklearn.__version__}. Rebuild/redeploy the artifact with matching dependencies.",
        )
    return bundle


@app.get("/health")
def health():
    return {
        "status": "ok",
        "dataset_loaded": DATA_PATH.exists(),
        "models_trained": MODELS_PATH.exists() and METRICS_PATH.exists(),
        "runtime_sklearn_version": sklearn.__version__,
        "model_artifact": MODELS_PATH.name,
        "model_artifact_bytes": MODELS_PATH.stat().st_size if MODELS_PATH.exists() else 0,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/overview")
def get_overview():
    df = load_data()
    latest_date = df["Date"].max()
    symbols = df["Symbol"].unique().tolist()

    market_signals = []
    total_mcap = 0.0
    changes = []
    best_coin = None
    best_change = -999.0

    for sym in symbols:
        sub = df[df["Symbol"] == sym].sort_values("Date")
        if len(sub) < 2:
            continue
        last = sub.iloc[-1]
        prev = sub.iloc[-2]
        price = float(last["Close"])
        prev_price = float(prev["Close"])
        chg = ((price - prev_price) / prev_price * 100) if prev_price else 0.0
        vol = float(last["Volume"]) * price if "Volume" in last else 0.0
        mcap = float(last["MarketCap"]) if pd.notna(last["MarketCap"]) else 0.0
        total_mcap += mcap
        changes.append(chg)

        sma7 = float(last["sma_7"]) if pd.notna(last["sma_7"]) else price
        trend_pct = ((price - sma7) / sma7 * 100) if sma7 else 0.0
        trend = "Bullish" if trend_pct >= 0 else "Bearish"

        if chg > best_change:
            best_change = chg
            best_coin = {"symbol": sym, "name": str(last["Name"]), "price": round(price, 4), "change_24h": round(chg, 2)}

        market_signals.append({
            "symbol": sym,
            "name": str(last["Name"]),
            "price": round(price, 4),
            "change_24h": round(chg, 2),
            "market_cap": round(mcap, 2),
            "volume_24h": round(vol, 2),
            "trend": trend,
            "trend_pct": round(trend_pct, 2),
        })

    market_signals.sort(key=lambda x: x["market_cap"], reverse=True)

    # Normalized Base-100 index for top 4 assets over last 90 days
    index_coins = ["BTC", "ETH", "SOL", "BNB"]
    index_map = {}
    for sym in index_coins:
        sub = df[df["Symbol"] == sym].sort_values("Date").tail(90)
        if sub.empty:
            continue
        base = float(sub.iloc[0]["Close"]) or 1.0
        for _, row in sub.iterrows():
            d = str(row["Date"])
            index_map.setdefault(d, {"date": d})[sym] = round(float(row["Close"]) / base * 100, 2)

    index_series = sorted(index_map.values(), key=lambda x: x["date"])

    avg_ret = float(np.mean(changes)) if changes else 0.0
    std_ret = float(np.std(changes)) if changes else 0.0

    return {
        "latest_date": latest_date,
        "kpis": {
            "total_assets": len(symbols),
            "total_market_cap": round(total_mcap, 2),
            "avg_daily_return": round(avg_ret, 2),
            "return_std": round(std_ret, 2),
            "best_performer": best_coin,
        },
        "index_series": index_series,
        "market_signals": market_signals,
    }


@app.get("/api/coins")
def get_coins():
    df = load_data()
    coins = []
    for sym, sub in df.groupby("Symbol"):
        sub = sub.sort_values("Date")
        last = sub.iloc[-1]
        prev = sub.iloc[-2] if len(sub) >= 2 else last
        price = float(last["Close"])
        prev_price = float(prev["Close"])
        chg = ((price - prev_price) / prev_price * 100) if prev_price else 0.0
        coins.append({
            "symbol": sym,
            "name": str(last["Name"]),
            "price": round(price, 4),
            "change_24h": round(chg, 2),
        })
    return {"coins": sorted(coins, key=lambda x: x["symbol"])}


@app.get("/api/coins/{symbol}/history")
def get_coin_history(symbol: str, days: int = Query(default=90, ge=7, le=365)):
    df = load_data()
    sub = df[df["Symbol"] == symbol.upper()].sort_values("Date")
    if sub.empty:
        raise HTTPException(status_code=404, detail=f"Symbol {symbol} not found")

    tail = sub.tail(days).copy()
    last = tail.iloc[-1]
    prev = tail.iloc[-2] if len(tail) >= 2 else last
    price = float(last["Close"])
    prev_price = float(prev["Close"])
    chg = ((price - prev_price) / prev_price * 100) if prev_price else 0.0

    series = [
        {
            "date": str(r["Date"]),
            "close": round(float(r["Close"]), 4),
            "sma_20": round(float(r["sma_20"]), 4) if pd.notna(r["sma_20"]) else None,
            "volume": round(float(r["Volume"]), 2) if pd.notna(r["Volume"]) else 0.0,
            "log_return_pct": round(float(r["log_return"]) * 100, 2) if pd.notna(r["log_return"]) else 0.0,
        }
        for _, r in tail.iterrows()
    ]

    closes = tail["Close"].dropna()
    rets = tail["log_return"].dropna()
    ann_vol = float(rets.std() * np.sqrt(365) * 100) if len(rets) > 1 else 0.0
    sharpe = float((rets.mean() * 365) / (rets.std() * np.sqrt(365))) if len(rets) > 1 and rets.std() > 0 else 0.0
    cummax = closes.cummax()
    max_dd = float(((closes - cummax) / cummax).min() * 100) if len(closes) > 0 else 0.0
    atr_14 = float((tail["High"] - tail["Low"]).tail(14).mean()) if "High" in tail and "Low" in tail else 0.0

    return {
        "symbol": symbol.upper(),
        "name": str(last["Name"]),
        "price": round(price, 4),
        "change_24h": round(chg, 2),
        "series": series,
        "stats": {
            "mean": round(float(closes.mean()), 2),
            "median": round(float(closes.median()), 2),
            "std": round(float(closes.std()), 2),
            "low": round(float(closes.min()), 2),
            "high": round(float(closes.max()), 2),
            "skewness": round(float(closes.skew()), 2) if len(closes) > 2 else 0.0,
        },
        "risk": {
            "annualized_volatility_pct": round(ann_vol, 2),
            "atr_14": round(atr_14, 2),
            "sharpe_ratio": round(sharpe, 2),
            "max_drawdown_pct": round(max_dd, 2),
        },
    }


@app.get("/api/models/performance")
def get_model_performance(symbol: str = Query(default="BTC")):
    metrics = load_metrics()
    symbol = symbol.upper()
    if symbol not in metrics.get("by_symbol", {}):
        raise HTTPException(status_code=404, detail=f"No trained model metrics for {symbol}")
    return metrics["by_symbol"][symbol]


@app.post("/api/predict")
def predict_price(req: PredictRequest):
    df = load_data()
    metrics = load_metrics()
    bundle = load_models_bundle()

    sym = req.symbol.upper()
    sub = df[df["Symbol"] == sym].sort_values("Date").reset_index(drop=True)
    if sub.empty:
        raise HTTPException(status_code=404, detail=f"Symbol {sym} not found")

    symbol_metrics = metrics.get("by_symbol", {}).get(sym)
    symbol_bundle = bundle.get("models_by_symbol", {}).get(sym)
    if not symbol_metrics or not symbol_bundle:
        raise HTTPException(status_code=404, detail=f"No trained prediction model is available for {sym}")
    feature_cols = symbol_bundle["feature_cols"]
    # The newest row has no future target by definition; retain it if features are complete.
    sub = sub.dropna(subset=feature_cols).reset_index(drop=True)
    scaler = symbol_bundle["scaler"]
    models = symbol_bundle["models"]

    model_info = next((m for m in symbol_metrics["models"] if m["id"] == req.model_id), None)
    if not model_info:
        raise HTTPException(status_code=400, detail=f"Unknown model_id {req.model_id}")

    latest_row = sub.iloc[-1]
    latest_close = float(latest_row["Close"])
    latest_date = datetime.strptime(str(latest_row["Date"]), "%Y-%m-%d")

    # Recursive multi-step forecast
    history_closes = sub["Close"].tolist()
    schedule = []
    for step in range(1, req.horizon_days + 1):
        if req.model_id == "M1" or req.model_id not in models:
            pred_price = history_closes[-1]
        else:
            current_row = build_forecast_features(history_closes, feature_cols)
            scaled = scaler.transform(current_row)
            pred_price = float(models[req.model_id].predict(scaled)[0])

        prev_p = history_closes[-1]
        daily_chg = ((pred_price - prev_p) / prev_p * 100) if prev_p else 0.0
        f_date = (latest_date + timedelta(days=step)).strftime("%Y-%m-%d")
        schedule.append({
            "date": f_date,
            "predicted_price": round(pred_price, 4),
            "expected_daily_change_pct": round(daily_chg, 2),
        })
        history_closes.append(pred_price)

    predicted_target = schedule[-1]["predicted_price"]
    expected_change_pct = ((predicted_target - latest_close) / latest_close * 100) if latest_close else 0.0

    hist_tail = sub.tail(30)
    chart_series = [
        {"date": str(r["Date"]), "actual": round(float(r["Close"]), 4), "forecast": None}
        for _, r in hist_tail.iterrows()
    ]
    for s in schedule:
        chart_series.append({"date": s["date"], "actual": None, "forecast": s["predicted_price"]})

    return {
        "symbol": sym,
        "name": str(latest_row["Name"]),
        "model_id": req.model_id,
        "model_name": model_info["name"],
        "horizon_days": req.horizon_days,
        "latest_observed": round(latest_close, 4),
        "predicted_target": predicted_target,
        "expected_change_pct": round(expected_change_pct, 2),
        "direction": "Bullish" if expected_change_pct >= 0 else "Bearish",
        "series": chart_series,
        "schedule": schedule,
    }


@app.get("/api/historical")
def get_historical(
    symbol: str = Query(default="ALL"),
    start_date: Optional[str] = Query(default=None),
    end_date: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=8, ge=1, le=100),
):
    df = load_data()
    if symbol.upper() != "ALL":
        df = df[df["Symbol"] == symbol.upper()]
    if start_date:
        df = df[df["Date"] >= start_date]
    if end_date:
        df = df[df["Date"] <= end_date]

    df = df.sort_values(["Date", "MarketCap"], ascending=[False, False])
    total = len(df)
    total_pages = max(1, (total + limit - 1) // limit)
    start_idx = (page - 1) * limit
    page_df = df.iloc[start_idx : start_idx + limit]

    records = [
        {
            "date": str(r["Date"]),
            "symbol": str(r["Symbol"]),
            "name": str(r["Name"]),
            "open": round(float(r["Open"]), 4),
            "high": round(float(r["High"]), 4),
            "low": round(float(r["Low"]), 4),
            "close": round(float(r["Close"]), 4),
            "volume": round(float(r["Volume"]), 2),
            "market_cap": round(float(r["MarketCap"]), 2) if pd.notna(r["MarketCap"]) else 0.0,
        }
        for _, r in page_df.iterrows()
    ]

    return {
        "records": records,
        "total": total,
        "page": page,
        "total_pages": total_pages,
    }
