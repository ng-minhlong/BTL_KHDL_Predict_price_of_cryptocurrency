# Python Backend: từ dữ liệu đến dự báo

## Sơ đồ luồng

```text
Yahoo Finance / yfinance
  → cache OHLCV 13 coin
  → EDA, tạo feature và target
  → chia thời gian 60/20/20
  → train, chọn trên validation, chấm test
  → lưu model bundle + metrics JSON
  → FastAPI nạp bundle theo coin
  → /api/predict trả forecast, chart và lịch
```

## Từng bước

1. **Dữ liệu:** cache có 9.490 dòng, 34 cột, 13 coin, giai đoạn 2024-12-17–2026-12-17. Không trùng cặp coin-ngày, không thiếu `Close`; ngày 2026-12-16 bị khuyết ở cả 13 coin. Giá lịch sử lấy từ Yahoo Finance qua yfinance; CSV Kaggle là metadata tham chiếu.
2. **Nhãn và feature:** target là `Close` ngày kế tiếp. Đầu vào có 24 feature: 14 giá đóng cửa trễ, SMA/EMA, RSI, Bollinger width, log return và volatility 30 ngày. Train riêng theo từng coin.
3. **Train và chọn:** chia theo thời gian, không shuffle. BTC có 419 train, 140 validation, 140 test. So 10 cấu hình M1–M10 (baseline persistence, hồi quy tuyến tính/chính quy hóa, Random Forest, boosting, ExtraTrees, MLP); chọn RMSE validation thấp nhất. Scaler chỉ fit train lúc chọn, sau đó fit lại train+validation trước khi chấm test.
4. **Kết quả snapshot:** M1 persistence được chọn cho 13/13 coin. BTC test 140 ngày: MAE $1,178.92; RMSE $1,802.63; MAPE 1.7618%; R² 0.9761. Residual trung bình −$134.94; APE P95 6.311%. M2–M10 chưa vượt baseline trên validation trong artifact hiện tại.
5. **Đóng gói:** `model_metrics.json` giữ kết quả, split, actual/predicted và residual; `models.pkl` giữ scaler và model M2–M10 riêng theo coin; `multi_coin_training_summary.json` tóm tắt winner. Training chạy offline, không train trong request.
6. **Serving:** FastAPI cung cấp health, coin/history, performance và `POST /api/predict`. Request chọn `symbol`, `model_id`, `horizon_days` 1–30. Backend tạo feature từ lịch sử gần nhất, dự báo đệ quy từng ngày rồi trả giá mục tiêu, phần trăm thay đổi, chart series và schedule.

## Cần nhớ khi thuyết trình

- Validation dùng chọn model; test dùng báo cáo sau chọn, không dùng để tune.
- M1 thắng không có nghĩa các model học bị lỗi: nó nói rằng trên giai đoạn và tiêu chí hiện tại, chúng chưa hơn baseline.
- R² cao không tự chứng minh có thể sinh lời; xem cả MAE/RMSE/MAPE và residual.
- Local API đã chạy; production Vercel hiện vẫn trả **503** ở `/api/predict`. Log cho thấy artifact sklearn 1.9.1 không tương thích runtime 1.10.0. Chỉ công nhận production sau khi redeploy đúng dependency/artifact và smoke-test predict thành công.

Artifact chi tiết: `python/artifacts/model_metrics.json`, `python/artifacts/eda-residual-analysis.md`, `python/artifacts/btc_test_residuals.csv`.

