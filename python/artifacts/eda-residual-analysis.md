# Dataset EDA and residual analysis

Generated from the current cached data and current serving metrics.

## Dataset profile

- Shape: 9,490 rows × 34 columns; 13 symbols.
- Coverage: 2024-12-17 to 2026-12-17.
- Duplicate (symbol, date) rows: 0; missing Close rows: 0. Calendar date 2026-12-16 is absent for all 13 symbols (730 observations per symbol).
- Source: Yahoo Finance through yfinance for OHLCV. Kaggle CSV is static metadata, not historical prices.
- BTC Close: mean $87,460.67; median $86,104.71; std $18,268.11; range $43,018.34–$124,752.53.

## Test residuals

- Selected model: M1 by validation RMSE; chronological split sizes: {'train_rows': 419, 'validation_rows': 140, 'test_rows': 140, 'train_end': '2026-03-10', 'validation_end': '2026-07-28', 'test_start': '2026-07-29', 'test_end': '2026-12-15'}.
- Residual = actual − predicted; mean $-134.94, median $-16.82, SD $1,804.03.
- Positive residuals (underprediction): 67; negative (overprediction): 73.
- APE mean 1.762%; median 0.941%; 95th percentile 6.311%.

### Largest absolute percentage errors

| Date | Actual | Predicted | Residual | APE |
|---|---:|---:|---:|---:|
| 2026-12-03 | $45,358.29 | $52,760.89 | $-7,402.60 | 16.32% |
| 2026-12-02 | $52,760.89 | $58,867.99 | $-6,107.10 | 11.58% |
| 2026-12-09 | $46,876.63 | $50,420.13 | $-3,543.50 | 7.56% |
| 2026-12-05 | $46,408.95 | $43,018.34 | $3,390.61 | 7.31% |
| 2026-08-20 | $78,335.19 | $73,032.76 | $5,302.43 | 6.77% |
| 2026-08-18 | $69,266.19 | $64,680.71 | $4,585.48 | 6.62% |
| 2026-11-13 | $64,128.05 | $68,249.27 | $-4,121.22 | 6.43% |
| 2026-09-20 | $86,602.91 | $81,142.61 | $5,460.30 | 6.30% |
| 2026-12-08 | $50,420.13 | $47,297.52 | $3,122.61 | 6.19% |
| 2026-11-04 | $75,942.12 | $80,405.29 | $-4,463.17 | 5.88% |

## Interpretation

The residual series shows both overprediction and underprediction. Large APE dates identify stress windows for qualitative review; they do not prove a cause. Evaluation covers one BTC chronological test window only. It is not evidence of profitable trading or performance across other coins/regimes.

