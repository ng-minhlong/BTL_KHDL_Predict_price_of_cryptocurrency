"""Small chronological validation search for Ridge and Random Forest on BTC."""
import itertools
import json
import time
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import MinMaxScaler

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "crypto_ohlcv.csv"
OUT_PATH = BASE_DIR / "artifacts" / "tuning_report.json"
FEATURE_COLS = [f"lag_{i}" for i in range(1, 15)] + [
    "sma_7", "sma_14", "sma_20", "sma_30", "ema_7", "ema_14",
    "rsi_14", "bb_width", "log_return", "volatility_30d",
]


def metrics(actual: np.ndarray, predicted: np.ndarray) -> dict:
    return {
        "mae": round(float(mean_absolute_error(actual, predicted)), 4),
        "rmse": round(float(np.sqrt(mean_squared_error(actual, predicted))), 4),
        "mape_pct": round(float(np.mean(np.abs((actual - predicted) / actual)) * 100), 4),
        "r2": round(float(r2_score(actual, predicted)), 4),
    }


def main() -> None:
    df = pd.read_csv(DATA_PATH)
    btc = df[df["Symbol"] == "BTC"].sort_values("Date").dropna(
        subset=FEATURE_COLS + ["target_next_close"]
    ).reset_index(drop=True)
    X = btc[FEATURE_COLS].to_numpy(dtype=float)
    y = btc["target_next_close"].to_numpy(dtype=float)
    dates = btc["Date"].astype(str).to_numpy()
    train_end = int(len(btc) * 0.60)
    val_end = int(len(btc) * 0.80)
    if train_end < 100 or len(btc) - val_end < 30:
        raise ValueError("BTC history is too short for the configured chronological split.")

    scaler = MinMaxScaler().fit(X[:train_end])
    X_train = scaler.transform(X[:train_end])
    X_val = scaler.transform(X[train_end:val_end])
    y_train, y_val = y[:train_end], y[train_end:val_end]

    searches = []
    ridge_grid = [0.01, 0.1, 1.0, 10.0, 100.0]
    ridge_scores = []
    for alpha in ridge_grid:
        model = Ridge(alpha=alpha).fit(X_train, y_train)
        ridge_scores.append((metrics(y_val, model.predict(X_val))["rmse"], {"alpha": alpha}))
    score, params = min(ridge_scores, key=lambda item: item[0])
    searches.append({"model_family": "Ridge", "candidates": len(ridge_scores), "validation_best_rmse": score, "selected_params": params})

    forest_scores = []
    for trees, depth, leaf in itertools.product((100, 200), (8, 12, 16), (1, 3, 5)):
        candidate = RandomForestRegressor(
            n_estimators=trees, max_depth=depth, min_samples_leaf=leaf,
            random_state=42, n_jobs=-1,
        ).fit(X_train, y_train)
        forest_scores.append((
            metrics(y_val, candidate.predict(X_val))["rmse"],
            {"n_estimators": trees, "max_depth": depth, "min_samples_leaf": leaf},
        ))
    score, params = min(forest_scores, key=lambda item: item[0])
    searches.append({"model_family": "RandomForestRegressor", "candidates": len(forest_scores), "validation_best_rmse": score, "selected_params": params})

    split = val_end
    final_scaler = MinMaxScaler().fit(X[:split])
    X_fit = final_scaler.transform(X[:split])
    X_test = final_scaler.transform(X[split:])
    y_fit, y_test = y[:split], y[split:]
    test_results = []
    for search in searches:
        started = time.perf_counter()
        if search["model_family"] == "Ridge":
            model = Ridge(**search["selected_params"])
        else:
            model = RandomForestRegressor(**search["selected_params"], random_state=42, n_jobs=-1)
        model.fit(X_fit, y_fit)
        predicted = model.predict(X_test)
        test_results.append({
            "model_family": search["model_family"],
            "selected_params": search["selected_params"],
            "test_metrics": metrics(y_test, predicted),
            "fit_seconds": round(time.perf_counter() - started, 4),
        })

    payload = {
        "symbol": "BTC",
        "target": "Close_(t+1)",
        "feature_count": len(FEATURE_COLS),
        "split": {
            "train": {"rows": train_end, "start": dates[0], "end": dates[train_end - 1]},
            "validation": {"rows": val_end - train_end, "start": dates[train_end], "end": dates[val_end - 1]},
            "test": {"rows": len(btc) - val_end, "start": dates[val_end], "end": dates[-1]},
            "method": "chronological 60/20/20; scaler fitted only on fit segment",
        },
        "selection_metric": "validation RMSE",
        "searches": searches,
        "final_test_results": test_results,
        "note": "This is a separate tuning experiment. It does not overwrite model_metrics.json or the serving model bundle.",
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(json.dumps(payload, indent=2))


if __name__ == "__main__":
    main()
