# Script thuyết trình theo slide

Thời lượng gợi ý: 8–10 phút, chưa bao gồm video demo. Các số liệu được đọc từ `python/artifacts/model_metrics.json` hiện có.

## Slide 1 — Bài toán và mục tiêu (Page: Dashboard `/`)

“Em xin trình bày QuantCrypto Research Lab, một website hỗ trợ phân tích và dự báo giá cryptocurrency. Mục tiêu mô hình là dự báo giá đóng cửa ngày kế tiếp của Bitcoin bằng dữ liệu lịch sử. Website còn cung cấp dashboard, khám phá coin, lịch sử và so sánh mô hình. Đây là công cụ nghiên cứu tham khảo, không tự động giao dịch.”

## Slide 2 — Website và luồng sử dụng (Page: Dashboard, Explorer, Predict)

“Người dùng bắt đầu ở dashboard để xem snapshot thị trường, sau đó mở explorer hoặc historical để xem một tài sản. Tại trang dự báo, người dùng chọn model và horizon một, bảy hoặc ba mươi ngày. Trang mô hình cho phép xem lỗi và so sánh. Sau khi rà soát, trang forecast giới hạn ở BTC vì model bundle hiện được train trên BTC; hệ thống không áp mô hình BTC sang coin khác.”

## Slide 3 — Nguồn dữ liệu và audit (Page: Historical `/historical`, About `/about`)

“Nguồn Kaggle được đề chỉ có 83 dòng và 14 trường metadata, không có lịch sử theo thời gian. Vì dự báo cần chuỗi giá, pipeline bổ sung OHLCV ngày từ Yahoo Finance qua yfinance cho 15 mã coin. Cache hiện tại có 9.490 dòng và 34 cột. Metadata và OHLCV có vai trò riêng; không phải toàn bộ đã join vào nhau. Khi tái lập, cần ghi thời điểm truy cập vì nguồn bên ngoài có thể thay đổi.”

## Slide 4 — Định nghĩa bài toán dự báo (Page: Predict `/predict`)

“Target là Close ở ngày kế tiếp, tức Close tại t cộng một. Feature gồm 14 giá trễ, trung bình động, EMA, RSI, độ rộng Bollinger, log return và volatility. Mọi feature tại thời điểm t chỉ dùng dữ liệu đến t. Hàng đầu thiếu lookback và hàng cuối thiếu target được loại sau khi tạo feature.”

## Slide 5 — Chia dữ liệu và chống leakage (Page: Models `/models`)

“Artifact đang phục vụ website được tạo với split 80/20, scaler fit trên train. Chọn best của artifact này theo RMSE test nên có selection bias. Em bổ sung một thí nghiệm riêng với train, validation, test theo thời gian 60/20/20; tham số chọn trên validation, rồi test cuối chỉ dùng đánh giá. Thí nghiệm mới chưa thay bundle cũ đang chạy website, nên em phân biệt rõ hai kết quả.”

## Slide 6 — Mô hình và siêu tham số (Page: Models `/models`)

“Bộ so sánh hiện hành có persistence baseline, OLS, Ridge, Lasso, Random Forest, HistGradientBoosting, ExtraTrees và MLP. Ngoài ra em chạy tuning độc lập: Ridge thử 5 alpha, Random Forest thử 18 tổ hợp cây, độ sâu và leaf. Chọn theo validation RMSE, không dùng test để chọn. Ridge chọn alpha 0,01; Random Forest chọn 100 cây, depth 8, leaf 5. Tham số mới chưa được nạp vào serving bundle. Baseline vẫn quan trọng vì giá ngày kế tiếp có thể gần giá hiện tại.”

## Slide 7 — Kết quả so sánh (Page: Models `/models`)

“Theo artifact hiện tại, Lasso M5 có RMSE thấp nhất 1.730,62 đô la và R bình phương 0,978. Nhưng persistence M1 lại có MAE 1.178,92 và MAPE 1,7618 phần trăm, tốt hơn Lasso ở hai chỉ số đó. Vì vậy kết luận phụ thuộc metric. MLP có MAPE gần 39 phần trăm và R bình phương âm, nghĩa là cấu hình này kém rõ rệt và cần loại khỏi lựa chọn triển khai.”

## Slide 8 — Phân tích lỗi và giới hạn (Page: Models `/models`)

“Artifact lưu actual so với predicted, residual và APE theo thời gian để phát hiện giai đoạn sai số tăng. MAPE dễ diễn giải tương đối, MAE/RMSE đo lỗi theo USD; RMSE phạt lỗi lớn mạnh hơn. Hiện mới có một holdout BTC, chưa đánh giá qua nhiều giai đoạn thị trường hay chi phí giao dịch. Không có khoảng dự báo nên đồ thị chỉ là point forecast.”

## Slide 9 — Inference và nghiệp vụ (Page: Predict `/predict`)

“FastAPI nạp bundle/scaler, tạo feature từ lịch sử đến ngày mới nhất rồi dự báo. Horizon nhiều ngày được tạo recursive: prediction hôm nay trở thành đầu vào cho ngày sau, vì thế sai số có thể tích lũy. API hiện tính lại lag và indicator ở mỗi bước. Kết quả gồm giá mới nhất, giá đích, phần trăm thay đổi, schedule và series cho biểu đồ. Nhà phân tích có thể dùng làm một tín hiệu để xem xét, không nên dùng làm lệnh giao dịch tự động.”

## Slide 10 — Kiến trúc, đánh giá và kết luận (Page: About `/about`, Models `/models`)

“Next.js phụ trách giao diện, form và biểu đồ; FastAPI phụ trách dữ liệu, feature, model và endpoint. Dữ liệu và model artifacts hiện được đọc từ file cache. Bước tiếp theo để tăng độ tin cậy là lưu báo cáo profiling, thêm validation/time-series tuning, đánh giá theo nhiều cửa sổ, và bổ sung video demo. Kết luận: ứng dụng chạy theo luồng end-to-end với model BTC, nhưng kết quả hiện chỉ phù hợp nghiên cứu và cần validation tốt hơn trước khi triển khai nghiệp vụ thật.”

