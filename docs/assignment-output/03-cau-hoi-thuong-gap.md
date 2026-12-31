# Câu hỏi giảng viên có thể hỏi

## Bài toán và dữ liệu

**Vì sao cần Yahoo Finance khi đã có CSV Kaggle?**  
CSV Kaggle này có 83 coin và 14 trường metadata nhưng không có timestamp/chuỗi giá. Để dự báo giá cần OHLCV lịch sử, vì thế pipeline lấy daily OHLCV từ Yahoo Finance theo mã `<symbol>-USD`. Hai nguồn bổ sung vai trò, không được mô tả là đã hợp nhất mọi trường.

**Target là gì?**  
Giá đóng cửa ngày kế tiếp: `Close_(t+1)`. Feature tại ngày t chỉ dùng thông tin đã có tới ngày t. Hàng cuối không có target và các hàng đầu thiếu lag/rolling bị loại.

**Tại sao dùng split theo thời gian?**  
Dữ liệu tương lai phải không lọt vào train. Serving hiện hành chia tuần tự 60/20/20. Scaler fit trên train để so validation; sau khi chọn cấu hình, scaler/model fit lại trên train+validation và test cuối chỉ dùng đánh giá.

**Có leakage không?**  
Lag/rolling features chỉ dùng quá khứ, target shift(-1). Model được chọn theo validation RMSE, không theo test. Serving bundle mới được tạo lại theo protocol này.

## Mô hình và chỉ số

**Tại sao có baseline persistence?**  
Crypto daily close thường có tính liên tục ngắn hạn. Dự báo ngày mai bằng close hôm nay là chuẩn tối thiểu; mô hình phức tạp chỉ có giá trị nếu cải thiện rõ trên cùng tập test.

**Mô hình tốt nhất là mô hình nào?**  
M1 Persistence được chọn theo validation RMSE 1,314.03. Trên test, M4 Ridge alpha 0.01 có RMSE thấp nhất 1,730.17; M1 có MAE thấp hơn (1,178.92 so với 1,187.05) và MAPE thấp hơn (1.7618% so với 1.7626%). Không đổi lựa chọn dựa trên test.

**M10 có R² âm nghĩa là gì?**  
Trên test, MLP kém hơn dự báo bằng trung bình mục tiêu; lỗi RMSE rất lớn. Đây là dấu hiệu không phù hợp cấu hình/dữ liệu hiện tại, không nên giấu hay chọn làm best model.

**Các siêu tham số đã tối ưu thế nào?**  
Pipeline serving hiện đã dùng kết quả tuning: Ridge alpha 0.01 từ 5 alpha; Random Forest 100 cây, depth 8, leaf 5 từ 18 tổ hợp. M1 Persistence được chọn làm serving model theo validation RMSE 1,314.03. Test: M1 RMSE 1,802.63; Ridge M4 RMSE 1,730.17 nhưng không đổi model sau khi nhìn test.

**Vì sao không khẳng định ứng dụng giao dịch?**  
Đánh giá chỉ gồm BTC và một holdout cuối, không tính phí/gap/slippage, không đo drawdown chiến lược, không có prediction interval và không kiểm định qua các chế độ thị trường. Kết quả chỉ phù hợp tham khảo/nghiên cứu.

## Triển khai

**Website dự báo coin nào?**  
Các trang thị trường liệt kê nhiều coin, nhưng model metrics/bundle chỉ huấn luyện BTC. Trang dự báo hiện giới hạn BTC; endpoint từ chối coin khác để tránh áp sai model. Muốn hỗ trợ coin khác cần train và đánh giá model theo từng symbol.

**Dự báo 7/30 ngày có phải forecast trực tiếp?**  
Không. Mô hình dự báo một bước. Backend lặp dự báo, dùng prediction trước làm giá mới để tạo feature cho bước tiếp theo. Sai số có thể tích lũy theo horizon.

**Dữ liệu realtime không?**  
Không. API đọc cache `python/data/crypto_ohlcv.csv` và artifacts đã tạo. Cần chạy ingest lại để cập nhật; nguồn ngoài có thể thay đổi.

**Hệ thống dùng thế nào trong nghiệp vụ?**  
Nhà phân tích mở dashboard, chọn BTC/horizon/mô hình, đối chiếu đường dự báo với lịch sử và xem metrics/residual trước khi dùng làm một tín hiệu tham khảo. Không tự động đặt lệnh.

**Video demo đâu?**  
Chưa tạo theo yêu cầu chủ dự án; chủ dự án sẽ tự quay sau. Checklist chấm vẫn có điểm video nên cần quay 5–10 phút trước khi nộp nếu rubric bắt buộc.

