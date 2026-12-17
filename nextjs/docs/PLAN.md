# Next.js Frontend — PLAN & UI Reference Map

## 1. UI Reference Map (6 Stitch Screenshots)
All 6 images in `nextjs/docs/reference_images_ui/` define the `QuantCrypto Research Lab` light-theme design system:
- **Palette**: Background `#F8FAFC`, Card `#FFFFFF`, Border `#E2E8F0`, Primary `#1D4ED8`, Positive `#10B981`, Negative `#EF4444`, Text `#0F172A` / `#64748B`.
- **App Shell**: Fixed left sidebar (`240px`, collapsible on mobile) with 6 nav links + bottom `DATASET` status card; Topbar with breadcrumb, page title, global search (`Search BTC, ETH, SOL...`), date range selector, UTC timestamp, and user avatar/auth menu.

| Screenshot | Route | Screen | Key Components |
|---|---|---|---|
| `Screenshot 2026-12-17 111902.png` | `/` | Overview Dashboard | 4 KPI cards, Normalized Multi-Asset Price Index (Base 100) line chart with asset & timeframe toggles, Cryptocurrency Market & Forecast Signals sortable/filterable table |
| `Screenshot 2026-12-17 111920.png` | `/explorer` | Cryptocurrency Explorer | Asset selector header + "Run Price Forecast" CTA, Historical Closing Price (90D) + SMA-20 line chart, Daily Percentage Returns bar chart, 24h Trading Volume bar chart, Descriptive Statistics & Volatility/Risk cards |
| `Screenshot 2026-12-17 111940.png` | `/predict` | Price Prediction Workspace | Left Forecast Configuration panel (Coin, Model, Horizon 1D/7D/30D, Training Window, Predict Price button), 5 summary KPIs, Forecast Trajectory chart (Actual + Forecast), Forecast Schedule table |
| `Screenshot 2026-12-17 112004.png` | `/models` | Model Performance | Top Performing Model banner, Cross-Model Error Metrics table (MAE, RMSE, MAPE, R², Status), Model Comparison bar chart, Actual vs Predicted line chart, Residual Error Distribution histogram, Absolute Percentage Error Over Time |
| `Screenshot 2026-12-17 112022.png` | `/historical` | Historical Data Explorer | Filter bar (Cryptocurrency, Start/End Date, Reset, Export CSV), OHLCV + Market Cap sortable table, pagination (`Showing 1-8 of N records`) |
| `Screenshot 2026-12-17 112037.png` | `/about` | About Project | Project Objective card + Kaggle link, Dataset Author / Primary Schema / Validation Split metadata cards, 4 methodology cards (Data Preprocessing, Feature Engineering, ML Methodology, Model Evaluation Methodology) |

## 2. Authentication & Database
- **Auth**: Better Auth (`/api/auth/[...all]`) with email/password login, register, forgot password, and reset password.
- **Database**: Neon PostgreSQL (`DATABASE_URL`) via `pg` / Better Auth adapter.
- **Email**: Resend (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`) server-side for password reset links.
- **Routes**: `/login`, `/register`, `/forgot-password`, `/reset-password`.

## 3. Phases
- **Phase 0**: Audit & create `PLAN.md` + `CHECKLIST.md`.
- **Phase 1**: Scaffold Next.js App Router + Tailwind CSS + Recharts + Lucide icons + Design tokens.
- **Phase 2**: App Shell (Sidebar, Topbar, Dataset Card) + all 6 Stitch UI pages.
- **Phase 3**: Better Auth + Neon PostgreSQL + Resend (`/login`, `/register`, `/forgot-password`, `/reset-password`).
- **Phase 4**: Typed FastAPI client (`PYTHON_API_BASE_URL`) + loading/empty/error states.
- **Phase 5**: Responsive polish, accessibility, lint, typecheck, and `next build`.
