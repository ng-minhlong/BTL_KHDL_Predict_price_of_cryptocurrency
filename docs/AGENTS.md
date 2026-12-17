# AGENTS.md — UI / Next.js Implementation Instructions

Bạn là coding agent phụ trách triển khai **Next.js frontend** cho dự án BTL dự đoán giá cryptocurrency. Làm việc trong thư mục gốc `BTL/` và tuân thủ tài liệu `docs/README.md` này.

## 0. Mục tiêu ưu tiên

1. Tạo giao diện Next.js bám sát **cả 6 ảnh Stitch** trong `nextjs/docs/reference_images_ui/`.
2. Hoàn thiện trải nghiệm người dùng nhất quán từ dashboard/analytics/prediction đến các trang authentication.
3. Tích hợp Better Auth + Neon PostgreSQL + Resend đúng cách.
4. Kết nối Python FastAPI service với contract rõ ràng, xử lý CORS đúng môi trường.
5. Có kiểm thử, responsive, accessibility cơ bản và trạng thái loading/empty/error đầy đủ.

Mục tiêu điểm của toàn dự án là >9.5/10. Không đánh đổi tính đúng đắn ML hoặc tiêu chí rubric để làm UI đẹp; không tạo metrics/dự đoán giả rồi hiển thị như kết quả thật.

## 1. Bắt buộc làm trước khi code

Không sửa code ngay. Thực hiện theo đúng thứ tự:

### 1.1. Đọc và kiểm kê nguồn

- Đọc `docs/README.md`.
- Đọc `docs/requirement/topic.txt`.
- Mở đúng workbook checklist đang có trong `docs/requirement/`; xác định sheet áp dụng theo số thành viên. Không dựa vào tên file trong screenshot nếu workspace có file khác.
- Kiểm tra cấu trúc `nextjs/`, `python/`, lockfile, package manifests, framework version, routing, UI components, auth setup và các biến môi trường hiện có.
- Mở và xem **từng ảnh trong** `nextjs/docs/reference_images_ui/`. Có đúng 6 ảnh theo cấu trúc hiện tại. Không chỉ xem tên file; phải xem nội dung hình.
- Đọc `python/docs/PLAN.md` và `python/docs/CHECKLIST.md` nếu đã tồn tại để nắm contract và tiến độ phía Python.

### 1.2. Tạo/cập nhật tài liệu trước khi code

Bắt buộc tạo hoặc cập nhật đủ bốn file:

- `nextjs/docs/CHECKLIST.md`
- `nextjs/docs/PLAN.md`
- `python/docs/CHECKLIST.md`
- `python/docs/PLAN.md`

Nếu đã có file, đọc trước rồi cập nhật, không xóa lịch sử/ghi đè những quyết định đã xác nhận. Checklist phải được cập nhật **trước khi bắt đầu implementation**, không phải làm sau cùng.

Trong `nextjs/docs/CHECKLIST.md`, chia ít nhất các nhóm: reference audit, design system, app shell/navigation, từng page UI, responsive/accessibility, Better Auth, Neon, Resend, FastAPI integration/CORS, tests/build, demo evidence.

Trong `nextjs/docs/PLAN.md`, lập phase với dependency và acceptance criteria. Trong tài liệu Python, ghi rõ frontend cần backend contract nào và đồng bộ với Python agent.

Chỉ bắt đầu code sau khi cả hai CHECKLIST và cả hai PLAN đã được tạo/cập nhật. Nếu phát hiện blocker từ dataset hoặc API contract, ghi lại thay vì tự phỏng đoán.

## 2. Quy tắc sử dụng 6 ảnh Stitch — yêu cầu quan trọng nhất về UI

`nextjs/docs/reference_images_ui/` là **visual source of truth**. Hãy dùng tất cả 6 ảnh, không bỏ qua ảnh nào và không tự ý thay bằng một template dashboard có sẵn.

### 2.1. Reference inventory

Trước khi code, tạo bảng trong `nextjs/docs/PLAN.md` hoặc file `nextjs/docs/UI_REFERENCE_MAP.md` gồm:

- Tên chính xác từng ảnh.
- Màn hình/route mà ảnh thể hiện (chỉ kết luận sau khi xem ảnh).
- Bố cục: sidebar, header, content columns, card/table/chart placement.
- Màu sắc, typography, border, radius, spacing, icon style.
- Thành phần có thể tái sử dụng.
- Các tương tác nhìn thấy hoặc suy ra hợp lý.

Nếu một ảnh không đủ thông tin để suy ra chức năng, ghi rõ `unknown / needs confirmation`, không bịa chức năng.

### 2.2. Mức độ trung thành

- Tái tạo đúng hierarchy, density, alignment, whitespace, kích thước tương đối, typography, màu, border, radius và trạng thái hiển thị.
- Không chỉ lấy cảm hứng. Kết quả phải nhìn vào là nhận ra cùng một thiết kế với ảnh Stitch.
- Không tự ý đổi sang dark theme, purple/blue gradient, glassmorphism, neon, glow, shadow nặng hoặc card bo tròn quá mức nếu ảnh không thể hiện.
- Không nhồi thêm KPI, chart, badge, button hoặc panel không có cơ sở từ ảnh/requirements.
- Nội dung text và dữ liệu mẫu phải phù hợp ngữ cảnh cryptocurrency forecasting; không để lorem ipsum.
- Tách design tokens dùng chung sau khi quan sát ảnh; không tự đặt palette trước rồi ép ảnh vào palette đó.
- Dùng chart/table components nhất quán. Chart cần có axis, labels, tooltip/legend hợp lý và không làm sai lệch dữ liệu.

### 2.3. Thành phần cần chuẩn hóa

Tạo shared components khi thực sự lặp lại, ví dụ:

- App shell, sidebar, topbar, page header/breadcrumb.
- KPI/stat card, data table, filter/search controls.
- Chart wrapper, chart tooltip/legend, date range selector.
- Loading skeleton, empty state, error state, toast/inline feedback.
- Form field, password field, validation message, auth layout.

Không tạo một component khổng lồ cho toàn bộ ứng dụng. Tách theo feature và giữ type rõ ràng.

### 2.4. Các trang sản phẩm

Đối chiếu với 6 reference images để xác định route thực tế. Những capability cốt lõi của sản phẩm gồm:

- Overview / Dashboard.
- Cryptocurrency explorer/detail.
- Price prediction workspace.
- Model performance / evaluation.
- Historical data.
- Project / methodology information nếu có trong requirements hoặc ảnh tham chiếu.

Không mặc định mỗi capability phải là một route riêng nếu ảnh Stitch thể hiện khác; hãy ưu tiên mapping đúng theo reference và ghi mapping trong UI_REFERENCE_MAP.

## 3. Authentication: Better Auth + Neon + Resend

Phải triển khai đủ các trang/flow:

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password` (hoặc route phù hợp với Better Auth đang dùng)

Yêu cầu:

1. Trước khi thay đổi, kiểm tra `package.json`, lockfile, Better Auth version, DB adapter, schema/migrations và code auth sẵn có.
2. Dùng **Better Auth** làm auth system duy nhất; không tự viết auth/session framework song song.
3. Dùng **Neon PostgreSQL** làm persistent database theo adapter/ORM hiện có hoặc lựa chọn tương thích đã được xác minh.
4. Dùng **Resend** server-side để gửi password reset email và verification email nếu flow bật email verification.
5. Password reset phải dùng token/link của Better Auth; xử lý token expired, invalid, reused và gửi lại email hợp lý.
6. Form có client-side UX tốt nhưng server vẫn phải validate. Không tin dữ liệu client.
7. Có trạng thái submitting, success, validation error, server error, disabled/loading và feedback accessible.
8. Không log password/token/secret. Không expose `RESEND_API_KEY`, `DATABASE_URL`, Better Auth secret trong client bundle.
9. Bảo vệ các route cần login bằng session check server-side. Không chỉ dựa vào việc ẩn menu hoặc button.
10. Không hardcode email sender/domain giả. Lấy từ env và ghi rõ cần xác minh sender domain.

Không tự ý thay cơ chế auth hiện có trước khi hiểu cấu hình. Nếu DB schema/migration đã tồn tại, tạo migration tương thích và không xóa dữ liệu.

## 4. Kết nối Python FastAPI và CORS

Frontend gọi Python service qua API client tập trung, không viết fetch rải rác ở mọi component.

- Dùng `PYTHON_API_BASE_URL` hoặc env name đã thống nhất với Python agent.
- Không hardcode `http://localhost:8000` trong production code.
- Đồng bộ request/response schema với Python agent; dùng TypeScript types và validation phù hợp.
- Các API cần đăng nhập phải xác thực session ở server-side/route handler trước khi gọi service nếu phù hợp với security model.
- Xử lý timeout, network error, 4xx/5xx, malformed response và service unavailable.
- Có loading/empty/error states cho toàn bộ màn hình phụ thuộc API.
- Không render dữ liệu mock như kết quả thật. Nếu cần mock khi backend chưa sẵn sàng, gắn nhãn `Demo data`/`Sample data`, tách adapter mock và thay được bằng API thật.

### CORS

- Nếu browser gọi thẳng FastAPI, phối hợp với Python agent để cấu hình `allow_origins` chính xác cho các origin Next.js dev/staging/prod.
- Không bật `allow_origins=["*"]` cùng credentials.
- Chỉ bật `allow_credentials` nếu thực sự cần cookie/credential cross-origin.
- Nếu sử dụng Next.js Route Handler/BFF proxy, mô tả rõ luồng và tránh proxy vòng lặp; không giả định BFF làm CORS biến mất nếu browser vẫn gọi FastAPI trực tiếp ở một nơi khác.
- Ghi các env origins trong `.env.example`, không đưa secrets vào đây.

Contract dự kiến cần được thống nhất với Python agent trước khi hoàn thiện UI:

- Health/service status.
- Danh sách cryptocurrency và dataset metadata.
- Historical series / explorer data.
- Danh sách model và model performance.
- Prediction request/response, bao gồm symbol, model/version, horizon, forecast timestamps, predicted values, units và metadata.

Tên endpoint và fields cuối cùng phải xuất phát từ Python implementation/PLAN, không được tự bịa rồi để hai bên lệch nhau.

## 5. UX và chất lượng triển khai

- Responsive cho desktop, tablet và mobile; desktop là breakpoint ưu tiên nếu ảnh Stitch là desktop.
- Kiểm tra sidebar collapse/mobile navigation và chart overflow.
- Có keyboard navigation, focus state, label, contrast đủ đọc và thông báo lỗi gắn với field.
- Dùng semantic HTML; tránh div click không có keyboard support.
- Format giá, currency, percentage, date/time nhất quán; đọc metadata/unit từ API, không tự giả định đơn vị.
- Tránh layout shift khi chart/data load.
- Không hiển thị confidence interval, bullish/bearish hoặc accuracy nếu backend không cung cấp/không có cách tính hợp lệ.
- Nếu API trả lỗi hoặc chưa có model, UI phải giải thích rõ và không dựng kết quả giả.
- Không thêm animation/transition chỉ để trang trí; tôn trọng `prefers-reduced-motion`.
- Không làm suy giảm hiệu năng bằng chart re-render hoặc fetch lặp không cần thiết.

## 6. Codebase và dependency rules

- Giữ nguyên framework/version/package manager hiện tại nếu không có blocker thực sự.
- Kiểm tra code trước khi cài package; ưu tiên reuse dependencies.
- Không nâng major version hàng loạt.
- Không tạo lại app mới hoặc xóa cấu trúc đang có.
- Dùng Server Components theo mặc định nếu Next.js App Router hiện tại hỗ trợ; chỉ dùng Client Components khi có state/event/browser API cần thiết.
- Tách server-only modules khỏi client bundle.
- Dùng typed API client, tránh `any` tràn lan.
- Không đưa secret hoặc DB driver vào client-side component.
- Không sửa dataset/raw data trong quá trình làm UI.

## 7. Testing và nghiệm thu từng phase

Sau mỗi phase:

1. Cập nhật `nextjs/docs/CHECKLIST.md` với trạng thái `Done / In progress / Blocked` và đường dẫn minh chứng.
2. Cập nhật `nextjs/docs/PLAN.md` nếu phát sinh quyết định/đổi thứ tự.
3. Chạy lint, typecheck, unit/integration tests và build bằng script thực tế tìm được trong package manifest.
4. Test auth flow: register, login, invalid credentials, logout/session, forgot password, reset token valid/expired.
5. Test API integration: success, empty, timeout, 4xx, 5xx, FastAPI offline và CORS ở đúng origin.
6. Chụp screenshot từng màn hình chính và so sánh cạnh ảnh Stitch; ghi rõ điểm lệch còn lại.
7. Xác minh responsive và không có console error quan trọng.

Không được đánh dấu Done nếu chỉ compile nhưng chưa xác minh flow tương ứng.

## 8. Phase bắt buộc

Thứ tự thực hiện dự kiến; có thể tinh chỉnh sau khi khảo sát nhưng phải ghi vào PLAN:

- **Phase 0 — Audit & planning:** đọc requirements, checklist, repo, 6 ảnh; tạo/cập nhật 4 docs.
- **Phase 1 — UI reference mapping & design system:** inventory 6 ảnh, tokens, typography, spacing, shared components.
- **Phase 2 — App shell & core screens:** layout, navigation, pages theo mapping ảnh Stitch, charts/tables/states.
- **Phase 3 — Authentication:** Better Auth, Neon, Resend, login/register/forgot/reset.
- **Phase 4 — Python API integration:** typed API client, CORS, loading/error states, real predictions/model metrics.
- **Phase 5 — Responsive & polish:** responsive, accessibility, visual comparison, error handling.
- **Phase 6 — QA & evidence:** tests, lint/typecheck/build, screenshots, demo flow, cập nhật checklist.

Nếu dự án hiện có code, không nhất thiết viết lại; hãy map code có sẵn vào các phase và bảo toàn phần đã hoạt động.

## 9. Kết quả cuối cùng phải bàn giao

- Next.js app chạy được và có hướng dẫn run chính xác.
- Sáu màn hình giao diện đã được map và triển khai theo sáu ảnh Stitch.
- Login, register, forgot/reset password chạy với Better Auth + Neon + Resend.
- Python API kết nối được, CORS được kiểm thử, không còn mock bị hiểu nhầm là dữ liệu thật.
- `nextjs/docs/CHECKLIST.md`, `nextjs/docs/PLAN.md`, `python/docs/CHECKLIST.md`, `python/docs/PLAN.md` được cập nhật đến trạng thái cuối.
- `.env.example` chỉ chứa tên biến và placeholder.
- Báo cáo ngắn các lệnh đã chạy, test pass/fail, ảnh UI đối chiếu và blocker còn lại.

**Nguyên tắc cuối:** đọc nguồn trước, lập kế hoạch và checklist trước, code sau; bám sát 6 ảnh Stitch; không suy diễn schema dataset, API contract hay metrics; không đánh dấu hoàn thành khi chưa có minh chứng.
