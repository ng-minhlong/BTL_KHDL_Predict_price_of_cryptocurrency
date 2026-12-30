# Câu hỏi giảng viên có thể hỏi

## Bài toán và dữ liệu

**Vì sao cần Yahoo Finance khi đã có CSV Kaggle?**  
CSV Kaggle này có 83 coin và 14 trường metadata nhưng không có timestamp/chuỗi giá. Để dự báo giá cần OHLCV lịch sử, vì thế pipeline lấy daily OHLCV từ Yahoo Finance theo mã `<symbol>-USD`. Hai nguồn bổ sung vai trò, không được mô tả là đã hợp nhất mọi trường.

**Target là gì?**  
Giá đóng cửa ngày kế tiếp: `Close_(t+1)`. Feature tại ngày t chỉ dùng thông tin đã có tới ngày t. Hàng cuối không có target và các hàng đầu thiếu lag/rolling bị loại.

**Tại sao dùng split theo thời gian?**  
Dữ liệu tương lai phải không lọt vào train. Serving artifact cũ giữ thứ tự ngày, dùng 80% train và 20% test. Nó chọn best theo RMSE test nên có selection bias. Thí nghiệm tuning riêng đã dùng chia tuần tự 60/20/20, chọn tham số trên validation và đánh giá test cuối.

**Có leakage không?**  
Lag/rolling features chỉ dùng quá khứ, target shift(-1), scaler fit trên phần fit. Serving artifact cũ chọn model bằng test, có selection bias. Thí nghiệm tuning riêng tách validation, nhưng chưa thay bundle đang chạy website.

## Mô hình và chỉ số

**Tại sao có baseline persistence?**  
Crypto daily close thường có tính liên tục ngắn hạn. Dự báo ngày mai bằng close hôm nay là chuẩn tối thiểu; mô hình phức tạp chỉ có giá trị nếu cải thiện rõ trên cùng tập test.

**Mô hình tốt nhất là mô hình nào?**  
Theo RMSE, M5 Lasso có RMSE 1,730.62 USD, MAPE 1.7926%. Nhưng persistence M1 tốt hơn theo MAE (1,178.92 so với 1,199.26) và MAPE (1.7618% so với 1.7926%). Kết luận phụ thuộc metric, chưa có một mô hình thắng tất cả.

**M10 có R² âm nghĩa là gì?**  
Trên test, MLP kém hơn dự báo bằng trung bình mục tiêu; lỗi RMSE rất lớn. Đây là dấu hiệu không phù hợp cấu hình/dữ liệu hiện tại, không nên giấu hay chọn làm best model.

**Các siêu tham số đã tối ưu thế nào?**  
Đã có thí nghiệm riêng trong `python/artifacts/tuning_report.json`: Ridge thử alpha 0.01, 0.1, 1, 10, 100; Random Forest thử 18 tổ hợp từ 100/200 cây, depth 8/12/16, leaf 1/3/5. Chọn theo validation RMSE rồi đánh giá test. Ridge chọn alpha 0.01 (validation RMSE 1,386.14; test RMSE 1,730.17); RF chọn 100 cây, depth 8, leaf 5 (validation RMSE 4,864.63; test RMSE 5,341.77). Đây là báo cáo độc lập, chưa nạp vào serving bundle; metrics trang Models vẫn là artifact cũ.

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

