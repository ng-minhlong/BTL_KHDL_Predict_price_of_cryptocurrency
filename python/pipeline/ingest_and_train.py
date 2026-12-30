import json
import os
import pickle
import time
from pathlib import Path

import numpy as np
import pandas as pd
import sklearn
import yfinance as yf
from sklearn.ensemble import (
    ExtraTreesRegressor,
    HistGradientBoostingRegressor,
    RandomForestRegressor,
)
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import MinMaxScaler

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR.parent / "dataset" / "about_top_cryptocurrencies_1B_information.csv"
DATA_DIR = BASE_DIR / "data"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

TOP_SYMBOLS = [
    "BTC", "ETH", "BNB", "XRP", "SOL",
    "ADA", "DOGE", "AVAX", "DOT", "SHIB",
    "MATIC", "LTC", "LINK", "UNI", "ATOM",
]


def compute_rsi(series: pd.Series, period: int = 14) -> pd.Series:
    delta = series.diff()
    gain = delta.clip(lower=0).rolling(window=period).mean()
    loss = (-delta.clip(upper=0)).rolling(window=period).mean()
    rs = gain / loss.replace(0, np.nan)
    return 100 - (100 / (1 + rs))


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values("Date").copy()
    close = df["Close"]
    for lag in range(1, 15):
        df[f"lag_{lag}"] = close.shift(lag)
    df["sma_7"] = close.rolling(7).mean()
    df["sma_14"] = close.rolling(14).mean()
    df["sma_20"] = close.rolling(20).mean()
    df["sma_30"] = close.rolling(30).mean()
    df["ema_7"] = close.ewm(span=7, adjust=False).mean()
    df["ema_14"] = close.ewm(span=14, adjust=False).mean()
    df["rsi_14"] = compute_rsi(close, 14)
    std_20 = close.rolling(20).std()
    df["bb_width"] = (4 * std_20) / df["sma_20"].replace(0, np.nan)
    df["log_return"] = np.log(close / close.shift(1))
    df["volatility_30d"] = df["log_return"].rolling(30).std() * np.sqrt(365)
    df["target_next_close"] = close.shift(-1)
    return df


def fetch_and_prepare_data() -> pd.DataFrame:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    meta_df = pd.read_csv(DATASET_PATH, sep=";")
    meta_df["code"] = meta_df["code"].astype(str).str.strip()
    meta_map = meta_df.set_index("code").to_dict(orient="index")

    all_frames = []
    for sym in TOP_SYMBOLS:
        ticker = f"{sym}-USD"
        print(f"Fetching {ticker} from Yahoo Finance...")
        hist = yf.download(ticker, period="2y", interval="1d", progress=False)
        if hist.empty:
            print(f"  Warning: no data for {ticker}")
            continue
        if isinstance(hist.columns, pd.MultiIndex):
            hist.columns = hist.columns.get_level_values(0)
        hist = hist.reset_index()
        hist["Date"] = pd.to_datetime(hist["Date"]).dt.strftime("%Y-%m-%d")
        hist["Symbol"] = sym
        hist["Name"] = meta_map.get(sym, {}).get("name", sym)
        hist["MarketCap"] = float(meta_map.get(sym, {}).get("market_cap", 0) or 0)
        hist = engineer_features(hist)
        all_frames.append(hist)

    combined = pd.concat(all_frames, ignore_index=True)
    combined.to_csv(DATA_DIR / "crypto_ohlcv.csv", index=False)
    print(f"Saved {len(combined)} rows to {DATA_DIR / 'crypto_ohlcv.csv'}")
    return combined


def evaluate_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    mask = y_true != 0
    mape = float(np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100)
    r2 = float(r2_score(y_true, y_pred))
    return {"mae": round(mae, 4), "rmse": round(rmse, 4), "mape": round(mape, 4), "r2": round(r2, 4)}


def train_and_evaluate(df: pd.DataFrame) -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    feature_cols = [f"lag_{i}" for i in range(1, 15)] + [
        "sma_7", "sma_14", "sma_20", "sma_30",
        "ema_7", "ema_14", "rsi_14", "bb_width", "log_return", "volatility_30d",
    ]
    btc = df[df["Symbol"] == "BTC"].dropna(subset=feature_cols + ["target_next_close"]).sort_values("Date").reset_index(drop=True)
    X = btc[feature_cols].values
    y = btc["target_next_close"].values
    dates = btc["Date"].values

    train_end = int(len(btc) * 0.6)
    val_end = int(len(btc) * 0.8)
    X_fit, X_val, X_test = X[:train_end], X[train_end:val_end], X[val_end:]
    y_fit, y_val, y_test = y[:train_end], y[train_end:val_end], y[val_end:]
    scaler_search = MinMaxScaler().fit(X_fit)
    X_fit_scaled = scaler_search.transform(X_fit)
    X_val_scaled = scaler_search.transform(X_val)

    models_spec = [
        ("M1", "Persistence Baseline", None, "Baseline"),
        ("M2", "Linear Regression (OLS)", LinearRegression(), "Linear"),
        ("M3", "Ridge Regression (alpha=1.0)", Ridge(alpha=1.0), "Regularized"),
        ("M4", "Ridge Regression (validation tuned)", Ridge(alpha=0.01), "Tuned"),
        ("M5", "Lasso Regression (alpha=0.01)", Lasso(alpha=0.01, max_iter=5000), "Regularized"),
        ("M6", "Random Forest (100 trees)", RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1), "Ensemble"),
        ("M7", "Random Forest (validation tuned)", RandomForestRegressor(n_estimators=100, max_depth=8, min_samples_leaf=5, random_state=42, n_jobs=-1), "Tuned"),
        ("M8", "HistGradientBoosting Regressor", HistGradientBoostingRegressor(max_iter=150, learning_rate=0.05, random_state=42), "Boosting"),
        ("M9", "ExtraTrees Regressor (150 trees)", ExtraTreesRegressor(n_estimators=150, max_depth=12, random_state=42, n_jobs=-1), "Ensemble"),
        ("M10", "MLP Neural Network (64, 32)", MLPRegressor(hidden_layer_sizes=(64, 32), max_iter=500, random_state=42), "Neural Net"),
    ]

    # Validation is used for model selection; test is reserved for final reporting.
    validation_rows = []
    selected_specs = []
    for model_id, name, model, category in models_spec:
        started = time.perf_counter()
        if model_id == "M1":
            val_pred = btc["Close"].values[train_end:val_end]
        else:
            model.fit(X_fit_scaled, y_fit)
            val_pred = model.predict(X_val_scaled)
        validation_rows.append({"id": model_id, "rmse": evaluate_metrics(y_val, val_pred)["rmse"]})
        selected_specs.append((model_id, name, model, category, round(time.perf_counter() - started, 4)))
    best_model_id = min(validation_rows, key=lambda row: row["rmse"])["id"]

    # Refit scaler and all candidates on train+validation, then evaluate once on test.
    scaler = MinMaxScaler().fit(X[:val_end])
    X_trainval_scaled = scaler.transform(X[:val_end])
    X_test_scaled = scaler.transform(X[val_end:])
    results = []
    trained_models = {}
    predictions_by_id = {}
    dates_test = dates[val_end:]
    for model_id, name, model, category, _ in selected_specs:
        t0 = time.perf_counter()
        if model_id == "M1":
            y_pred = btc["Close"].values[val_end:]
            train_time = 0.0
            inf_ms = 0.0
        else:
            model.fit(X_trainval_scaled, y[:val_end])
            train_time = round(time.perf_counter() - t0, 4)
            t1 = time.perf_counter()
            y_pred = model.predict(X_test_scaled)
            inf_ms = round((time.perf_counter() - t1) * 1000, 2)
            trained_models[model_id] = model
        predictions_by_id[model_id] = y_pred
        m = evaluate_metrics(y_test, y_pred)
        m.update({"id": model_id, "name": name, "category": category, "train_time_sec": train_time, "inference_time_ms": inf_ms,
                  "validation_rmse": next(row["rmse"] for row in validation_rows if row["id"] == model_id)})
        results.append(m)
    best_preds = predictions_by_id[best_model_id]
    best_rmse = next(row["rmse"] for row in results if row["id"] == best_model_id)

    for r in results:
        r["status"] = "Best Model" if r["id"] == best_model_id else r["category"]

    # Build diagnostic series for the best model
    actual_vs_pred = [
        {"date": str(d), "actual": round(float(a), 2), "predicted": round(float(p), 2)}
        for d, a, p in zip(dates_test, y_test, best_preds)
    ]
    residuals = (y_test - best_preds).tolist()
    ape_over_time = [
        {
            "date": str(d),
            "ape": round(abs(float(a - p) / float(a)) * 100, 2) if a != 0 else 0.0,
        }
        for d, a, p in zip(dates_test, y_test, best_preds)
    ]

    payload = {
        "symbol": "BTC",
        "best_model_id": best_model_id,
        "selection_metric": "validation RMSE",
        "split": {"train_rows": train_end, "validation_rows": val_end - train_end, "test_rows": len(btc) - val_end,
                  "train_end": str(dates[train_end - 1]), "validation_end": str(dates[val_end - 1]),
                  "test_start": str(dates[val_end]), "test_end": str(dates[-1])},
        "feature_cols": feature_cols,
        "models": sorted(results, key=lambda x: x["rmse"]),
        "actual_vs_predicted": actual_vs_pred,
        "residuals": [round(float(x), 2) for x in residuals],
        "ape_over_time": ape_over_time,
    }

    with open(ARTIFACTS_DIR / "model_metrics.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    with open(ARTIFACTS_DIR / "models.pkl", "wb") as f:
        pickle.dump({"scaler": scaler, "models": trained_models, "feature_cols": feature_cols,
                     "sklearn_version": sklearn.__version__}, f)

    print(f"Trained 10 models. Selected on validation: {best_model_id}; test RMSE={best_rmse:.2f}")


if __name__ == "__main__":
    df = fetch_and_prepare_data()
    train_and_evaluate(df)
