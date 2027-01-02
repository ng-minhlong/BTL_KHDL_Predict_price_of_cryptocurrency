# Kịch bản video demo website E2E

**Website:** https://khdl-group39.vercel.app/  
**Thời lượng:** khoảng 2-3 phút  
**Đối tượng:** người lần đầu dùng công cụ nghiên cứu QuantCrypto  
**Phong cách dựng:** quay desktop 16:9; cursor rõ, di chuyển chậm; zoom nhẹ vào thao tác quan trọng; caption ngắn ở lower third; nhạc nền công nghệ không lời, âm lượng thấp hơn voice-over. Không dựng số liệu giả hoặc che trạng thái lỗi.

> Trước khi quay: mở website bằng cửa sổ sạch, kiểm tra API đang healthy. Dùng email test do nhóm sở hữu. Không quay mật khẩu, inbox, API key hoặc thông tin cá nhân. Chỉ nói signup/signin thành công nếu production auth thực sự hoạt động. Nếu signup đang lỗi do Neon/Resend/config, bỏ thao tác tạo tài khoản và bắt đầu với tài khoản test đã được cấp; không lồng ghép màn hình giả.

## Thiết lập hình ảnh và âm thanh

- Quay full HD 1920×1080, browser zoom 100%, thu cả cursor và click ring/click sound nhẹ.
- Giữ cursor tạm dừng khoảng 0,5 giây trước khi click. Dùng zoom 125–150% khi điền form, nhấn nút chính, hoặc đọc chart/KPI; pan mượt, không rung.
- Caption tối đa hai dòng, mỗi caption khoảng 3–7 giây. Dùng tên page tiếng Anh đúng giao diện; giải thích bằng tiếng Việt.
- Nhạc nền electronic ambient/technology instrumental, không lời, không lấy nhạc có bản quyền tùy tiện. Duck nhạc xuống khi có voice-over; fade in/out 1 giây.
- Nếu Muse thêm voice, đọc đúng lời thoại dưới đây; giữ caption đồng bộ theo từng đoạn.

## Storyboard / shot list

| Thời gian | Page | Thao tác quay và chuyển động cursor | Caption trên màn hình | Lời dẫn |
|---|---|---|---|---|
| 00:00–00:15 | Landing `/` | Mở URL, đợi trang ổn định. Zoom nhẹ vào logo và headline, rê qua hai nút CTA để giới thiệu lối vào workspace. | `QuantCrypto Research Lab`  `Phân tích và dự báo giá cryptocurrency` | “Đây là QuantCrypto Research Lab, website hỗ trợ khám phá dữ liệu thị trường và dự báo giá đóng cửa Bitcoin.” |
| 00:15–00:35 | Dashboard `/home` | Di chuột lần lượt qua các thẻ KPI; dừng ở chart index và bảng market signals. Cuộn một đoạn để lộ thêm nội dung nếu cần. | `Dashboard · Tổng quan thị trường`  `KPI • chỉ số chuẩn hóa • market signals` | “Dashboard tóm tắt thị trường, hiển thị các chỉ số tổng quan và tín hiệu theo từng tài sản. Đây là dữ liệu snapshot từ cache, không phải streaming realtime.” |
| 00:35–01:15 | Register `/register` | Click nav/auth link nếu đang hiện. Điền tên/email test; zoom vào password field nhưng không để lộ giá trị (che vùng nhập hoặc dùng password test ngắn hạn rồi blur). Click `Create an account`. Chờ phản hồi và xác nhận redirect. | `1. Tạo tài khoản`  `Dùng email test của nhóm` | “Người dùng mới có thể đăng ký bằng tên, email và mật khẩu. Em gửi form và chờ hệ thống xác nhận trước khi tiếp tục.” |
| 01:15–01:45 | Login `/login` | Nếu vừa register và được chuyển về `/home`, điều hướng tới `/login` qua menu/link. Điền thông tin test, click `Sign In`, đợi redirect về dashboard. Không zoom đủ gần để lộ email nếu là email cá nhân. | `2. Đăng nhập`  `Phiên làm việc được xác thực` | “Sau khi có tài khoản, người dùng đăng nhập để vào workspace. Trong video chỉ dùng tài khoản test.” |
| 01:45–02:10 | Explorer `/explorer` | Click sidebar `Cryptocurrency Explorer`. Zoom vào search/filter/list; click một asset row nếu có detail interaction; đợi chart/stats tải. | `3. Khám phá tài sản`  `Tìm coin và xem dữ liệu thị trường` | “Explorer dùng để tìm và xem nhanh các tài sản. Model dự báo hiện chỉ hỗ trợ BTC; các trang khám phá dữ liệu có thể hiển thị nhiều symbol trong cache.” |
| 02:10–02:35 | Historical `/historical` | Click `Historical Data`. Zoom vào symbol filter/date controls/table. Chọn BTC nếu có filter; hover một row, cuộn nhẹ qua OHLCV columns. | `4. Kiểm tra dữ liệu lịch sử`  `Open • High • Low • Close • Volume` | “Ở Historical, người dùng lọc chuỗi dữ liệu theo symbol và thời gian, rồi xem giá mở cửa, cao nhất, thấp nhất, đóng cửa và khối lượng.” |
| 02:35–03:45 | Predict `/predict` | Click `Price Prediction`. Mở selector coin, chọn ETH để minh họa đổi tài sản; sau đó chọn model M1 hoặc M4 và horizon 7 ngày. Click `Predict Price`; zoom vào KPIs, chart và schedule. Có thể quay thêm lượt BTC để nói so sánh. | `5. Chọn coin và cấu hình dự báo`  `Mỗi coin dùng model riêng`  `Forecast nhiều bước là recursive` | “Trang dự báo hỗ trợ 13 đồng coin đã được train riêng. Em chọn ETH, model và horizon bảy ngày. Backend nạp scaler và model của ETH thay vì dùng chung model BTC. Sai số recursive có thể tích lũy theo horizon.” |
| 03:45–04:20 | Predict `/predict` | Pan/zoom chậm từ Latest Observed sang Predicted Target, Expected Change, Direction, Horizon. Hover chart line/tooltip, rê theo actual rồi forecast; zoom vào legend/đường forecast. Cuộn tới Forecast Schedule, hover 2–3 ngày đầu. | `Kết quả: giá quan sát • giá dự báo • biến động kỳ vọng`  `Đường dự báo và lịch theo ngày` | “Kết quả gồm giá quan sát gần nhất, giá dự báo cuối horizon, thay đổi kỳ vọng, đường forecast và bảng lịch theo ngày. Đây là point forecast để tham khảo, không phải cam kết giá.” |
| 04:20–05:15 | Models `/models` | Click `Model Performance`. Zoom vào bảng, rê qua M1, M4, M5 và M10. Dừng ở validation selection/test metric. Cuộn/zoom chart actual-vs-predicted và residual/APE. | `6. So sánh mô hình trên cùng test window`  `M1 chọn theo validation · M4 RMSE test thấp nhất` | “Trang Models so sánh mười cấu hình. M1 được chọn theo validation RMSE; M4 có RMSE thấp nhất trên test nhưng không đổi lựa chọn sau khi xem test. MLP yếu và có cảnh báo chưa hội tụ hết số vòng lặp.” |
| 05:15–05:40 | About `/about` | Click `About Project`. Zoom vào methodology/data-source section; rê qua phần Kaggle metadata và Yahoo Finance history nếu được trình bày. | `7. Nguồn dữ liệu và giới hạn`  `Kaggle metadata + Yahoo Finance OHLCV` | “Nguồn Kaggle là metadata tĩnh; lịch sử OHLCV lấy từ Yahoo Finance. Cache có 13 symbol và từng coin có model riêng. Kết quả phù hợp tham khảo nghiên cứu, chưa chứng minh khả năng giao dịch.” |
| 05:40–05:55 | Sign out / kết | Nếu có avatar/sign-out, mở menu và click sign out; nếu không có sign-out rõ, kết ở About/Dashboard, không giả lập. Fade nhạc. | `QuantCrypto Research Lab`  `Hỗ trợ phân tích · Không tự động giao dịch` | “Vậy là em đã đi qua luồng từ đăng nhập, khám phá dữ liệu đến dự báo và đánh giá mô hình. Ứng dụng hỗ trợ phân tích; quyết định cuối cùng vẫn cần người dùng xem xét.” |

## Điều kiện dừng / phương án thay thế

1. **Signup không gửi được email hoặc lỗi auth:** quay cận màn hình lỗi thật trong 2–3 giây, caption `Auth production cần cấu hình dịch vụ`, rồi chuyển sang signin bằng tài khoản test nếu có. Nếu không có tài khoản test, bắt đầu từ dashboard và ghi rõ auth đang cần hoàn thiện; không đưa thông tin login giả.
2. **API predict báo lỗi:** không cắt ghép thành công giả. Dừng quay, kiểm tra `/health`, `/api/models/performance`, rồi thử lại. Nếu chưa sửa được, ghi rõ lỗi và chuyển sang Models để trình bày metrics đã deploy; không gọi forecast là live result.
3. **Page labels hoặc layout khác storyboard:** ưu tiên giao diện thực tế. Giữ caption theo chức năng, không bảo Muse dựng thêm nút/interaction không tồn tại.
4. Chỉ quay cursor khi nó thực sự click control. Dùng zoom/pan hậu kỳ quanh vị trí click, không tạo cảm giác hệ thống phản hồi nhanh hơn thực tế.

## Prompt gửi Muse

“Muse ơi, đây là website đồ án KHDL dự báo cryptocurrency price: https://khdl-group39.vercel.app/. Hãy dựng video demo 5–7 phút theo storyboard E2E đính kèm. Giữ phong cách công nghệ, nền nhạc electronic ambient không lời nhỏ hơn lời dẫn, caption tiếng Việt ở từng phần. Quay cursor rõ, dừng trước click; zoom 125–150% vào form signup/signin, selector model/horizon, nút Predict, KPI, chart tooltip và bảng model metrics. Không bịa trạng thái thành công, dữ liệu hoặc interaction. Nếu signup/auth/API lỗi, giữ nguyên lỗi thật và dùng phương án fallback trong kịch bản. Không để lộ email/mật khẩu/token thật. Kết luận rõ forecast chỉ là tham khảo, model hiện chỉ dự báo BTC và không tự động giao dịch.”

