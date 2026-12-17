# Next.js Frontend — CHECKLIST

## Phase 0: Audit & Planning
- [x] Inspect all 6 Stitch screenshots in `nextjs/docs/reference_images_ui/`
- [x] Create `nextjs/docs/PLAN.md` (with UI Reference Map) and `nextjs/docs/CHECKLIST.md`

## Phase 1: Scaffold & Design System
- [ ] Initialize Next.js App Router (TypeScript, Tailwind CSS)
- [ ] Configure design tokens matching Stitch light theme (`#F8FAFC`, `#FFFFFF`, `#1D4ED8`, `#E2E8F0`)
- [ ] Install `lucide-react`, `recharts`, `better-auth`, `pg`, `resend`

## Phase 2: App Shell & 6 Stitch Pages
- [ ] App Shell: Sidebar (6 nav items + Dataset card) & Topbar (Breadcrumb, Search, Date Range, UTC, User)
- [ ] `/` — Overview Dashboard
- [ ] `/explorer` — Cryptocurrency Explorer
- [ ] `/predict` — Price Prediction Workspace
- [ ] `/models` — Model Performance
- [ ] `/historical` — Historical Data Explorer
- [ ] `/about` — About Project

## Phase 3: Authentication (Better Auth + Neon + Resend)
- [ ] Configure `lib/auth.ts` (Better Auth + Neon `pg` Pool + Resend `sendResetPassword`)
- [ ] Create `/api/auth/[...all]/route.ts`
- [ ] Build `/login`, `/register`, `/forgot-password`, `/reset-password`

## Phase 4: FastAPI Integration
- [ ] Create typed API client in `lib/api.ts` using `PYTHON_API_BASE_URL`
- [ ] Connect all 6 pages to FastAPI endpoints with loading/error states
- [ ] Create `nextjs/.env.example`

## Phase 5: Verification & Build
- [ ] Run `npm run lint` and `npm run build`
- [ ] Verify all pages render cleanly with zero console/type errors
