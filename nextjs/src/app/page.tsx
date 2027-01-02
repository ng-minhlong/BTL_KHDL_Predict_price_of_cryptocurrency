import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  BarChart3,
  Check,
  Database,
  LineChart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const highlights = [
  { value: "13", label: "Crypto assets" },
  { value: "10", label: "Model configurations" },
  { value: "30 days", label: "Forecast horizon" },
];

const capabilities = [
  {
    icon: Database,
    title: "Explore market data",
    text: "Inspect historical prices, returns, volatility, and market signals across the supported assets.",
    href: "/explorer",
    link: "Explore the data",
  },
  {
    icon: LineChart,
    title: "Create a forecast",
    text: "Choose a cryptocurrency, compare model configurations, and view a daily forecast schedule.",
    href: "/predict",
    link: "Open predictions",
  },
  {
    icon: BarChart3,
    title: "Review model results",
    text: "Compare validation and test metrics, then inspect residuals and the limits of the results.",
    href: "/models",
    link: "View evaluation",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fd] text-[#10213d]">
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label="QuantCrypto home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1749d1] text-white shadow-lg shadow-blue-900/15">
            <TrendingUp className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-extrabold tracking-tight">QuantCrypto</span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#75839b]">Research Lab</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-[#52627c] md:flex">
          <Link href="#features" className="transition hover:text-[#1749d1]">Platform</Link>
          <Link href="/models" className="transition hover:text-[#1749d1]">Models</Link>
          <Link href="/about" className="transition hover:text-[#1749d1]">Methodology</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/login" className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[#52627c] transition hover:bg-white hover:text-[#1749d1] sm:inline-flex">
            Sign in
          </Link>
          <Link href="/home" className="inline-flex items-center gap-2 rounded-xl bg-[#1749d1] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#103bb1] sm:text-sm">
            Open dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:px-10 lg:pb-28 lg:pt-20">
        <div className="pointer-events-none absolute -left-48 top-0 h-[520px] w-[520px] rounded-full bg-blue-200/30 blur-3xl" />
        <div className="relative z-[1] max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/85 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1749d1] shadow-sm sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Data science for digital assets
          </div>
          <h1 className="text-[2.75rem] font-black leading-[1.05] tracking-[-0.055em] text-[#10213d] sm:text-6xl lg:text-[4.4rem]">
            See the signal.
            <span className="mt-1 block text-[#1749d1]">Understand the forecast.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#66748d] sm:text-lg sm:leading-8">
            Explore cryptocurrency market data, compare forecasting models, and inspect every prediction in one clear research workspace.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/home" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1749d1] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#103bb1]">
              Explore the dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/predict" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce4f1] bg-white px-6 py-3.5 text-sm font-bold text-[#263b5d] transition hover:border-blue-200 hover:text-[#1749d1]">
              Try a prediction <TrendingUp className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#7b879b]">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-600" /> Historical data exploration</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-600" /> Transparent model evaluation</span>
          </div>
        </div>

        <div className="relative z-[1] mx-auto w-full max-w-[560px] lg:justify-self-end">
          <div className="absolute -right-4 -top-7 h-32 w-32 rounded-full bg-cyan-200/50 blur-3xl" />
          <div className="absolute -bottom-6 -left-8 h-36 w-36 rounded-full bg-indigo-200/50 blur-3xl" />
          <div className="relative rounded-[1.7rem] border border-white bg-white/90 p-3 shadow-[0_32px_90px_-38px_rgba(24,55,112,0.32)] sm:p-4">
            <div className="rounded-[1.25rem] bg-[#f8faff] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#7b879b]"><Activity className="h-4 w-4 text-[#1749d1]" /> MARKET SNAPSHOT</div>
                  <div className="mt-3 text-sm font-bold text-[#253959]">Normalized asset performance</div>
                  <div className="mt-1 text-[11px] text-[#8793a7]">Illustrative index · base 100</div>
                </div>
                <span className="rounded-lg border border-blue-100 bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#1749d1]">90D VIEW</span>
              </div>

              <div className="relative mt-6 h-48 overflow-hidden rounded-xl border border-[#e8edf6] bg-white px-3 pt-4 sm:h-56 sm:px-5">
                <div className="absolute inset-0 flex flex-col justify-between px-3 py-5 sm:px-5">
                  {[0, 1, 2, 3].map((line) => <div key={line} className="border-t border-dashed border-[#e8edf6]" />)}
                </div>
                <div className="absolute bottom-3 left-4 right-4 flex justify-between text-[9px] font-medium text-[#a1adbf] sm:left-6 sm:right-6">
                  <span>OCT 01</span><span>OCT 30</span><span>NOV 29</span><span>DEC 29</span>
                </div>
                <svg className="absolute inset-x-3 top-4 h-[calc(100%-2.2rem)] w-[calc(100%-1.5rem)] sm:inset-x-5 sm:w-[calc(100%-2.5rem)]" viewBox="0 0 460 190" fill="none" preserveAspectRatio="none" aria-label="Illustrative normalized crypto index chart">
                  <defs>
                    <linearGradient id="landing-blue-fill" x1="230" y1="0" x2="230" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor="#2f66e6" stopOpacity=".18"/><stop offset="1" stopColor="#2f66e6" stopOpacity="0"/></linearGradient>
                  </defs>
                  <path d="M0 159 C27 152 35 132 58 141 S91 159 111 128 S144 118 159 126 S190 144 207 96 S240 106 257 90 S288 113 309 73 S341 68 356 83 S386 90 402 45 S438 39 460 19 V190 H0 Z" fill="url(#landing-blue-fill)"/>
                  <path d="M0 159 C27 152 35 132 58 141 S91 159 111 128 S144 118 159 126 S190 144 207 96 S240 106 257 90 S288 113 309 73 S341 68 356 83 S386 90 402 45 S438 39 460 19" stroke="#2f66e6" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M0 147 C34 145 46 138 68 146 S106 148 130 137 S163 135 184 141 S212 130 235 137 S270 118 294 127 S330 111 354 119 S389 99 412 104 S443 90 460 88" stroke="#12a782" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 6"/>
                  <circle cx="460" cy="19" r="5" fill="#2f66e6" stroke="white" strokeWidth="3"/>
                </svg>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { symbol: "BTC", name: "Bitcoin", color: "bg-[#f7931a]", change: "+8.4%" },
                  { symbol: "ETH", name: "Ethereum", color: "bg-[#627eea]", change: "+5.1%" },
                  { symbol: "SOL", name: "Solana", color: "bg-[#8b5cf6]", change: "+12.7%" },
                ].map((coin) => (
                  <div key={coin.symbol} className="rounded-xl border border-[#edf1f7] bg-white p-2.5 sm:p-3">
                    <div className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${coin.color}`} /><span className="text-[10px] font-extrabold text-[#263b5d]">{coin.symbol}</span></div>
                    <div className="mt-1 text-[9px] text-[#8995a8]">{coin.name}</div>
                    <div className="mt-2 text-[11px] font-bold text-emerald-600">{coin.change}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -left-5 bottom-16 hidden items-center gap-3 rounded-2xl border border-[#eaf0f7] bg-white p-3.5 shadow-xl shadow-slate-900/10 sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ArrowDownRight className="h-5 w-5 rotate-180" /></span>
              <span><span className="block text-[10px] font-semibold text-[#8190a7]">MODEL COMPARISON</span><span className="mt-0.5 block text-xs font-extrabold text-[#233756]">10 configurations</span></span>
            </div>
            <div className="absolute -right-3 top-20 hidden items-center gap-2 rounded-xl border border-[#eaf0f7] bg-white px-3 py-2.5 shadow-xl shadow-slate-900/10 sm:flex">
              <ShieldCheck className="h-4 w-4 text-[#1749d1]" /><span className="text-[10px] font-bold text-[#53627a]">Validation-first</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e8edf5] bg-white/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#e8edf5] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-10">
          {highlights.map((item) => (
            <div key={item.label} className="flex items-center justify-center gap-3 py-5 sm:py-6">
              <div className="text-xl font-black tracking-tight text-[#1749d1] sm:text-2xl">{item.value}</div>
              <div className="text-xs font-medium text-[#718098]">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1749d1]">One research workspace</div>
          <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#10213d] sm:text-4xl">From market data to model insight</h2>
          <p className="mt-4 text-sm leading-6 text-[#718098] sm:text-base">Follow the full analysis flow with tools for data exploration, forecasting, and evaluation.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {capabilities.map((item, index) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="group rounded-2xl border border-[#e4eaf3] bg-white p-6 shadow-[0_10px_35px_-28px_rgba(20,45,90,0.35)] transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1749d1]"><Icon className="h-5 w-5" /></span>
                  <span className="text-xs font-bold tracking-[0.16em] text-[#a1adbf]">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold tracking-tight text-[#233756]">{item.title}</h3>
                <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-[#718098]">{item.text}</p>
                <Link href={item.href} className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-[#1749d1]">
                  {item.link}<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
        <div className="relative overflow-hidden rounded-[1.6rem] bg-[#102b64] px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:px-14">
          <div className="pointer-events-none absolute -right-10 -top-32 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-24 h-56 w-56 rounded-full border border-white/10" />
          <div className="relative max-w-2xl">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">Built for clear analysis</div>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Start with the data. See how each model performs.</h2>
            <p className="mt-3 text-sm leading-6 text-blue-100/75">Open the workspace to explore the current market snapshot and continue into a forecast.</p>
          </div>
          <Link href="/home" className="relative mt-6 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#1749d1] transition hover:-translate-y-0.5 hover:bg-blue-50 lg:mt-0">
            Go to dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#e5ebf3] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-[#7c899e] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span className="font-bold text-[#263b5d]">QuantCrypto Research Lab</span>
          <span>Educational forecasting workspace · Not investment advice</span>
          <Link href="/about" className="font-semibold text-[#1749d1] hover:underline">Project methodology</Link>
        </div>
      </footer>
    </main>
  );
}
