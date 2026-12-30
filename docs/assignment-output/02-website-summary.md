# Tóm tắt website QuantCrypto Research Lab

Website dùng Next.js làm giao diện, gọi Python FastAPI để lấy dữ liệu thị trường, so sánh mô hình và tạo dự báo. Các con số hiện là từ cache/artifact trong repo; không phải dữ liệu realtime. OHLCV được lấy từ Yahoo Finance, còn CSV Kaggle là metadata.

## Các trang

| Page | Vai trò | Người dùng thấy gì |
|---|---|---|
| `/` Dashboard | Tổng quan thị trường từ `/api/overview` | Số coin, vốn hóa tổng, lợi suất ngày trung bình/độ lệch, coin tăng mạnh nhất, chỉ số giá chuẩn hóa Base 100 và bảng tín hiệu thị trường. |
| `/explorer` | Khám phá coin | Danh sách coin và các chỉ số/diễn biến của từng tài sản; liên kết sang dữ liệu chi tiết. |
| `/predict` | Tạo dự báo | Chọn mô hình, horizon 1/7/30 ngày và cửa sổ; xem giá quan sát cuối, giá dự báo, thay đổi kỳ vọng, đường dự báo và bảng lịch từng ngày. **Sau khi rà soát, trang giới hạn symbol BTC vì bundle hiện chỉ được huấn luyện/đánh giá trên BTC.** Dự báo nhiều bước là recursive, điểm dự báo trước trở thành đầu vào bước sau. |
| `/models` | Đánh giá mô hình | Bảng so sánh 10 mô hình theo MAE/RMSE/MAPE/R² và các biểu đồ actual-vs-predicted, residual/APE nếu artifact có dữ liệu. Kết quả metric hiện tại chỉ cho BTC trên một holdout theo thời gian. |
| `/historical` | Tra cứu OHLCV | Lọc symbol/khoảng ngày, phân trang bảng Open/High/Low/Close/Volume. |
| `/about` | Giới thiệu phương pháp | Mô tả dự án, nguồn dữ liệu và cách tiếp cận. |
| `/login` | Đăng nhập | Form đăng nhập Better Auth. |
| `/register` | Tạo tài khoản | Form đăng ký. |
| `/forgot-password` | Yêu cầu đặt lại mật khẩu | Gửi yêu cầu email theo cấu hình auth. |
| `/reset-password` | Đặt mật khẩu mới | Nhận token/link reset và cập nhật mật khẩu. |

## Luồng kết quả dự báo

1. Người dùng chọn BTC, mô hình M1–M10 và horizon.
2. Next.js gửi `POST /api/predict` qua API client tới FastAPI.
3. Backend tải series BTC, model bundle và metadata; tính feature row bằng lịch sử có sẵn, scale bằng scaler đã lưu, rồi dự báo đệ quy.
4. API trả `latest_observed`, `predicted_target`, `% change`, từng ngày trong `schedule` và series để vẽ chart.
5. Đây là point forecast phục vụ học tập/tham khảo; độ bất định không được ước lượng, giá tương lai xa có thể tích lũy sai số.

## Dịch vụ backend

- `GET /health`: tình trạng file dữ liệu/model.
- `GET /api/overview`: KPI và tín hiệu dashboard.
- `GET /api/coins`: danh sách coin.
- `GET /api/coins/{symbol}/history?days=...`: chuỗi giá và chỉ số rủi ro.
- `GET /api/models/performance`: metrics BTC.
- `POST /api/predict`: dự báo BTC, model, horizon.
- `GET /api/historical`: lọc và phân trang OHLCV.

## Giới hạn cần nói khi trình bày

- Cache hiện có 15 symbol, 9.490 dòng; mô hình chỉ train BTC. API dự báo đã được chỉnh để từ chối symbol khác thay vì dùng nhầm mô hình BTC.
- `window_days` hiện là tham số API nhưng chưa tác động đến dữ liệu huấn luyện/inference.
- `models.pkl` lưu scaler và model; không lưu M1 vì baseline được tính bằng giá gần nhất.
- Source Yahoo Finance qua `yfinance` có thể thay đổi khả năng truy xuất/lịch sử; artifact hiện tại là snapshot.
- Auth flow có route/UI nhưng cần cấu hình Neon/Resend và xác minh hoạt động trong môi trường có secrets trước khi tuyên bố production-ready.

