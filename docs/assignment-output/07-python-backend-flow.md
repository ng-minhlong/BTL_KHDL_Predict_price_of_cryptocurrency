# Python Backend: từ dữ liệu đến dự báo

## Sơ đồ luồng

```text
Yahoo Finance / yfinance
  → cache OHLCV 13 coin
  → EDA, tạo feature và target
  → chia thời gian 60/20/20
  → train 10 cấu hình, chọn theo validation RMSE
  → chấm test, lưu metrics + model bundle
  → FastAPI nạp bundle theo coin
  → /api/predict trả forecast, chart và lịch
```

## Từng bước

1. **Dữ liệu:** cache có 9.490 dòng, 34 cột, 13 coin, giai đoạn 2024-12-17–2026-12-17. Không trùng cặp coin-ngày, không thiếu `Close`; ngày 2026-12-16 bị khuyết ở cả 13 coin. Giá lịch sử lấy từ Yahoo Finance qua yfinance; CSV Kaggle là metadata tham chiếu.
2. **Nhãn và feature:** target là `Close` ngày kế tiếp. Đầu vào có 24 feature: 14 giá đóng cửa trễ, SMA/EMA, RSI, Bollinger width, log return và volatility 30 ngày. Train riêng theo từng coin.
3. **Train và chọn:** chia theo thời gian, không shuffle. BTC có 419 train, 140 validation, 140 test. So 10 cấu hình M1–M10 (baseline persistence, hồi quy tuyến tính/chính quy hóa, Random Forest, boosting, ExtraTrees, MLP); chọn RMSE validation thấp nhất. Scaler chỉ fit train lúc chọn, sau đó fit lại train+validation trước khi chấm test.
4. **Kết quả snapshot:** M1 persistence được chọn cho 13/13 coin. BTC test 140 ngày: MAE $1,178.92; RMSE $1,802.63; MAPE 1.7618%; R² 0.9761. Residual trung bình −$134.94; APE P95 6.311%. M2–M10 chưa vượt baseline trên validation trong artifact hiện tại.
5. **Đóng gói:** `model_metrics.json` giữ kết quả, split, actual/predicted và residual; `models.pkl.gz` là serving bundle nén, chứa scaler và model M2–M10 riêng theo coin; `models.pkl` là pickle gốc. `multi_coin_training_summary.json` tóm tắt winner. Training chạy offline, không train trong request.
6. **Serving:** FastAPI cung cấp health, coin/history, performance và `POST /api/predict`. Request chọn `symbol`, `model_id`, `horizon_days` 1–30. Backend tạo feature từ lịch sử gần nhất, dự báo đệ quy từng ngày rồi trả giá mục tiêu, phần trăm thay đổi, chart series và schedule.

## Trạng thái serving đã xác minh

- `models.pkl.gz` khoảng 46 MB. `python/.vercelignore` loại pickle thô khỏi Function bundle để deployment nằm dưới giới hạn kích thước.
- Vercel production `/health` trả 200 và báo runtime scikit-learn **1.9.1**.
- Live `POST /api/predict` trả 200: BTC/M1/horizon 1 (1 bước), ETH/M4/horizon 7 (7 bước), SOL/M10/horizon 30 (30 bước).
- Deploy chạy từ repo root vào project FastAPI có Root Directory `python`, dùng archive `tgz` và force build để tránh cache dependency cũ.

Đây là công cụ học thuật/tham khảo, không phải khuyến nghị đầu tư hay bảo đảm lợi nhuận.

Artifact chi tiết: `python/artifacts/model_metrics.json`, `python/artifacts/models.pkl.gz`, `python/artifacts/eda-residual-analysis.md`, `python/artifacts/btc_test_residuals.csv`.
