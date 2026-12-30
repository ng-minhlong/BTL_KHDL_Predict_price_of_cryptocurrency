# Script thuyết trình theo deck Canva mới

Thời lượng gợi ý: 8–10 phút. Số liệu khớp với `python/artifacts/model_metrics.json` hiện tại. Mỗi mục ghi page FE liên quan để dễ chuyển màn hình khi demo.

***
OHLCV là bộ dữ liệu giá và khối lượng giao dịch của một tài sản trong mỗi khoảng thời gian:
- O — Open: giá mở cửa
- H — High: giá cao nhất
- L — Low: giá thấp nhất
- C — Close: giá đóng cửa
- V — Volume: khối lượng giao dịch


## Slide 1 — QuantCrypto Research Lab (FE page: Dashboard `/`)

“Em xin trình bày QuantCrypto Research Lab, website hỗ trợ phân tích và dự báo giá cryptocurrency. Phạm vi mô hình hiện tại là giá đóng cửa BTC ngày kế tiếp, ký hiệu Close tại thời điểm t cộng một. Frontend xây dựng bằng Next.js, còn dữ liệu, feature và suy luận nằm ở FastAPI. Website hỗ trợ nhà phân tích tham khảo kết quả, không tự động giao dịch.”

## Slide 2 — Web app: từ tổng quan đến quyết định (FE page: Dashboard, Explorer, Predict, Models)

“Luồng bắt đầu từ Dashboard để xem snapshot thị trường. Explorer và Historical giúp xem các coin cùng chuỗi OHLCV. Trang Predict nhận lựa chọn mô hình và horizon, rồi hiển thị lịch dự báo. Trang Models trình bày các chỉ số đánh giá. Dữ liệu cache có nhiều symbol, nhưng model supervised chỉ được train trên BTC, vì thế giao diện dự báo hiện giới hạn BTC.”

## Slide 3 — Data audit (FE page: Historical, About)

“CSV Kaggle có 83 dòng và 14 cột metadata, không có chuỗi giá theo thời gian. Pipeline dùng Yahoo Finance qua yfinance để lấy OHLCV. Cache hiện có 9.490 dòng, 34 cột và 13 symbol. Hai nguồn có vai trò khác nhau: Kaggle mô tả tài sản, còn chuỗi OHLCV đến từ Yahoo Finance. Mô hình hiện chỉ sử dụng BTC.”

## Slide 4 — Label và feature pipeline (FE page: Predict)

“Nhãn cần dự đoán là Close của phiên kế tiếp, Close tại t cộng một. Feature gồm giá trễ từ 1 đến 14 ngày, SMA, EMA, RSI, Bollinger width, log return và volatility 30 ngày. Feature ở thời điểm t chỉ dùng dữ liệu đã quan sát đến t, tránh nhìn trước target.”

## Slide 5 — Validation trước, test sau (FE page: Models)

“Dữ liệu được chia theo thời gian, không xáo trộn: 419 dòng train đến ngày 10 tháng 3 năm 2026, 140 dòng validation đến ngày 28 tháng 7, và 140 dòng test từ ngày 29 tháng 7 đến 15 tháng 12. Scaler fit trên train khi chọn tham số; sau đó fit lại trên train cộng validation trước khi đánh giá test và lưu serving model. Mô hình được chọn theo RMSE validation, còn test là phần đánh giá cuối.”

## Slide 6 — Tuning có kiểm soát (FE page: Models)

“Với Ridge, em thử năm giá trị alpha và chọn alpha bằng 0,01. RMSE validation là 1.386,14 đô la, RMSE test là 1.730,17. Với Random Forest, em thử 18 tổ hợp của số cây, độ sâu và số mẫu lá; cấu hình được chọn là 100 cây, depth 8, min samples leaf 5. M1 Persistence có RMSE validation thấp nhất, 1.314,03, nên được chọn làm model phục vụ. Việc lựa chọn không dựa vào test.”

## Slide 7 — So sánh model trên test (FE page: Models)

“Trên cùng 140 điểm test, M1 Persistence có MAE 1.178,92 đô la, RMSE 1.802,63 và MAPE 1,7618 phần trăm. M4 Ridge alpha 0,01 có RMSE test thấp nhất, 1.730,17; MAE là 1.187,05. Tuy vậy M1 đã được chọn theo validation RMSE, không đổi lựa chọn sau khi nhìn test. Đây là ví dụ vì sao cần phân biệt model selection và kết quả test. MLP có MAPE gần 39 phần trăm, R bình phương âm, và chưa hội tụ trong giới hạn 500 vòng lặp.”

## Slide 8 — EDA và residual diagnostics (FE page: Models)

“Phân tích residual dùng toàn bộ 140 ngày test của BTC. Residual được định nghĩa bằng actual trừ predicted. Trung bình residual là âm 134,94 đô la; dấu âm cho thấy mô hình hơi dự báo cao hơn giá thực trên trung bình. Phân vị 95 của APE là 6,31 phần trăm. Đây là thống kê mô tả một cửa sổ test, không chứng minh hiệu quả giao dịch hoặc khái quát sang coin khác.”

## Slide 9 — Serving và nghiệp vụ (FE page: Predict)

“Khi người dùng gửi request, FastAPI nạp model bundle và scaler đã khớp với metrics mới. Backend tạo feature từ lịch sử quan sát, dự báo bước kế tiếp rồi đưa kết quả trở lại chuỗi để tạo feature cho bước sau. Vì vậy dự báo 7 hoặc 30 ngày là recursive và sai số có thể tích lũy. Nhà phân tích đọc dự báo cùng lịch sử và các chỉ số; hệ thống không tự đặt lệnh và chưa ước lượng prediction interval.”

## Slide 10 — Kiến trúc và kết luận (FE page: About, Models)

“Luồng tổng thể là Next.js gọi FastAPI; FastAPI dùng cache dữ liệu và bundle mô hình đã train. M1 thắng theo validation, còn M4 có RMSE thấp nhất trên test; mỗi metric cho một góc nhìn khác nhau. Kết quả chỉ dựa trên một cửa sổ test BTC, MLP còn cảnh báo hội tụ, và chưa phải bằng chứng cho ứng dụng trading. Video demo 5 đến 10 phút chưa được tạo; em sẽ quay riêng theo yêu cầu.”

