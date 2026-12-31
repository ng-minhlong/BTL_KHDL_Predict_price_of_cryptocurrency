"""Train and evaluate an independent bundle for each cached cryptocurrency."""
import gzip
import json
import pickle
import time
from pathlib import Path

import numpy as np
import pandas as pd
import sklearn
from sklearn.ensemble import ExtraTreesRegressor, HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import MinMaxScaler

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "crypto_ohlcv.csv"
ARTIFACTS = ROOT / "artifacts"
FEATURES = [f"lag_{i}" for i in range(1, 15)] + ["sma_7", "sma_14", "sma_20", "sma_30", "ema_7", "ema_14", "rsi_14", "bb_width", "log_return", "volatility_30d"]


def score(y, pred):
    return {"mae": round(float(mean_absolute_error(y, pred)), 4), "rmse": round(float(np.sqrt(mean_squared_error(y, pred))), 4),
            "mape": round(float(np.mean(np.abs((y - pred) / y)) * 100), 4), "r2": round(float(r2_score(y, pred)), 4)}


def make_specs():
    return [
        ("M1", "Persistence Baseline", None, "Baseline"),
        ("M2", "Linear Regression (OLS)", LinearRegression(), "Linear"),
        ("M3", "Ridge Regression (alpha=1.0)", Ridge(alpha=1.0), "Regularized"),
        ("M4", "Ridge Regression (alpha=0.01)", Ridge(alpha=0.01), "Tuned"),
        ("M5", "Lasso Regression (alpha=0.01)", Lasso(alpha=0.01, max_iter=10000, tol=1e-3), "Regularized"),
        ("M6", "Random Forest (100 trees, depth 10)", RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1), "Ensemble"),
        ("M7", "Random Forest (100 trees, depth 8, leaf 5)", RandomForestRegressor(n_estimators=100, max_depth=8, min_samples_leaf=5, random_state=42, n_jobs=-1), "Tuned"),
        ("M8", "HistGradientBoosting Regressor", HistGradientBoostingRegressor(max_iter=150, learning_rate=0.05, random_state=42), "Boosting"),
        ("M9", "ExtraTrees Regressor (150 trees, depth 12)", ExtraTreesRegressor(n_estimators=150, max_depth=12, random_state=42, n_jobs=-1), "Ensemble"),
        ("M10", "MLP Neural Network (64, 32)", MLPRegressor(hidden_layer_sizes=(64, 32), max_iter=500, random_state=42), "Neural Net"),
    ]


def train_symbol(frame):
    frame = frame.sort_values("Date").dropna(subset=FEATURES + ["target_next_close"]).reset_index(drop=True)
    if len(frame) < 100:
        return None
    X = frame[FEATURES].to_numpy(float)
    y = frame["target_next_close"].to_numpy(float)
    n = len(frame)
    train_end, val_end = int(n * .6), int(n * .8)
    search_scaler = MinMaxScaler().fit(X[:train_end])
    Xtr, Xval = search_scaler.transform(X[:train_end]), search_scaler.transform(X[train_end:val_end])
    val_scores = {}
    for mid, _, model, _ in make_specs():
        pred = frame["Close"].to_numpy()[train_end:val_end] if mid == "M1" else model.fit(Xtr, y[:train_end]).predict(Xval)
        val_scores[mid] = score(y[train_end:val_end], pred)["rmse"]
    best_id = min(val_scores, key=val_scores.get)

    scaler = MinMaxScaler().fit(X[:val_end])
    Xfit, Xtest = scaler.transform(X[:val_end]), scaler.transform(X[val_end:])
    results, fitted, predictions = [], {}, {}
    for mid, name, model, category in make_specs():
        start = time.perf_counter()
        if mid == "M1":
            pred = frame["Close"].to_numpy()[val_end:]
            train_seconds = infer_ms = 0.0
        else:
            model.fit(Xfit, y[:val_end])
            train_seconds = round(time.perf_counter() - start, 4)
            infer_start = time.perf_counter()
            pred = model.predict(Xtest)
            infer_ms = round((time.perf_counter() - infer_start) * 1000, 2)
            fitted[mid] = model
        predictions[mid] = pred
        row = score(y[val_end:], pred)
        row.update({"id": mid, "name": name, "category": category, "status": "Best Model" if mid == best_id else category,
                    "train_time_sec": train_seconds, "inference_time_ms": infer_ms, "validation_rmse": round(val_scores[mid], 4)})
        results.append(row)
    best_pred = predictions[best_id]
    actual_pred = [{"date": str(d), "actual": round(float(a), 4), "predicted": round(float(p), 4)}
                   for d, a, p in zip(frame["Date"].to_numpy()[val_end:], y[val_end:], best_pred)]
    residuals = [round(float(a-p), 4) for a, p in zip(y[val_end:], best_pred)]
    return ({"symbol": str(frame.iloc[0]["Symbol"]), "best_model_id": best_id, "selection_metric": "validation RMSE",
             "split": {"train_rows": train_end, "validation_rows": val_end-train_end, "test_rows": n-val_end,
                       "train_end": str(frame.iloc[train_end-1]["Date"]), "validation_end": str(frame.iloc[val_end-1]["Date"]),
                       "test_start": str(frame.iloc[val_end]["Date"]), "test_end": str(frame.iloc[-1]["Date"])},
             "feature_cols": FEATURES, "models": sorted(results, key=lambda x: x["rmse"]), "actual_vs_predicted": actual_pred,
             "residuals": residuals, "ape_over_time": [{"date": r["date"], "ape": round(abs(r["actual"]-r["predicted"])/r["actual"]*100, 4) if r["actual"] else 0} for r in actual_pred]},
            {"scaler": scaler, "models": fitted, "feature_cols": FEATURES, "sklearn_version": sklearn.__version__})


def main():
    df = pd.read_csv(DATA_PATH)
    metrics_by_symbol, models_by_symbol = {}, {}
    for symbol, frame in df.groupby("Symbol", sort=True):
        print(f"Training {symbol} ({len(frame)} raw rows)...", flush=True)
        result = train_symbol(frame)
        if result:
            metrics_by_symbol[symbol], models_by_symbol[symbol] = result
            best = next(m for m in result[0]["models"] if m["id"] == result[0]["best_model_id"])
            print(f"  selected {best['id']} on validation; test RMSE={best['rmse']:.4f}", flush=True)
    if not metrics_by_symbol:
        raise RuntimeError("No symbol had enough valid rows for training.")
    bundle = {"models_by_symbol": models_by_symbol, "symbols": sorted(models_by_symbol), "sklearn_version": sklearn.__version__}
    raw_bundle = ARTIFACTS / "models.pkl"
    compressed_bundle = ARTIFACTS / "models.pkl.gz"
    raw_bundle.write_bytes(pickle.dumps(bundle))
    with raw_bundle.open("rb") as source, compressed_bundle.open("wb") as raw_target:
        with gzip.GzipFile(fileobj=raw_target, mode="wb", compresslevel=6, mtime=0) as target:
            while chunk := source.read(4 * 1024 * 1024):
                target.write(chunk)
    payload = dict(metrics_by_symbol.get("BTC", next(iter(metrics_by_symbol.values()))))
    payload["available_symbols"] = sorted(metrics_by_symbol)
    payload["by_symbol"] = metrics_by_symbol
    (ARTIFACTS / "model_metrics.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")
    summary = [{"symbol": s, "best_model_id": m["best_model_id"], "best_validation_rmse": next(x["validation_rmse"] for x in m["models"] if x["id"] == m["best_model_id"]),
                "test_rmse": next(x["rmse"] for x in m["models"] if x["id"] == m["best_model_id"]), "test_rows": m["split"]["test_rows"]} for s, m in metrics_by_symbol.items()]
    (ARTIFACTS / "multi_coin_training_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"Done: {len(models_by_symbol)} independently trained symbols.")


if __name__ == "__main__":
    main()
