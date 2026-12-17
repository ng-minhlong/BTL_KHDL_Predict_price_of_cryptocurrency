# Python FastAPI & ML Pipeline — PLAN

## 1. Dataset Audit Findings
- **Primary Source (`dataset/about_top_cryptocurrencies_1B_information.csv`)**:
  - Delimiter: `;` (semicolon), 84 lines (1 header + 83 cryptocurrency metadata rows).
  - Columns: `name`, `code`, `price`, `market_cap`, `circulating_supply`, `limit_supply`, `basic_information`, `initial_release`, `block_reward`, `block_time_sec`, `block_size_Mb`, `basic_project`, `specifics`, `Kaggle_competitions`.
  - **Key Finding**: This CSV is a **static snapshot/metadata** of top cryptocurrencies (> $1B market cap), **not** a historical OHLCV time series.
- **Secondary Independent Source (Multi-source requirement)**:
  - **Yahoo Finance (`yfinance`)** / **CoinGecko public API** for daily historical OHLCV (`Date, Open, High, Low, Close, Volume`) of the top cryptocurrencies identified in the Kaggle CSV (e.g., BTC-USD, ETH-USD, BNB-USD, XRP-USD, SOL-USD, ADA-USD, DOGE-USD, DOT-USD, MATIC-USD, AVAX-USD, LINK-USD, LTC-USD, UNI-USD, ATOM-USD, XLM-USD).
  - Alignment: Matched by `code` (symbol) -> `<SYMBOL>-USD` in UTC daily frequency. Raw Kaggle CSV is kept immutable.

## 2. ML Problem & Anti-Leakage Protocol
- **Target**: Next-day closing price (`Close_{t+1}`) / multi-step horizon (1D, 7D, 30D) via recursive/direct forecasting.
- **Features**: Lagged closes (`t-1..t-14`), 7/14/30-day SMA & EMA, 14-day RSI, Bollinger Band width, 30-day rolling annualized volatility, daily log returns.
- **Anti-Leakage**:
  - Chronological train/validation/test split (no random shuffle).
  - `MinMaxScaler` / `StandardScaler` fit **only** on training split.
  - Lag/rolling features computed strictly from past observations.
- **Metrics**: MAE, RMSE, MAPE (%), $R^2$ Score, Train/Inference time.
- **10 Models (per `Checklist_KHDLUD_v1 (3).xlsx` - `Nhóm 01 người`)**:
  1. `M1`: Persistence Baseline (Last Observed Value)
  2. `M2`: Linear Regression (OLS Baseline)
  3. `M3`: Ridge Regression ($\alpha = 1.0$)
  4. `M4`: Ridge Regression Tuned ($\alpha = 10.0$, extended lags)
  5. `M5`: Lasso Regression ($\alpha = 0.01$)
  6. `M6`: Random Forest Regressor (100 trees, depth 10)
  7. `M7`: Random Forest Tuned (200 trees, depth 15, min_samples_leaf=3)
  8. `M8`: Gradient Boosting / HistGradientBoosting Regressor
  9. `M9`: XGBoost Regressor (or ExtraTrees if xgboost unavailable)
  10. `M10`: MLP Neural Network / Sequence Regressor (2-layer)

## 3. FastAPI Contract (Synchronized with Next.js)
Base URL: `PYTHON_API_BASE_URL` (default `http://localhost:8000` in dev)
CORS: `CORS_ORIGINS` env var (e.g. `http://localhost:3000`).

Endpoints:
- `GET /health` -> `{ status, dataset_loaded, models_trained, timestamp }`
- `GET /api/overview` -> `{ kpis, index_series, market_signals }`
- `GET /api/coins` -> list of supported coins from Kaggle CSV + live/historical stats
- `GET /api/coins/{symbol}/history?days=90` -> `{ symbol, name, price, change_24h, sma_20, series, returns, volume, stats, risk }`
- `GET /api/models/performance?symbol=BTC` -> `{ best_model, models: [...], comparison_chart, actual_vs_predicted, residuals, mape_over_time }`
- `POST /api/predict` -> body `{ symbol, model_id, horizon_days, window_days }` -> `{ symbol, model_id, model_name, latest_observed, predicted_target, expected_change_pct, direction, horizon_days, series, schedule }`
- `GET /api/historical?symbol=ALL&start_date=...&end_date=...&page=1&limit=8` -> `{ records, total, page, total_pages }`

## 4. Phases
- **Phase 0**: Audit dataset & create `PLAN.md` + `CHECKLIST.md`.
- **Phase 1**: Data ingestion, multi-source OHLCV fetch & Parquet/CSV caching, EDA & profiling.
- **Phase 2**: Feature engineering, 10-model training & evaluation pipeline, artifact saving.
- **Phase 3**: FastAPI server with Pydantic schemas, CORS, and all endpoints.
- **Phase 4**: Verification & tests (`pytest` / `curl` / `uvicorn` health & prediction checks).
