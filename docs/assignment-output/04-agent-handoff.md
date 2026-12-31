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

`python/artifacts/model_metrics.json`, `python/artifacts/models.pkl`.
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

Prediction contract: `{symbol, model_id, horizon_days (1..30), window_days (30..730)}`. Response includes latest observed, target forecast, expected pct, direction, series and schedule. Current model bundle is BTC-only. Code was improved to reject non-BTC requests (422), keep the newest row when its features are complete even though future target is null, and rebuild lag/rolling/technical features recursively each step. `window_days` remains accepted but unused. Verified py_compile, FastAPI health 200, BTC forecast 200, ETH forecast 422; 3-step BTC response returned a 3-row schedule.

## Next.js pages

Run from `BTL/nextjs`: `npx next dev`. Routes: `/` dashboard, `/explorer`, `/predict`, `/models`, `/historical`, `/about`, `/login`, `/register`, `/forgot-password`, `/reset-password`. Next.js API client calls FastAPI configured through env. Prediction UI now only offers BTC.

Auth UI and Better Auth source exist. Neon/Resend external credentials must be present and flows tested before claiming fully operational. `.env.local`/`.env.production` files exist: do not read, copy, or reveal values. `.env.example` is safe placeholder config.

> **State update:** current prediction supports all 13 symbols in cache. Sections below that describe the earlier BTC-only API are historical; use this update and the current code/artifacts as truth.

## Validation tuning integrated into serving (current)

Run from `BTL/python`: `python pipeline/tune_hyperparameters.py`. It uses cached BTC data and chronological 60/20/20 split; the scaler is fitted on train for validation search, then train+validation for final test. Ridge grid `{0.01, 0.1, 1, 10, 100}` selected alpha `0.01` (validation RMSE 1386.1426; final test RMSE 1730.1701, MAE 1187.0490, MAPE 1.7626%, R² .9780). Random Forest grid has 18 combinations over trees `{100,200}`, depth `{8,12,16}`, leaf `{1,3,5}`; chosen `{100,8,5}` (validation RMSE 4864.6287; final test RMSE 5341.7713, MAE 3049.5977, MAPE 5.3323%, R² .7901). Full report is `python/artifacts/tuning_report.json`.

Each of the 13 cached symbols has an independently trained 10-model bundle and metrics, using chronological 60/20/20 split and validation-RMSE selection. M4/M7 use selected configurations. `model_metrics.json` and `models.pkl` were regenerated as per-symbol artifacts. The older standalone tuning report is supplemental evidence.

## Key corrections / next steps

1. Add split indices, date range and sample sizes to artifact/report.
2. Integrate the separately tuned configurations into serving artifacts and rerun all metrics under one consistent protocol.
3. Add data profiling (NA/duplicates/coverage/outlier chart), error interpretation and plots.
4. Test `/api/predict` BTC recursive behavior and non-BTC 422; check frontend route/API wiring.
5. Clarify cached data vs live data, no evidence of production-level trading readiness.
6. User asked to defer demo video; do not create video now. User intends to record.
7. Provide scoring evidence references (screenshots/page mapping) and update workbook only with verifiable evidence.

## Verification from 2026-12-30

- `python -m py_compile app/main.py pipeline/ingest_and_train.py`: pass.
- FastAPI TestClient: `/health` 200; `/api/predict` BTC 200; `/api/predict` ETH 422 as expected.
- Next.js production `node node_modules/next/dist/bin/next build`: compile, lint/type validation, static generation, and build traces completed; all listed routes were generated.
- `npm run build` is not configured in this package; invoke Next CLI directly or add a build script as a separate change.
- The serving training pipeline was rerun with train/validation/test 60/20/20. It selected M1 by validation RMSE and regenerated both serving artifacts.
- EDA/residual analysis covers all 140 test points; outputs: `artifacts/eda-residual-analysis.md`, `eda_residual_report.json`, `btc_test_residuals.csv`, and `dataset_profile_by_symbol.csv`.
- No auth integration test with external services was performed.

