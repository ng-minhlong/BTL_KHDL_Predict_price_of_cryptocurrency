### RUN 
cd c:\Users\Thinkpad\Desktop\KHDL\BTL\python
uvicorn app.main:app --host 0.0.0.0 --port 8000

cd c:\Users\Thinkpad\Desktop\KHDL\BTL\nextjs
npx next dev

# BTL — Cryptocurrency Price Prediction

> **Lưu ý về con số điểm trong workbook:** các giá trị `8.75/20` và `4.5/10` đang xuất hiện ở dòng tổng của file `Checklist_KHDLUD_v1 (3).xlsx` chỉ là **điểm giả định/minh họa trong checklist**, không phải điểm thật đã được giảng viên chấm và không đại diện cho kết quả đánh giá chính thức của BTL. Không trích dẫn chúng như điểm dự kiến hay điểm đạt được. Kết quả cuối cùng tùy thuộc giảng viên và minh chứng nộp kèm.

> Tài liệu kiến trúc và quy ước triển khai cho dự án BTL gồm **Next.js frontend** và **Python FastAPI/ML service**.
>
> Mục tiêu chất lượng của dự án: hướng tới **trên 9.5/10** theo checklist của giảng viên. Đây là mục tiêu triển khai, không phải cam kết điểm số; mọi tiêu chí phải có minh chứng chạy được và ghi trong báo cáo/demo.

## 1. Mục tiêu sản phẩm

Xây dựng một ứng dụng phân tích và dự báo giá cryptocurrency. Người dùng có thể xem dữ liệu, khám phá từng đồng coin, cấu hình một lần dự báo, xem biểu đồ kết quả và so sánh hiệu năng các mô hình Machine Learning.

Sản phẩm gồm hai phần độc lập nhưng tích hợp qua HTTP API:

- **Next.js**: giao diện, điều hướng, đăng ký/đăng nhập, quản lý phiên người dùng, hiển thị dữ liệu và kết quả dự báo.
- **Python FastAPI**: đọc/kiểm tra dữ liệu, tiền xử lý, Feature Engineering, huấn luyện/đánh giá mô hình hồi quy và phục vụ dự đoán.

Không được coi giao diện demo là mô hình đã chạy thật. Các giá trị mock phải được đánh dấu rõ ràng và không được trộn với kết quả inference/metrics thực tế.

## 2. Cấu trúc thư mục hiện tại

```text
BTL/
├── dataset/
│   └── about_top_cryptocurrencies_1B_information.csv
│
├── docs/
│   ├── requirement/
│   │   ├── topic.txt
│   │   └── Checklist_KHDLUD_v1 (...).xlsx
│   ├── README.md                 # Tài liệu này
│   └── AGENTS.md                 # Chỉ dẫn triển khai UI/Next.js cho coding agent
│
├── nextjs/
│   ├── docs/
│   │   ├── reference_images_ui/  # 6 ảnh giao diện tham chiếu từ Stitch
│   │   ├── CHECKLIST.md          # Agent phải tạo/cập nhật trước khi code
│   │   └── PLAN.md               # Agent phải tạo/cập nhật trước khi code
│   └── ...                       # Next.js application
│
└── python/
    ├── docs/
    │   ├── CHECKLIST.md          # Agent Python phải tạo/cập nhật trước khi code
    │   └── PLAN.md               # Agent Python phải tạo/cập nhật trước khi code
    └── ...                       # FastAPI + data/ML pipeline
```

Các file `CHECKLIST.md` và `PLAN.md` trong hai thư mục con là deliverables bắt buộc của giai đoạn chuẩn bị. Nếu chưa tồn tại, coding agent phải tạo chúng; nếu đã tồn tại, phải đọc và cập nhật, không ghi đè mất tiến độ cũ.

## 3. Nguồn thông tin chuẩn (Source of Truth)

Khi có xung đột hoặc thiếu thông tin, xử lý theo thứ tự:

1. `docs/requirement/topic.txt`: tên đề tài và mô tả đề tài chính thức.
2. File checklist thực tế trong `docs/requirement/`: rubric và điều kiện chấm điểm của giảng viên.
3. `dataset/about_top_cryptocurrencies_1B_information.csv`: dữ liệu gốc duy nhất đang được chỉ định cho dự án; phải tự đọc và profiling.
4. Sáu ảnh trong `nextjs/docs/reference_images_ui/`: nguồn tham chiếu trực quan cho giao diện.
5. README, PLAN, CHECKLIST và mã nguồn hiện có: mô tả kiến trúc/quyết định đã được triển khai.

**Lưu ý về workbook checklist:** ảnh cấu trúc thư mục hiển thị tên `Checklist_KHDLUD_v1 (3).xlsx`, trong khi workbook đã được đính kèm và kiểm tra ở phiên làm việc này có tên `Checklist_KHDLUD_v1 (2).xlsx`. Khi chạy trong workspace thật, agent phải mở đúng file hiện có trong `docs/requirement` và xác nhận nội dung/sheet trước khi lập kế hoạch; không mặc định hai bản giống nhau.

## 4. Rubric và mục tiêu điểm

Workbook được kiểm tra có hai sheet:

- `Nhóm 01 người`: phần cải tiến mô hình có 10 vị trí mô hình.

Agent phải chọn đúng sheet theo số thành viên thực tế. Không tự đoán số thành viên. Checklist có các nhóm tiêu chí lớn:

| Nhóm tiêu chí | Nội dung cần có |
|---|---|
| Xử lý dữ liệu | Thu thập dữ liệu từ nhiều nguồn, tạo nhãn/target, tiền xử lý, thống kê dữ liệu mẫu |
| Đánh giá mô hình | Đề xuất tiêu chí đánh giá; thống kê và phân tích lỗi |
| Cải tiến mô hình | Xây dựng, so sánh và cải tiến đủ số mô hình theo sheet áp dụng |
| Đóng gói mô hình | Video demo 5–10 phút; ngữ cảnh/người dùng cụ thể; quy trình nghiệp vụ; chỉ số đủ cơ sở đánh giá khả năng ứng dụng |

Để hướng tới điểm cao, mỗi tiêu chí phải có **artifact/minh chứng**: bảng dữ liệu, biểu đồ EDA, code pipeline, log tham số, bảng metrics, phân tích residual, API chạy được, ảnh chụp giao diện và kịch bản/video demo. Không chỉ đánh dấu hoàn thành bằng lời.

Rubric có yêu cầu thu thập từ nhiều nguồn. Kaggle CSV là nguồn được chỉ định; agent cần nghiên cứu và tích hợp ít nhất một nguồn dữ liệu độc lập, phù hợp, có thể truy xuất và ghi rõ nguồn/license/thời điểm lấy. Chỉ kết hợp dữ liệu khi có thể căn chỉnh hợp lệ về symbol, timestamp, đơn vị và định nghĩa trường. Nếu nguồn bổ sung chỉ dùng để đối chiếu/EDA thì phải nói rõ; không được giả vờ rằng đã hợp nhất vào tập train.
Lưu ý chưa cần video demo vội, user sẽ tự quay sau




## 5. Kiến trúc tổng thể

```mermaid
flowchart TB
    U[User / Browser] --> N[Next.js Application]
    N --> UI[UI Pages & Components]
    N --> AUTH[Better Auth]
    AUTH --> DB[(Neon PostgreSQL)]
    N -->|HTTP API| API[Python FastAPI]
    API --> INGEST[Dataset Audit & Data Pipeline]
    INGEST --> CSV[(Kaggle CSV)]
    INGEST --> EXT[(Independent Data Source)]
    API --> FE[Preprocessing & Feature Engineering]
    FE --> TRAIN[Training / Validation / Testing]
    TRAIN --> MODELS[Versioned Model Artifacts]
    API --> INF[Inference & Evaluation]
    MODELS --> INF
    INF -->|JSON: forecasts, metrics, metadata| N
    N --> DB
```

### Trách nhiệm từng tầng

| Thành phần | Trách nhiệm | Không nên làm |
|---|---|---|
| Next.js | UI, auth flow, gọi API, hiển thị dữ liệu/biểu đồ, form và trạng thái | Tự tính toán/huấn luyện ML trong trình duyệt |
| Better Auth | Session, register/login, password reset, email verification theo cấu hình | Tự tạo auth system thứ hai song song |
| Neon PostgreSQL | User/auth tables; tùy nhu cầu lưu prediction history và metadata nhỏ | Lưu toàn bộ CSV hoặc model binary lớn vào DB nếu không có lý do rõ ràng |
| Resend | Gửi email xác minh và đặt lại mật khẩu qua server-side email callback | Để lộ API key ở client hoặc gửi password trong email |
| FastAPI | Dataset/profile endpoints, model metadata, inference, evaluation và health check | Phụ thuộc vào state trong trình duyệt |
| CSV/raw data | Nguồn dữ liệu gốc, bất biến | Sửa hoặc ghi đè file gốc trong lúc preprocessing |

## 6. Quy trình bắt buộc đối với dataset

Tên file có chuỗi `1B` **không chứng minh** file có một tỷ bản ghi. Agent phải kiểm tra file thực tế và ghi lại kết quả.

Trước khi chọn mô hình hoặc xây UI dựa trên schema, Python agent phải:

1. Đọc `topic.txt` và toàn bộ metadata/header của CSV.
2. Xác định encoding, delimiter, số dòng thực tế, kích thước file, tên cột, kiểu dữ liệu, tỷ lệ null, số bản ghi trùng, số cryptocurrency và khoảng thời gian.
3. Kiểm tra xem dữ liệu có cột thời gian và chuỗi giá lịch sử hay chỉ là dữ liệu mô tả/metadata.
4. Xác định đơn vị tiền tệ, ý nghĩa từng trường, tần suất dữ liệu, quy ước timestamp và khóa định danh coin.
5. Nếu file lớn, dùng đọc theo chunks/streaming; không nạp toàn bộ vào RAM một cách thiếu kiểm soát.
6. Giữ nguyên raw CSV; lưu dữ liệu đã xử lý sang thư mục/artifact riêng, ưu tiên định dạng hiệu quả như Parquet khi phù hợp.
7. Xuất báo cáo audit dataset và quyết định feature/target có căn cứ.

Nếu CSV không có giá lịch sử theo thời gian hoặc không có trường giá phù hợp để tạo target, **không được giả lập chuỗi giá từ metadata**. Phải tìm nguồn dữ liệu lịch sử độc lập phù hợp, ghi nguồn và cách căn chỉnh; sau đó mới quyết định phạm vi train. Nếu không tìm được dữ liệu hợp lệ, báo blocker và đề xuất điều chỉnh thực chất, không tạo kết quả ML giả.

## 7. Định nghĩa bài toán ML

Tên đề tài là dự đoán giá cryptocurrency, nhưng target cuối cùng phải được quyết định sau khi audit dữ liệu.

Nếu dataset có chuỗi giá lịch sử hợp lệ, một hướng mặc định có thể đánh giá là dự đoán giá đóng cửa ở thời điểm kế tiếp (next-step price regression). Tuy nhiên, chỉ dùng `Close` nếu cột này thực sự tồn tại và được xác nhận đúng nghĩa. Nếu không, phải nêu rõ target thay thế và lý do.

Ví dụ khái niệm (không phải schema cố định):

- Input: lịch sử OHLCV/market features của một coin trong cửa sổ quá khứ, cùng lag/rolling/technical features chỉ tính từ quá khứ.
- Target: giá numeric ở thời điểm tương lai được định nghĩa rõ.
- Output: symbol, thời điểm forecast, horizon, predicted value, đơn vị, model/version và metadata cần thiết.

Yêu cầu chống leakage:

- Chia train/validation/test theo thứ tự thời gian; không random shuffle cho time series.
- Fit scaler/encoder/feature selector chỉ trên train.
- Mỗi rolling/lag feature chỉ sử dụng dữ liệu đã có tại thời điểm dự đoán.
- Hyperparameter tuning chỉ dựa trên train/validation; test chỉ dùng đánh giá cuối cùng.
- Với dự báo nhiều bước, mô tả rõ direct, recursive hoặc multi-output strategy.
- So sánh với baseline đơn giản, ví dụ persistence/last observed value, khi phù hợp.

Metrics nên được chọn theo phân phối dữ liệu và nghiệp vụ: MAE, RMSE, MAPE hoặc sMAPE (xử lý trường hợp giá bằng/gần 0), R², thời gian train/inference. Không đưa ra confidence interval nếu chưa có phương pháp ước lượng và kiểm định tương ứng.

Số mô hình phải theo đúng sheet rubric. Mỗi dòng mô hình cần có cấu hình/siêu tham số, cách cải tiến khác biệt, metrics trên cùng test protocol và nhận xét. Không tính các bản sao đổi tên là mô hình/cải tiến độc lập.

## 8. Next.js, Auth và Neon

Next.js là lớp trình bày và điều phối request. Trước khi sửa, agent phải khảo sát cấu trúc app, package manager, routing, UI library và các dependency hiện có; ưu tiên tái sử dụng thay vì cài thêm thư viện trùng chức năng.

Auth bắt buộc:

- Login.
- Register.
- Forgot password.
- Reset password qua token/link gửi email.
- Tích hợp Better Auth và Neon PostgreSQL theo adapter/schema phù hợp với phiên bản dependency đang dùng.
- Tích hợp Resend ở phía server cho email reset password và các email xác minh cần thiết.
- Có loading, success, error, validation và trạng thái token hết hạn/không hợp lệ.
- Không trả lộ secret, reset token hoặc thông tin nhạy cảm vào log/client.

Không tự giả định project đã cấu hình dependency nào. Hãy kiểm tra `package.json`, lockfile, env và schema hiện có trước khi cài/sửa.

## 9. Next.js ↔ FastAPI và CORS

- Python service phải có base URL cấu hình bằng environment variable, ví dụ `PYTHON_API_BASE_URL`; không hardcode `localhost` trong code production.
- Nếu browser gọi trực tiếp FastAPI, FastAPI phải cấu hình CORS với danh sách origin cụ thể của Next.js. Không dùng wildcard `*` khi bật credential/cookie.
- Nếu dùng Next.js Route Handler làm BFF/proxy, vẫn phải mô tả rõ luồng request, timeout, lỗi và env; không tạo proxy vòng lặp.
- Quy định rõ nơi xác thực session; các endpoint cần đăng nhập phải được kiểm tra server-side, không chỉ ẩn nút trên UI.
- Request/response giữa hai service phải có schema typed và validation tương ứng (ví dụ TypeScript/Zod phía Next.js, Pydantic phía FastAPI).
- Có timeout, error mapping, loading state, retry hợp lý và health check.
- Chỉ expose các URL public cần thiết; không expose database URL, Resend key hoặc private service credentials.

## 10. Quy ước tài liệu và thực thi theo phase

Hai phần có tài liệu riêng:

```text
nextjs/docs/CHECKLIST.md
nextjs/docs/PLAN.md
python/docs/CHECKLIST.md
python/docs/PLAN.md
```

Trước khi viết code:

1. Đọc tài liệu gốc và kiểm tra code hiện tại.
2. Tạo/cập nhật `CHECKLIST.md` của cả hai phần, chuyển yêu cầu thành các task có trạng thái và minh chứng nghiệm thu.
3. Tạo/cập nhật `PLAN.md` của cả hai phần, xác định phase, thứ tự, dependency, file/deliverable dự kiến và tiêu chí hoàn thành.
4. Đảm bảo hai PLAN không mâu thuẫn về API contract, dataset schema, model/target và env.
5. Chỉ bắt đầu code sau khi hai cặp tài liệu đã được cập nhật.

Sau mỗi phase, cập nhật trạng thái CHECKLIST và PLAN, ghi rõ test đã chạy, kết quả, vấn đề còn tồn tại. Không đánh dấu Done nếu chưa có minh chứng.

## 11. Biến môi trường và secrets

Tạo/cập nhật `.env.example` (chỉ placeholder, không có secret thật). Tên biến thực tế phải nhất quán giữa docs và code. Các nhóm biến dự kiến:

- Neon/PostgreSQL connection string.
- Better Auth secret và public/base URL cần thiết.
- Resend API key và sender address đã xác minh.
- Python API base URL.
- CORS allowed origins cho FastAPI.

Không commit `.env.local`, API key, DB password, auth secret hoặc dữ liệu nhạy cảm. Không copy giá trị thật vào README/PLAN/CHECKLIST.

## 12. Definition of Done

Dự án chỉ được coi là hoàn tất khi:

- Đọc và xác minh đúng topic, checklist và dataset thực tế.
- Dataset audit, EDA, preprocessing, target/label và feature engineering có thể tái lập.
- Thu thập nhiều nguồn có provenance và cách căn chỉnh được giải thích.
- Đủ số mô hình theo đúng sheet nhóm; có baseline, tuning/improvement, metrics và error analysis.
- Có test protocol chống leakage và test set độc lập theo thời gian.
- FastAPI chạy được, có health check và endpoint dự đoán/metrics thật.
- Next.js chạy được; sáu màn hình tham chiếu được triển khai; auth flow hoạt động với Better Auth, Neon và Resend.
- CORS và API integration được kiểm thử ở môi trường local; env mẫu và hướng dẫn chạy rõ ràng.
- Không còn dữ liệu giả được trình bày như kết quả thực nghiệm.
- Có báo cáo, bằng chứng theo từng tiêu chí rubric và kịch bản video demo 5–10 phút.

## 13. Hướng dẫn chạy

### Model theo từng cryptocurrency

`python/pipeline/train_multi_coin.py` train độc lập từng symbol có trong `python/data/crypto_ohlcv.csv`; mỗi symbol được chia theo thời gian 60/20/20, chọn model theo validation RMSE và lưu scaler/model/metrics riêng. Cache hiện có 13 symbol. `POST /api/predict` chọn bundle bằng `symbol`, còn `GET /api/models/performance?symbol=ETH` trả kết quả coin tương ứng. Không train trong request của người dùng. Pipeline lưu pickle gốc `models.pkl` và serving bundle `models.pkl.gz`; FastAPI nạp bản gzip, còn `.vercelignore` loại pickle thô khỏi Function bundle.

API production đang deploy tại `https://api-khdl-group39.vercel.app`. `/health` đã xác nhận runtime scikit-learn 1.9.1; smoke test BTC/M1/1 ngày, ETH/M4/7 ngày và SOL/M10/30 ngày đều trả HTTP 200 cùng schedule đúng độ dài.

Lệnh chạy cụ thể phụ thuộc cấu trúc và dependency thực tế trong hai thư mục. Coding agent phải kiểm tra script/config hiện có rồi ghi lệnh chính xác vào:

- `nextjs/docs/PLAN.md` hoặc README riêng của Next.js.
- `python/docs/PLAN.md` hoặc README riêng của Python.

Không tự bịa lệnh, version hoặc file entrypoint khi chưa kiểm tra repository.
