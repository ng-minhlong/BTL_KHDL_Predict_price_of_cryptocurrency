# Python FastAPI & ML Pipeline — CHECKLIST

## Phase 0: Audit & Planning
- [x] Read `docs/README.md`, `docs/requirement/topic.txt`, `Checklist_KHDLUD_v1 (3).xlsx`
- [x] Audit `dataset/about_top_cryptocurrencies_1B_information.csv` (83 coins, `;` delimiter, static metadata)
- [x] Create `python/docs/PLAN.md` and `python/docs/CHECKLIST.md`

## Phase 1: Data Ingestion & Preprocessing
- [ ] Parse Kaggle CSV without modifying raw file
- [ ] Fetch historical daily OHLCV from Yahoo Finance (`yfinance`) for top 15 coins
- [ ] Align symbols, handle missing values, compute technical indicators (SMA, EMA, RSI, Bollinger, Volatility)
- [ ] Save processed dataset & metadata artifacts in `python/data/`

## Phase 2: ML Training & Evaluation (10 Models)
- [ ] Implement chronological train/val/test split (anti-leakage)
- [ ] Train & evaluate 10 distinct models (Baseline, Linear, Ridge, Lasso, RF, HGBR, XGB/ET, MLP)
- [ ] Compute MAE, RMSE, MAPE, R², residual distribution, and error over time
- [ ] Save trained model artifacts & evaluation metrics JSON in `python/artifacts/`

## Phase 3: FastAPI Service
- [ ] Create `python/app/main.py` with FastAPI & CORS middleware
- [ ] Implement `/health`, `/api/overview`, `/api/coins`, `/api/coins/{symbol}/history`
- [ ] Implement `/api/models/performance`, `/api/predict`, `/api/historical`
- [ ] Create `python/requirements.txt` and `python/.env.example`

## Phase 4: Verification
- [ ] Run training pipeline and verify all 10 models produce real metrics
- [ ] Start FastAPI server and verify all endpoints return valid JSON
