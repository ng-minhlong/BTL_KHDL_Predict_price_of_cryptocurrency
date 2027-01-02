# Tóm tắt website QuantCrypto Research Lab

Website dùng Next.js làm giao diện, gọi Python FastAPI để lấy dữ liệu thị trường, so sánh mô hình và tạo dự báo. Các con số hiện là từ cache/artifact trong repo; không phải dữ liệu realtime. OHLCV được lấy từ Yahoo Finance, còn CSV Kaggle là metadata.

## Các trang

| Page | Vai trò | Người dùng thấy gì |
|---|---|---|
| `/` Landing page | Giới thiệu QuantCrypto và dẫn người dùng đến dashboard, dự báo, đánh giá mô hình và phương pháp. |
| `/home` Dashboard | Tổng quan thị trường từ `/api/overview`: số coin, vốn hóa tổng, lợi suất ngày trung bình/độ lệch, coin tăng mạnh nhất, chỉ số giá chuẩn hóa Base 100 và bảng tín hiệu thị trường. |
| `/explorer` | Khám phá coin | Danh sách coin và các chỉ số/diễn biến của từng tài sản; liên kết sang dữ liệu chi tiết. |
| `/predict` | Tạo dự báo | Chọn một trong 13 symbol đã train riêng, model và horizon 1/7/30 ngày; xem giá observaton, target, thay đổi kỳ vọng, chart và schedule. Mỗi symbol có scaler/model bundle và metrics riêng. Dự báo nhiều bước là recursive. |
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

- Cache có 13 symbol thực tế, 9.490 dòng × 34 cột. Đã train độc lập cả 13 symbol. API chỉ nhận symbol có model artifact tương ứng.
- `window_days` hiện là tham số API nhưng chưa tác động đến dữ liệu huấn luyện/inference.
- `models.pkl.gz` là serving bundle nén chứa scaler và model M2–M10 theo coin; không lưu estimator cho M1 vì baseline được tính bằng giá gần nhất.
- Mỗi symbol dùng split thời gian 60/20/20, chọn model theo validation RMSE, fit lại scaler/model trên train+validation rồi đánh giá trên test. `GET /api/models/performance?symbol=...` trả metrics tương ứng.
- EDA/residual report đầy đủ 140 test points nằm trong `python/artifacts/eda-residual-analysis.md` và `btc_test_residuals.csv`.
- Source Yahoo Finance qua `yfinance` có thể thay đổi khả năng truy xuất/lịch sử; artifact hiện tại là snapshot.
- Auth flow có route/UI nhưng cần cấu hình Neon/Resend và xác minh hoạt động trong môi trường có secrets trước khi tuyên bố production-ready.

