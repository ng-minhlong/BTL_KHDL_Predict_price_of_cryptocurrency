"""Build the assignment's 10-row model description workbook from saved results."""
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs" / "assignment-output" / "Bang-mo-ta-chi-tiet-mo-hinh.xlsx"
metrics = json.loads((ROOT / "python" / "artifacts" / "model_metrics.json").read_text(encoding="utf-8"))
tuning_path = ROOT / "python" / "artifacts" / "tuning_report.json"
tuning = json.loads(tuning_path.read_text(encoding="utf-8")) if tuning_path.exists() else {}
by_id = {row["id"]: row for row in metrics["models"]}

rows = [
    ("M1 · Persistence", "Baseline: dự báo Close(t+1) = Close(t); không có tham số học.", "MAE $1,178.92 | RMSE $1,802.63 | MAPE 1.7618% | R² 0.9761", "Naive baseline; rất cạnh tranh ở MAE/MAPE."),
    ("M2 · OLS", "LinearRegression; fit intercept mặc định; không regularization.", "MAE $1,225.11 | RMSE $1,883.11 | MAPE 1.8528% | R² 0.9739", "Mốc hồi quy tuyến tính."),
    ("M3 · Ridge α=1", "Ridge(alpha=1.0); L2 regularization; scaler MinMax fit trên train.", "MAE $1,383.30 | RMSE $1,909.59 | MAPE 2.0391% | R² 0.9732", "Cấu hình regularized tham chiếu."),
    ("M4 · Ridge α=10", "Ridge(alpha=10.0); L2 mạnh hơn M3. Tuning riêng chọn α=0.01 từ 5 giá trị trên validation.", "Serving: MAE $1,866.16 | RMSE $2,690.07 | MAPE 2.7798% | R² 0.9468. Tuned α=.01 test RMSE $1,730.17.", "Tuning là thí nghiệm độc lập, chưa thay serving bundle."),
    ("M5 · Lasso α=.01", "Lasso(alpha=0.01, max_iter=5000); L1 regularization.", "MAE $1,199.26 | RMSE $1,730.62 | MAPE 1.7926% | R² 0.9780", "Best RMSE trong serving artifact cũ; M1 tốt hơn MAE/MAPE."),
    ("M6 · Random Forest", "100 cây; max_depth=10; random_state=42; n_jobs=-1.", "MAE $3,185.68 | RMSE $5,492.75 | MAPE 5.5256% | R² 0.7781", "Bagging cây quyết định."),
    ("M7 · RF preset", "200 cây; max_depth=15; min_samples_leaf=3; random_state=42.", "Serving: MAE $3,068.26 | RMSE $5,316.47 | MAPE 5.3307% | R² 0.7921. Tuned RF test RMSE $5,341.77.", "Tuned grid riêng chọn 100 cây/depth 8/leaf 5 theo validation."),
    ("M8 · HistGradientBoosting", "max_iter=150; learning_rate=0.05; random_state=42.", "MAE $3,214.79 | RMSE $5,258.79 | MAPE 5.5179% | R² 0.7966", "Boosting histogram."),
    ("M9 · ExtraTrees", "150 cây; max_depth=12; random_state=42; n_jobs=-1.", "MAE $3,255.03 | RMSE $5,607.31 | MAPE 5.6304% | R² 0.7687", "Ensemble ngẫu nhiên hóa ngưỡng phân tách."),
    ("M10 · MLP", "hidden_layer_sizes=(64,32); max_iter=500; random_state=42; scaler MinMax.", "MAE $26,291.55 | RMSE $27,546.46 | MAPE 38.9740% | R² -4.5811", "Kém rõ rệt trên holdout; không chọn triển khai."),
]

wb = Workbook()
ws = wb.active
ws.title = "Model details"
ws.append(["STT", "Tên mô hình", "Thông số (Siêu tham số)", "Kết quả đánh giá theo các chỉ số", "Chú giải"])
for i, row in enumerate(rows, 1):
    ws.append([i, *row])
ws.freeze_panes = "A2"
ws.auto_filter.ref = f"A1:E{ws.max_row}"
ws.sheet_view.showGridLines = False
widths = [8, 26, 58, 63, 54]
for i, width in enumerate(widths, 1):
    ws.column_dimensions[get_column_letter(i)].width = width
navy = "12324A"
for cell in ws[1]:
    cell.fill = PatternFill("solid", fgColor=navy)
    cell.font = Font(color="FFFFFF", bold=True, size=11)
    cell.alignment = Alignment(vertical="center", wrap_text=True)
for row in ws.iter_rows(min_row=2):
    for cell in row:
        cell.alignment = Alignment(vertical="top", wrap_text=True)
        cell.border = Border(bottom=Side(style="thin", color="D8E1E8"))
        if row[0].row % 2 == 0:
            cell.fill = PatternFill("solid", fgColor="F1F6F8")
    row[0].alignment = Alignment(horizontal="center", vertical="top")
    ws.row_dimensions[row[0].row].height = 60
ws.row_dimensions[1].height = 34
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.page_setup.orientation = "landscape"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 0
ws.print_title_rows = "1:1"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
