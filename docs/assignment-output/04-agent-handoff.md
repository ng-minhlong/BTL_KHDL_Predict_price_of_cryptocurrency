# Agent handoff: BTL dự báo giá cryptocurrency

Tài liệu này là bối cảnh đầy đủ để một agent mới tiếp tục dự án. Source of truth: đề và workbook trong `docs/requirement/original_assignment/`, raw CSV tại `dataset/`, mã nguồn và artifacts trong `python/`, `nextjs/`. Không coi nội dung README cũ là bằng chứng nếu code/artifact mâu thuẫn.

## Mục tiêu

Đề chính thức: “Predict the price of cryptocurrencies”. App gồm Next.js frontend và FastAPI backend. Mục tiêu học thuật là dự báo giá đóng cửa BTC ngày kế tiếp, sau đó mở rộng đệ quy đến horizon người dùng chọn; mục tiêu sản phẩm là dashboard/explorer/history/model comparison/prediction/auth.

## Rubric

Workbook chỉ có sheet `Nhóm 01 người`. Điểm tích sẵn 8.75/20 (workbook hiển thị 4.5/10). 10 dòng mô hình M1–M10 nằm trong phần cải tiến; nhiều dòng F. Mục yêu cầu: nhiều nguồn; nhãn; preprocessing; thống kê mẫu; chỉ số; phân tích lỗi; 10 mô hình/cải tiến; video demo 5–10 phút; người dùng/ngữ cảnh; nghiệp vụ; chỉ số đủ điều kiện ứng dụng. Không hứa điểm 9+ khi chưa có minh chứng.

## Dữ liệu

- Raw: `dataset/about_top_cryptocurrencies_1B_information.csv`, delimiter `;`, shape 83 x 14, metadata tĩnh: name/code/price/market_cap/supply/chain/project fields; không có time series.
- Pipeline cấu hình TOP_SYMBOLS 15 mã, nhưng cache hiện có 13 symbol; Yahoo Finance/yfinance OHLCV `python/data/crypto_ohlcv.csv` là 9,490 rows × 34 columns. `MarketCap` lấy từ metadata snapshot; OHLCV do Yahoo trả.
- Raw giữ riêng; cache/artifact là dữ liệu phái sinh. Cần ghi ngày truy xuất/provenance và audit duplicates/missing/range.
- Có dependency yfinance nhưng không ghi version lock cụ thể.

## Pipeline và target

Entrypoint `python/pipeline/ingest_and_train.py`.
- Features: lag_1..lag_14, SMA 7/14/20/30, EMA 7/14, RSI 14, bb_width, log_return, volatility_30d annualized.
- Label `target_next_close = Close.shift(-1)`.
- BTC slice, `dropna`, sorted by Date.
- Hiện split chronological: first 80% train, final 20% test. MinMaxScaler fit train và transform test. Không random shuffle.
- Đánh giá MAE/RMSE/MAPE/R², runtime và residual/APE.
- Vấn đề: không có validation riêng; best model chọn dựa trên RMSE của test. M4/M7 có nhãn tuned nhưng parameter đặt sẵn, chưa có search evidence. Cần khắc phục bằng time-ordered validation/tuning, test cuối không dùng chọn model.

## 10 model rows trong artifact

M1 Persistence (`Close_t`); M2 OLS; M3 Ridge alpha 1; M4 Ridge alpha 10; M5 Lasso alpha .01; M6 RandomForest 100/depth10; M7 RandomForest 200/depth15/min_leaf3; M8 HistGradientBoosting max_iter150/lr.05; M9 ExtraTrees 150/depth12; M10 MLP (64,32), max_iter500. Tất cả fit BTC. M4/M7 cấu hình so sánh, không gọi tuning tối ưu.

## Metrics/artifacts hiện lưu

`python/artifacts/model_metrics.json`, `python/artifacts/models.pkl.gz` (serving) và `models.pkl` (pickle gốc, Git LFS).
- M5: MAE 1199.2567; RMSE 1730.6150; MAPE 1.7926%; R² .9780.
- M1: MAE 1178.9228; RMSE 1802.6306; MAPE 1.7618%; R² .9761.
- M2: 1225.1073; 1883.1104; 1.8528%; .9739.
- M3: 1383.3022; 1909.5890; 2.0391%; .9732.
- M4: 1866.1604; 2690.0653; 2.7798%; .9468.
- M8: 3214.7870; 5258.7863; 5.5179%; .7966.
- M7: 3068.2571; 5316.4732; 5.3307%; .7921.
- M6: 3185.6818; 5492.7532; 5.5256%; .7781.
- M9: 3255.0302; 5607.3119; 5.6304%; .7687.
- M10: 26291.5482; 27546.4628; 38.974%; -4.5811.
M5 best on RMSE only; baseline better MAE/MAPE. MLP is substantially worse. Values are saved artifact, not freshly reproduced during this handoff.

## FastAPI

Entrypoint `python/app/main.py`, run from `BTL/python`: `uvicorn app.main:app --host 0.0.0.0 --port 8000`. Endpoints: `/health`, `/api/overview`, `/api/coins`, `/api/coins/{symbol}/history`, `/api/models/performance`, `/api/predict`, `/api/historical`.

Prediction contract: `{symbol, model_id, horizon_days (1..30), window_days (30..730)}`. Response includes latest observed, target forecast, expected pct, direction, series and schedule. Current model bundle covers 13 symbols and loads `artifacts/models.pkl.gz`. Forecasting rebuilds lag/rolling/technical features recursively each step. `window_days` remains accepted but unused. Production was verified for BTC/M1/1 day, ETH/M4/7 days and SOL/M10/30 days; each returned HTTP 200 and a schedule of the requested length.

## Next.js pages

Run from `BTL/nextjs`: `npx next dev`. Routes: `/` landing page, `/home` dashboard, `/explorer`, `/predict`, `/models`, `/historical`, `/about`, `/login`, `/register`, `/forgot-password`, `/reset-password`. Next.js API client calls FastAPI configured through env. Prediction UI supports all 13 cached symbols, each using its own model bundle and metrics.

Auth UI and Better Auth source exist. Neon/Resend external credentials must be present and flows tested before claiming fully operational. `.env.local`/`.env.production` files exist: do not read, copy, or reveal values. `.env.example` is safe placeholder config.

> **State update:** current prediction supports all 13 symbols in cache. Sections below that describe the earlier BTC-only API are historical; use this update and the current code/artifacts as truth.

## Multi-coin serving protocol (current)

Run from `BTL/python`: `python pipeline/train_multi_coin.py`. It trains each cached symbol independently, uses the chronological 60/20/20 split, fits the scaler on train for validation selection, then refits on train+validation before test. The ten serving configurations and current winners are recorded in `model_metrics.json` and the model workbook. Current artifact selects persistence M1 for all 13 coins.

Each of the 13 cached symbols has an independently trained 10-model bundle and metrics, using chronological 60/20/20 split and validation-RMSE selection. `model_metrics.json` and per-symbol model bundles were regenerated; serving loads the gzipped `models.pkl.gz`. The older standalone tuning report is supplemental evidence.

## Current verified deployment

Production project `btl-khdl-predict-price-of-cryptocurrency` uses Root Directory `python`. API bundle is gzip-compressed to fit the Vercel function size cap. `/health` reports scikit-learn 1.9.1; production tests passed for BTC/M1/1 day, ETH/M4/7 days and SOL/M10/30 days, each with the requested schedule length.

## Remaining scope

- Demo video remains intentionally deferred; the user will record it.
- Neon/Resend authentication needs external credentials and an end-to-end verification before it can be described as production-ready.
- The model is a research/demo tool; no trading profitability claim is supported.

## Verification from 2026-12-31

- `python -m py_compile python/app/main.py python/pipeline/train_multi_coin.py`: pass.
- Production `GET /health`: 200; runtime scikit-learn 1.9.1; loaded artifact `models.pkl.gz`.
- Production predictions passed: BTC/M1/horizon 1, ETH/M4/horizon 7, SOL/M10/horizon 30; each schedule length matched its horizon.
- The prior uncompressed deployment exceeded the 225 MB function cap. The current deployment excludes raw `models.pkl` and serves the 46 MB gzip bundle.
- The Next.js type check passed. A later production build hit an `ENOENT` while tracing `.next`; multiple Node processes were already running, so do not claim that build completed.

