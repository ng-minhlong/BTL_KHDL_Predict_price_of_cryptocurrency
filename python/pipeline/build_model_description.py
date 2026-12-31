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

specs = [
    ("M1 · Persistence", "Close(t+1)=Close(t); không có tham số học.", "Naive baseline."),
    ("M2 · OLS", "LinearRegression; fit_intercept mặc định.", "Hồi quy tuyến tính."),
    ("M3 · Ridge α=1", "Ridge(alpha=1.0); L2 regularization.", "Cấu hình regularized tham chiếu."),
    ("M4 · Ridge tuned", "Ridge(alpha=0.01), chọn trên validation RMSE từ 5 alpha.", "Tham số validation-selected; deployed bundle mới."),
    ("M5 · Lasso α=.01", "Lasso(alpha=0.01, max_iter=5000); L1 regularization.", "Cấu hình L1."),
    ("M6 · Random Forest", "100 trees; max_depth=10; random_state=42.", "Ensemble bagging."),
    ("M7 · RF tuned", "100 trees; max_depth=8; min_samples_leaf=5; chọn trong 18 tổ hợp.", "Tham số validation-selected; deployed bundle mới."),
    ("M8 · HistGradientBoosting", "max_iter=150; learning_rate=0.05; random_state=42.", "Boosting."),
    ("M9 · ExtraTrees", "150 trees; max_depth=12; random_state=42.", "Ensemble randomized trees."),
    ("M10 · MLP", "hidden_layer_sizes=(64,32); max_iter=500; random_state=42.", "Chưa hội tụ hết max_iter; kết quả yếu."),
]
rows = []
for i, (name, params, note) in enumerate(specs, 1):
    m = by_id[f"M{i}"]
    result = f"MAE ${m['mae']:,.2f} | RMSE ${m['rmse']:,.2f} | MAPE {m['mape']:.4f}% | R² {m['r2']:.4f} | Val RMSE ${m['validation_rmse']:,.2f}"
    rows.append((name, params, result, note))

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

if metrics.get("by_symbol"):
    ws2 = wb.create_sheet("Best model by coin")
    ws2.append(["Symbol", "Selected model", "Selection basis", "Validation RMSE", "Test MAE", "Test RMSE", "Test MAPE (%)", "Test R²", "Train / validation / test rows"])
    for symbol, payload in sorted(metrics["by_symbol"].items()):
        best = next(m for m in payload["models"] if m["id"] == payload["best_model_id"])
        ws2.append([symbol, f"{best['id']} · {best['name']}", "Lowest validation RMSE", best["validation_rmse"], best["mae"], best["rmse"], best["mape"], best["r2"],
                    f"{payload['split']['train_rows']} / {payload['split']['validation_rows']} / {payload['split']['test_rows']}"])
    ws2.freeze_panes = "A2"
    ws2.auto_filter.ref = f"A1:I{ws2.max_row}"
    ws2.sheet_view.showGridLines = False
    for i, width in enumerate([12, 42, 24, 18, 18, 18, 18, 14, 28], 1):
        ws2.column_dimensions[get_column_letter(i)].width = width
    for cell in ws2[1]:
        cell.fill = PatternFill("solid", fgColor=navy)
        cell.font = Font(color="FFFFFF", bold=True, size=10)
        cell.alignment = Alignment(vertical="center", wrap_text=True)
    for row in ws2.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            if row[0].row % 2 == 0:
                cell.fill = PatternFill("solid", fgColor="F1F6F8")
    ws2.row_dimensions[1].height = 32

OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
