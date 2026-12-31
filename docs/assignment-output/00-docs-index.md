# Bộ tài liệu thuyết trình BTL

- [Đối chiếu rubric, điểm hiện tại và minh chứng](01-audit-rubric.md)
- [Tóm tắt website theo từng page](02-website-summary.md)
- [Câu hỏi giảng viên có thể hỏi](03-cau-hoi-thuong-gap.md)
- [Tài liệu handoff cho agent mới](04-agent-handoff.md)
- [Script thuyết trình theo slide](05-script-thuyet-trinh.md)
- [Kịch bản video demo website E2E cho Muse](06-script-video-demo-web.md)
- [Tóm tắt luồng Python backend: dữ liệu → train → predict](07-python-backend-flow.md)
- [Slide Canva 10 trang — light tech, metrics hiện tại](https://canva.link/au5yc9e955ddzm5)

## Artifact kiểm tra mới

- [Bảng mô tả chi tiết 10 mô hình (Excel)](Bang-mo-ta-chi-tiet-mo-hinh.xlsx)
- [EDA và residual analysis (Markdown)](../../python/artifacts/eda-residual-analysis.md)
- [Residuals BTC test, 140 ngày (CSV)](../../python/artifacts/btc_test_residuals.csv)
- [Profile từng symbol (CSV)](../../python/artifacts/dataset_profile_by_symbol.csv)
- [Hướng dẫn fix lỗi API Vercel](vercel-api-fix.md)

## Trạng thái đánh giá

Con số 8,75/20 (4,5/10) trong workbook là điểm giả định/minh họa, không phải điểm thật. Artifact hiện có 13 coin, mỗi coin được so 10 cấu hình; validation chọn M1 cho cả 13. Production API đã deploy bundle gzip với sklearn 1.9.1; `/health` và predict BTC/M1/1 ngày, ETH/M4/7 ngày, SOL/M10/30 ngày trả 200. Deck Canva và script dùng metrics hiện tại; video demo chưa tạo.

