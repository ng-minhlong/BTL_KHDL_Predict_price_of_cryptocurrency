"""Create reproducible profiling and residual analysis from repository artifacts."""
import json
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "crypto_ohlcv.csv"
METRICS = ROOT / "artifacts" / "model_metrics.json"
OUT = ROOT / "artifacts"


def main() -> None:
    df = pd.read_csv(DATA)
    metrics = json.loads(METRICS.read_text(encoding="utf-8"))
    duplicate_rows = int(df.duplicated(subset=["Symbol", "Date"]).sum())
    per_symbol = []
    for symbol, group in df.groupby("Symbol"):
        g = group.sort_values("Date")
        per_symbol.append({
            "symbol": symbol,
            "rows": int(len(g)),
            "start_date": str(g["Date"].min()),
            "end_date": str(g["Date"].max()),
            "missing_close": int(g["Close"].isna().sum()),
            "duplicate_symbol_date": int(g.duplicated(subset=["Symbol", "Date"]).sum()),
            "close_min": float(g["Close"].min()),
            "close_median": float(g["Close"].median()),
            "close_max": float(g["Close"].max()),
        })
    btc = df[df["Symbol"] == "BTC"].sort_values("Date")
    actual_pred = pd.DataFrame(metrics["actual_vs_predicted"])
    actual_pred["residual"] = actual_pred["actual"] - actual_pred["predicted"]
    actual_pred["ape_pct"] = np.where(actual_pred["actual"].ne(0), abs(actual_pred["residual"] / actual_pred["actual"]) * 100, np.nan)
    residual = actual_pred["residual"]
    ape = actual_pred["ape_pct"]
    abs_top = actual_pred.reindex(ape.nlargest(10).index).sort_values("ape_pct", ascending=False)
    summary = {
        "dataset": {
            "path": "python/data/crypto_ohlcv.csv",
            "rows": int(df.shape[0]),
            "columns": int(df.shape[1]),
            "symbols": int(df["Symbol"].nunique()),
            "columns_list": list(df.columns),
            "duplicate_symbol_date_rows": duplicate_rows,
            "close_missing_rows": int(df["Close"].isna().sum()),
            "date_start": str(df["Date"].min()),
            "date_end": str(df["Date"].max()),
            "source_note": "OHLCV cache from Yahoo Finance/yfinance; Kaggle source is static metadata and is not a price time series.",
        },
        "per_symbol": per_symbol,
        "btc_close": {
            "count": int(btc["Close"].count()), "mean": float(btc["Close"].mean()),
            "median": float(btc["Close"].median()), "std": float(btc["Close"].std()),
            "min": float(btc["Close"].min()), "max": float(btc["Close"].max()),
        },
        "evaluation": {
            "model_selected_on_validation": metrics["best_model_id"],
            "split": metrics["split"], "test_points": int(len(actual_pred)),
            "residual_definition": "actual - predicted",
            "residual_mean": float(residual.mean()), "residual_median": float(residual.median()),
            "residual_std": float(residual.std()), "residual_mae": float(abs(residual).mean()),
            "residual_rmse": float(np.sqrt(np.mean(residual**2))),
            "residual_positive_count": int((residual > 0).sum()),
            "residual_negative_count": int((residual < 0).sum()),
            "ape_mean_pct": float(ape.mean()), "ape_median_pct": float(ape.median()),
            "ape_p95_pct": float(ape.quantile(.95)), "top_ape_dates": abs_top.to_dict(orient="records"),
            "model_table": metrics["models"],
            "interpretation": "Residual > 0 means underprediction; residual < 0 means overprediction. This is a single chronological BTC holdout, not a trading backtest.",
        },
    }
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "eda_residual_report.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    actual_pred.to_csv(OUT / "btc_test_residuals.csv", index=False)
    pd.DataFrame(per_symbol).to_csv(OUT / "dataset_profile_by_symbol.csv", index=False)
    lines = [
        "# Dataset EDA and residual analysis", "", "Generated from the current cached data and current serving metrics.", "",
        "## Dataset profile", "",
        f"- Shape: {df.shape[0]:,} rows × {df.shape[1]} columns; {df['Symbol'].nunique()} symbols.",
        f"- Coverage: {df['Date'].min()} to {df['Date'].max()}.",
        f"- Duplicate (symbol, date) rows: {duplicate_rows}; missing Close rows: {int(df['Close'].isna().sum())}.",
        "- Source: Yahoo Finance through yfinance for OHLCV. Kaggle CSV is static metadata, not historical prices.",
        f"- BTC Close: mean ${btc['Close'].mean():,.2f}; median ${btc['Close'].median():,.2f}; std ${btc['Close'].std():,.2f}; range ${btc['Close'].min():,.2f}–${btc['Close'].max():,.2f}.",
        "", "## Test residuals", "",
        f"- Selected model: {metrics['best_model_id']} by validation RMSE; chronological split sizes: {metrics['split']}.",
        f"- Residual = actual − predicted; mean ${residual.mean():,.2f}, median ${residual.median():,.2f}, SD ${residual.std():,.2f}.",
        f"- Positive residuals (underprediction): {(residual > 0).sum()}; negative (overprediction): {(residual < 0).sum()}.",
        f"- APE mean {ape.mean():.3f}%; median {ape.median():.3f}%; 95th percentile {ape.quantile(.95):.3f}%.",
        "", "### Largest absolute percentage errors", "", "| Date | Actual | Predicted | Residual | APE |", "|---|---:|---:|---:|---:|",
    ]
    for row in abs_top.itertuples():
        lines.append(f"| {row.date} | ${row.actual:,.2f} | ${row.predicted:,.2f} | ${row.residual:,.2f} | {row.ape_pct:.2f}% |")
    lines += ["", "## Interpretation", "", "The residual series shows both overprediction and underprediction. Large APE dates identify stress windows for qualitative review; they do not prove a cause. Evaluation covers one BTC chronological test window only. It is not evidence of profitable trading or performance across other coins/regimes.", ""]
    (OUT / "eda-residual-analysis.md").write_text("\n".join(lines), encoding="utf-8")
    print(json.dumps({"rows": df.shape[0], "symbols": df["Symbol"].nunique(), "test_points": len(actual_pred), "residual_mean": residual.mean(), "ape_p95": ape.quantile(.95)}))


if __name__ == "__main__":
    main()
