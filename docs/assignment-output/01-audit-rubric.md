# Đối chiếu đề bài và checklist chấm

> **Cập nhật sau retrain:** nếu phần nội dung cũ bên dưới ghi serving artifact cũ / tuning chưa tích hợp thì dùng addendum này làm trạng thái mới nhất. Workbook 8.75/20 và 4.5/10 là điểm giả định/minh họa, không phải điểm thật.

Ngày rà soát: 30/12/2026. Áp dụng đúng sheet `Nhóm 01 người` trong `docs/requirement/original_assignment/Checklist_KHDLUD_v1 (3).xlsx`.

## Kết luận

Điểm được tick sẵn trong workbook là **8,75/20 = 4,375/10** (ô tổng hiển thị 4,5/10). Workbook đang tick các dòng 1, 3, 4, 5, 12, 13, 14, 17, 18, 19, 20. Vì vậy hồ sơ hiện tại **chưa chứng minh được mức 9/10**. Không thể cam kết điểm giảng viên; cần bổ sung minh chứng và đánh giá lại checklist.

## Đề bài

`topic.txt` ghi: “Predict the price of cryptocurrencies”, nguồn Kaggle `vbmokin/forecasting-top-cryptocurrencies`. File `about_top_cryptocurrencies_1B_information.csv` có 83 dòng và 14 cột metadata tĩnh, không có timestamp/chuỗi giá. Pipeline cấu hình 15 mã nhưng cache hiện có 13 symbol thực tế; `crypto_ohlcv.csv` có 9.490 dòng và 34 cột OHLCV/feature. Yahoo Finance cung cấp chuỗi giá, Kaggle mô tả tài sản; không tuyên bố đã join OHLCV vào mọi metadata.

## Bằng chứng / thiếu sót theo rubric

| Dòng | Yêu cầu | Bằng chứng hiện có | Đánh giá / hành động |
|---:|---|---|---|
| 1 | Nhiều nguồn dữ liệu | Kaggle metadata + Yahoo Finance OHLCV; code ingest | Có cơ sở; bổ sung provenance, thời điểm tải và giới hạn nguồn trong báo cáo. |
| 2 | Đánh nhãn dữ liệu | `target_next_close = Close.shift(-1)` | Logic có trong code; cần mô tả rõ nhãn, đơn vị USD, horizon 1 ngày và loại hàng cuối không có target. |
| 3 | Tiền xử lý | sắp xếp ngày, lag/rolling features, loại NA bằng `dropna`, scale | Có code; cần lưu profile và nói rõ scaler chỉ fit train. |
| 4 | Thống kê mẫu | CSV 83 x 14; OHLCV cache 9.490 x 34 | Có số hàng/cột; cần ghi số symbol, khoảng ngày, missing/duplicates và biểu đồ EDA. |
| 5 | Chỉ số đánh giá | MAE, RMSE, MAPE, R², train/inference time | Có trong JSON cho 10 mô hình BTC; bổ sung ý nghĩa và protocol. |
| 6 | Thống kê/phân tích lỗi | actual-vs-predicted, residuals, APE theo ngày trong JSON | Có dữ liệu đầu vào cho phân tích, nhưng chưa có phần diễn giải/biểu đồ dễ trình bày; đang bổ sung tài liệu. |
| 7–16 | 10 mô hình/cải tiến | `model_metrics.json`, `models.pkl`, `tuning_report.json` | Đã train 10 cấu hình; Ridge M4 và RF M7 dùng tham số được chọn trên validation. Config và serving artifacts dùng protocol 60/20/20 hiện tại. |
| 17 | Video demo 5–10 phút | Chưa tạo theo chỉ dẫn của người dùng | Chưa có artifact; người dùng sẽ tự quay. Đây là điểm rubric còn rủi ro đến khi có video. |
| 18 | Ngữ cảnh/người dùng | Ứng dụng phân tích tham khảo cho người cần theo dõi BTC | Cần nêu người dùng/địa chỉ triển khai cụ thể trong phần đóng gói. |
| 19 | Quy trình nghiệp vụ | Dashboard → khám phá → cấu hình dự báo → xem metrics/lịch sử | Có thể demo bằng website; phải trình bày quy trình rõ ràng. |
| 20 | Đủ điều kiện ứng dụng | MAPE/RMSE hiện có, nhưng một holdout BTC duy nhất và MLP kém baseline | Chỉ phù hợp tham khảo/nghiên cứu, không chứng minh đủ điều kiện giao dịch thật. Nêu giới hạn, không khuyến nghị mua bán. |

## Kết quả mô hình đang lưu (BTC, holdout cuối 20%)

| ID | Mô hình | MAE USD | RMSE USD | MAPE % | R² |
|---|---|---:|---:|---:|---:|
| M5 | Lasso (alpha=0.01) | 1,199.26 | 1,730.62 | 1.7926 | 0.9780 |
| M1 | Persistence (giá hiện tại) | 1,178.92 | 1,802.63 | 1.7618 | 0.9761 |
| M2 | OLS | 1,225.11 | 1,883.11 | 1.8528 | 0.9739 |
| M3 | Ridge alpha=1 | 1,383.30 | 1,909.59 | 2.0391 | 0.9732 |
| M4 | Ridge alpha=10 | 1,866.16 | 2,690.07 | 2.7798 | 0.9468 |
| M8 | HistGradientBoosting | 3,214.79 | 5,258.79 | 5.5179 | 0.7966 |
| M7 | Random Forest 200/depth 15/leaf 3 | 3,068.26 | 5,316.47 | 5.3307 | 0.7921 |
| M6 | Random Forest 100/depth 10 | 3,185.68 | 5,492.75 | 5.5256 | 0.7781 |
| M9 | ExtraTrees 150/depth 12 | 3,255.03 | 5,607.31 | 5.6304 | 0.7687 |
| M10 | MLP (64,32) | 26,291.55 | 27,546.46 | 38.9740 | -4.5811 |

M4 có RMSE test thấp nhất, nhưng M1 được chọn theo validation RMSE 1,314.0256. M1 có MAE/MAPE test thấp hơn M4. Không dùng test để đổi model đã chọn. R² cao không chứng minh khả năng giao dịch; đánh giá vẫn chỉ trên một cửa sổ BTC.

## Việc cần làm trước khi nộp để hướng tới ≥9

1. Lưu báo cáo profiling/EDA (missing, duplicates, range, phân phối và chart) cùng timestamp và provenance Yahoo Finance.
2. Bổ sung rolling-origin evaluation trên nhiều cửa sổ thời gian để kiểm tra độ ổn định ngoài một holdout.
3. Phân tích residual/APE theo giai đoạn biến động cao và so sánh với persistence.
4. Ghi bảng 10 mô hình với siêu tham số, vai trò, kết quả test, ưu/nhược; bỏ tuyên bố tuning nếu chưa chạy search.
5. Bổ sung kịch bản sử dụng, giới hạn quyết định và hướng dẫn demo. Video chưa được tạo theo yêu cầu hiện tại.
6. Kiểm tra lại các endpoint sau các sửa đổi và chụp bằng chứng giao diện/API để thay `Trang X - Y` trong workbook bằng trang thực.

## Cập nhật sau khi rà soát code

- Sửa `/api/predict` để không loại hàng mới nhất chỉ vì target tương lai của hàng đó là null; chỉ lọc hàng thiếu feature. Trước đó forecast origin bị lùi khỏi giá mới nhất đã quan sát.
- Sửa recursive forecast để dựng lại lag và technical features ở mỗi bước thay vì chỉ shift lag và giữ indicator cũ.
- Chặn symbol khác BTC với HTTP 422 do model bundle/evaluation BTC-only; UI `/predict` chỉ hiển thị BTC.
- Đã xác minh: Python `py_compile` pass; FastAPI `GET /health` 200, forecast BTC 200, forecast ETH 422; Next.js `next build` compile/type-check/static generation pass cho routes hiện có.
- Build xác nhận app compile, nhưng không chứng minh Neon/Resend đã chạy vì cần cấu hình dịch vụ/credentials. Không ghi lại nội dung `.env.local`/`.env.production`.
- Đã chạy `python/pipeline/tune_hyperparameters.py`: chronological train/validation/test 60/20/20; Ridge thử 5 alpha, RF thử 18 tổ hợp, chọn theo validation RMSE và đánh giá cuối trên test. Chi tiết: `python/artifacts/tuning_report.json`. Thí nghiệm tách biệt; metrics/app model bundle cũ vẫn nguyên.

## Addendum trạng thái serving mới nhất

- `ingest_and_train.py` đã được chỉnh để chia theo thời gian 60/20/20. Ridge alpha 0.01 và RF 100/depth 8/leaf 5 được chọn từ validation search và tích hợp vào danh sách 10 model phục vụ. Scaler/model fit lại trên train+validation.
- Serving chọn M1 Persistence theo validation RMSE **1314.0256**. Test 140 ngày (2026-07-29 đến 2026-12-15): M1 MAE **1178.9228**, RMSE **1802.6306**, MAPE **1.7618%**, R² **0.9761**. M4 Ridge có test RMSE thấp hơn (**1730.1701**) nhưng không dùng test để đổi lựa chọn.
- MLP có cảnh báo chưa hội tụ hết `max_iter=500`; metrics yếu. Đây là hạn chế cần trình bày.
- EDA/residual report được tạo từ artifact hiện hành: `python/artifacts/eda-residual-analysis.md`; 9,490 rows, 13 symbols, đủ 140 residual test points, residual mean −$134.94, APE P95 6.31%.
- API đã xác minh local: health/models/BTC predict 200, ETH predict 422. Sau khi pin scikit-learn 1.9.1, bundle metadata và runtime local cùng version; production cần redeploy mới để xác nhận.

