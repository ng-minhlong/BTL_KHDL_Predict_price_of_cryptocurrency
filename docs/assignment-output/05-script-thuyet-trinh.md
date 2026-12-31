# Kịch bản thuyết trình theo slide Canva

Thời lượng gợi ý: 8–10 phút. Số liệu lấy từ artifact hiện tại. Tag trong ngoặc cho biết page FE có thể mở khi trình bày.

## Slide 1 — QuantCrypto: dự báo có kiểm chứng (`/`, `/predict`)

“Đồ án của nhóm là website hỗ trợ xem dữ liệu và dự báo giá đóng cửa crypto. Em sẽ đi từ dữ liệu, cách so mô hình, đến API phục vụ kết quả. Mục tiêu là công cụ tham khảo học thuật, không tự đặt lệnh và không cam kết lợi nhuận.”

## Slide 2 — Website: 6 route, 1 luồng (route map FE)

“Frontend Next.js có sáu page chính. Overview giúp nhìn nhanh thị trường; Explorer và Historical phục vụ tra cứu coin và lịch sử; Predict cho chọn coin, mô hình và số ngày dự báo; Models so sánh metrics; About giải thích dữ liệu và phương pháp. Phần trình bày sau tập trung vào backend tạo ra kết quả cho các page này.”

## Slide 3 — EDA: dữ liệu trước mô hình (`/historical`, `/about`)

“Cache hiện có 9.490 dòng, 34 cột và 13 symbol, bao phủ từ 17 tháng 12 năm 2024 đến 17 tháng 12 năm 2026. Không thấy cặp symbol-ngày trùng và không thiếu giá Close trong các dòng hiện có. Ngày 16 tháng 12 năm 2026 bị khuyết ở cả 13 symbol. Giá lịch sử được lấy qua yfinance từ Yahoo Finance; file Kaggle dùng làm metadata tham chiếu, không phải nguồn chuỗi giá để train.”

## Slide 4 — Feature và target (`/predict`)

“Mỗi coin được xử lý riêng. Từ chuỗi Close, backend tạo 14 mức giá trễ, các SMA và EMA, RSI, Bollinger width, log return và volatility 30 ngày, tổng cộng 24 feature. Nhãn là Close của ngày kế tiếp. Tại mỗi thời điểm, feature chỉ dùng dữ liệu đã biết trước thời điểm dự báo.”

## Slide 5 — Validation trước, test sau (`/models`)

“Dữ liệu được chia theo thứ tự thời gian, không xáo trộn: 60 phần trăm train, 20 validation và 20 test. Riêng BTC là 419, 140 và 140 mẫu. Scaler chỉ fit trên train khi chọn mô hình. Sau khi chọn xong mới fit lại trên train cộng validation; test cuối cùng giữ riêng để báo cáo.”

## Slide 6 — Mười cấu hình và siêu tham số (`/models`)

“Nhóm so sánh M1 đến M10: persistence baseline, OLS, Ridge và Lasso, hai cấu hình Random Forest, HistGradientBoosting, ExtraTrees và MLP. Ví dụ, Ridge thay alpha; Random Forest thay số cây, độ sâu và số mẫu tối thiểu ở lá; boosting thay số vòng lặp và learning rate. Các mô hình ngẫu nhiên cố định seed 42 để tái lập.”

## Slide 7 — Chọn bằng validation (`/models`)

“Quy tắc chọn là RMSE thấp nhất trên validation cho từng coin, không chọn theo test. Kết quả hiện tại là M1 persistence được chọn ở cả 13 coin. Điều đó có nghĩa các mô hình học chưa vượt baseline trong snapshot này; vì vậy baseline cần được giữ làm chuẩn và kết quả phải được trình bày đúng như artifact.”

## Slide 8 — Metrics và residual (`/models`)

“Trên test BTC 140 ngày, M1 có MAE 1.178,92 đô, RMSE 1.802,63 đô, MAPE 1,7618 phần trăm và R bình phương 0,9761. Residual là thực tế trừ dự báo; trung bình âm 134,94 đô. APE percentile 95 là 6,311 phần trăm. R bình phương cao không đồng nghĩa dự báo luôn chính xác hoặc có thể giao dịch sinh lời, nên cần đọc thêm sai số và các ngày biến động.”

## Slide 9 — Serving bundle và API (`/predict`)

“Train chạy offline, tạo metrics JSON và bundle model theo coin. Khi nhận request, FastAPI chọn symbol và model ID, tạo feature từ lịch sử, rồi dự báo đệ quy theo horizon từ một đến 30 ngày. Response chứa giá mục tiêu, mức thay đổi, dữ liệu chart và lịch theo ngày. Request không tự train model.”

## Slide 10 — Production check và kết luận (`/predict`, Backend/API)

“Local API đã được kiểm, nhưng production hiện chưa ổn: `/api/predict` trên Vercel trả 503. Log chỉ ra artifact được tạo với scikit-learn 1.9.1 còn runtime là 1.10.0, gây lỗi khi nạp pickle. Vì vậy cần deploy lại đúng dependency và bundle, sau đó kiểm tra health, metrics và predict với nhiều coin. Kết luận chuyên môn là pipeline đã có đủ bước và benchmark, nhưng production chỉ được xác nhận sau smoke test thành công.”

### Câu chốt

“Nhóm ưu tiên đánh giá theo thời gian và so với baseline. Kết quả hiện tại cho thấy M1 là lựa chọn validation tốt nhất; đây là kết luận có phạm vi trên dữ liệu và cửa sổ test đang dùng, không phải cam kết cho tương lai.”

