# Khắc phục `/api/predict` trên Vercel

## Nguyên nhân trong log

Artifact `models.pkl` được lưu bằng scikit-learn **1.9.1**, trong khi Vercel runtime nạp scikit-learn **1.10.0**. Log có `InconsistentVersionWarning`, sau đó cây sklearn lỗi khi unpickle: `TypeError: __cinit__() takes exactly 4 positional arguments (3 given)`. Endpoint metrics đọc JSON nên vẫn chạy; predict cần unpickle model bundle nên lỗi.

## Thay đổi đã làm

- Pin `scikit-learn==1.9.1` trong `BTL/python/requirements.txt` để runtime khớp phiên bản tạo artifact.
- Model bundle giờ lưu trường `sklearn_version`.
- API trả HTTP 503 có thông tin khi artifact không load được hoặc version metadata khác, thay vì để exception ASGI tràn ra log.
- Đã train lại bundle bằng scikit-learn 1.9.1 cục bộ.

## Các bước deploy cần làm

1. Đảm bảo Vercel project Root Directory trỏ tới `BTL/python` (nơi có `requirements.txt`, `app/`, `data/`, `artifacts/`).
2. Push các thay đổi mới nhất hoặc deploy lại từ đúng commit chứa `requirements.txt`, `app/main.py`, `models.pkl` và `model_metrics.json`.
3. Vercel Build Logs phải cho thấy cài `scikit-learn==1.9.1`. Nếu log vẫn là 1.10.0, project đang dùng root/requirements khác hoặc deployment cũ.
4. Sau deploy, gọi `GET /health`, `GET /api/models/performance`, rồi `POST /api/predict` với `{ "symbol":"BTC", "model_id":"M1", "horizon_days":7 }`.
5. Kỳ vọng health/metrics/predict đều 200 cho symbol đã train; symbol không nằm trong bundle trả 404.

## Mở rộng model theo coin

Artifacts mới chứa 13 bundle riêng (ADA, ATOM, AVAX, BNB, BTC, DOGE, DOT, ETH, LINK, LTC, SHIB, SOL, XRP), mỗi coin có scaler/10 model/metrics riêng. `models.pkl` khoảng 174 MB; xác nhận deployment package vẫn dưới giới hạn Python Functions của project. API giữ bundle/metrics trong process cache để tránh load lại file lớn cho từng request. Local TestClient đã trả predict 200 cho đủ 13 symbol.

Chưa thể xác nhận production đã sửa chỉ từ log cũ; cần redeploy và gọi endpoint mới. Đừng deploy code mới cùng pickle cũ nếu chưa rebuild bundle bằng cùng môi trường/version.
