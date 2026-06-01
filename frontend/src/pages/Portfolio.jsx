import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

// ── mini sparkline bars (decorative) ─────────────────────────────────────────
function SparkBars({ positive }) {
  const heights = positive
    ? [3, 5, 4, 7, 6, 9, 8, 10, 9, 12]
    : [12, 10, 11, 8, 9, 6, 7, 4, 5, 3];
  return (
    <div className="flex items-end gap-[2px] h-5">
      {heights.map((h, i) => (
        <div
          key={i}
          className="w-[3px] rounded-sm transition-all"
          style={{
            height: `${h}px`,
            background: positive
              ? `rgba(34,197,94,${0.3 + i * 0.07})`
              : `rgba(239,68,68,${0.3 + i * 0.07})`,
          }}
        />
      ))}
    </div>
  );
}

// ── summary stat card ─────────────────────────────────────────────────────────
function SummaryCard({ label, value, accent, sub }) {
  return (
    <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
      <span className="text-[10px] text-white/30 mono uppercase tracking-widest">{label}</span>
      <span className={`text-xl font-black mono ${accent}`}>{value}</span>
      {sub && <span className="text-[10px] text-white/20 mono">{sub}</span>}
    </div>
  );
}

// ── section divider ───────────────────────────────────────────────────────────
function SectionHeader({ icon, title, count }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="text-sm">{icon}</span>
      <h2 className="text-xs font-black uppercase tracking-widest text-white/50">{title}</h2>
      {count !== undefined && (
        <span className="text-[10px] mono text-white/20 border border-white/10 px-2 py-0.5 rounded-full">
          {count}
        </span>
      )}
      <div className="flex-1 h-px bg-white/[0.06]" />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════
export default function Portfolio() {
  const [stocks,    setStocks]    = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading,   setLoading]   = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [portfolioRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/portfolio`),
        axios.get(`${API}/portfolio/analytics`),
      ]);

      const portfolioData = portfolioRes.data;
      setStocks(portfolioData.stocks || portfolioData || []);

      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error("Portfolio error:", err);
      setStocks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const pnlColor = (val) => (val >= 0 ? "text-emerald-400" : "text-red-400");

  const cardGlow = (val) =>
    val >= 0
      ? "shadow-emerald-500/10 border-emerald-500/20"
      : "shadow-red-500/10 border-red-500/20";

  // ── derived ──────────────────────────────────────────────────────────────
  const totalPnl   = analytics?.total_profit_loss   ?? 0;
  const returnPct  = analytics?.profit_loss_percent ?? 0;
  const buyCount   = stocks.filter((s) => s.recommendation === "BUY").length;
  const sellCount  = stocks.filter((s) => s.recommendation === "SELL").length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800;900&display=swap');
        * { box-sizing: border-box; }
        body { background: #03050e; font-family: 'Syne', sans-serif; }
        .mono { font-family: 'Space Mono', monospace; }
        .grid-bg {
          background-color: #03050e;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px);
          background-size: 32px 32px;
        }
        .glass-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          backdrop-filter: blur(12px);
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .fade-up { animation: fadeUp .4s ease both; }
        @keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:.3} }
        .pulse-dot { animation: pulse-dot 2s ease infinite; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.1); border-radius:9px; }
      `}</style>

      <div className="min-h-screen grid-bg text-white">

        {/* ── header ──────────────────────────────────────────────── */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <span className="text-base">💼</span>
            <h1 className="text-base font-black tracking-tight">PORTFOLIO</h1>
            <span className="hidden sm:block text-[10px] text-white/30 mono border border-white/10 px-2 py-0.5 rounded-full">
              {stocks.length} ASSETS
            </span>
          </div>
          <div className="flex items-center gap-3">
            {loading && (
              <span className="text-[10px] text-blue-400 mono animate-pulse">SYNCING…</span>
            )}
            <span className="flex items-center gap-1.5 text-[10px] mono text-white/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot" />
              LIVE
            </span>
          </div>
        </header>

        <main className="px-6 py-8 max-w-7xl mx-auto">

          {/* ── summary strip ──────────────────────────────────────── */}
          {analytics && (
            <div className="fade-up mb-8">
              <SectionHeader icon="📊" title="Portfolio Summary" />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-4">
                <SummaryCard
                  label="Invested"
                  value={`₹${analytics.total_investment}`}
                  accent="text-white"
                />
                <SummaryCard
                  label="Current Value"
                  value={`₹${analytics.current_value}`}
                  accent="text-white"
                />
                <SummaryCard
                  label="Total P&L"
                  value={`₹${totalPnl}`}
                  accent={pnlColor(totalPnl)}
                />
                <SummaryCard
                  label="Return"
                  value={`${returnPct}%`}
                  accent={pnlColor(returnPct)}
                  sub={returnPct >= 0 ? "Profitable" : "At loss"}
                />
                <SummaryCard
                  label="Best Performer"
                  value={analytics.best_performer}
                  accent="text-emerald-400"
                />
              </div>

              {/* P&L progress bar */}
              <div className="glass-card rounded-2xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-white/30 mono uppercase tracking-widest">
                    Portfolio Health
                  </span>
                  <span className={`text-xs font-black mono ${pnlColor(returnPct)}`}>
                    {returnPct >= 0 ? "+" : ""}{returnPct}% overall return
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      returnPct >= 0
                        ? "bg-gradient-to-r from-emerald-600 to-emerald-400"
                        : "bg-gradient-to-r from-red-700 to-red-400"
                    }`}
                    style={{ width: `${Math.min(100, Math.abs(returnPct) * 5 + 20)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-[10px] mono text-white/20">
                  <span>BUY signals: {buyCount}</span>
                  <span>SELL signals: {sellCount}</span>
                  <span>Total: {stocks.length}</span>
                </div>
              </div>
            </div>
          )}

          {/* ── stock grid ─────────────────────────────────────────── */}
          <SectionHeader icon="📈" title="Holdings" count={stocks.length} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {stocks.length > 0 ? (
              stocks.map((s, idx) => {
                const isUp = (s.profit_loss ?? 0) >= 0;
                return (
                  <div
                    key={s.id || s.symbol || idx}
                    className={`fade-up glass-card relative p-5 rounded-2xl border backdrop-blur-lg
                      transition-all duration-200 hover:scale-[1.02] hover:shadow-lg ${cardGlow(s.profit_loss)}`}
                    style={{ animationDelay: `${idx * 35}ms` }}
                  >
                    {/* rec badge */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h2 className="text-lg font-black tracking-tight">{s.symbol}</h2>
                        {s.company_name && (
                          <p className="text-[10px] text-white/25 mono mt-0.5 line-clamp-1">{s.company_name}</p>
                        )}
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        s.recommendation === "BUY"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : s.recommendation === "SELL"
                          ? "bg-red-500/15 text-red-300 border-red-500/30"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      }`}>
                        {s.recommendation ?? "HOLD"}
                      </span>
                    </div>

                    {/* price row */}
                    <div className="flex items-end justify-between mb-3">
                      <div>
                        <p className="text-[10px] text-white/30 mono">LIVE</p>
                        <p className={`text-xl font-black mono ${isUp ? "text-emerald-400" : "text-red-400"}`}>
                          ₹{s.current_price}
                        </p>
                      </div>
                      <SparkBars positive={isUp} />
                    </div>

                    {/* meta row */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="bg-white/[0.04] rounded-lg px-3 py-2">
                        <p className="text-[9px] text-white/25 mono uppercase">Buy Price</p>
                        <p className="text-xs font-bold mono text-white/70">₹{s.buy_price}</p>
                      </div>
                      <div className="bg-white/[0.04] rounded-lg px-3 py-2">
                        <p className="text-[9px] text-white/25 mono uppercase">Quantity</p>
                        <p className="text-xs font-bold mono text-white/70">{s.quantity}</p>
                      </div>
                    </div>

                    {/* P&L bar */}
                    <div className="pt-3 border-t border-white/[0.05]">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-white/30 mono uppercase">P&L</span>
                        <span className={`text-[10px] font-bold mono ${pnlColor(s.profit_loss)}`}>
                          {s.profit_loss_percent}%
                        </span>
                      </div>
                      <p className={`text-base font-black mono mt-0.5 ${pnlColor(s.profit_loss)}`}>
                        {s.profit_loss >= 0 ? "+" : ""}₹{s.profit_loss}
                      </p>
                      <div className="mt-2 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isUp ? "bg-emerald-500" : "bg-red-500"}`}
                          style={{ width: `${Math.min(100, Math.abs(s.profit_loss_percent ?? 0) * 4 + 10)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              !loading && (
                <div className="col-span-4 flex flex-col items-center py-16 text-white/15">
                  <p className="mono text-sm">NO HOLDINGS FOUND</p>
                </div>
              )
            )}
          </div>

          {/* ── AI insight panel ──────────────────────────────────── */}
          {analytics && (
            <div className="mt-8 fade-up glass-card rounded-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-white/[0.06]">
                <span className="text-sm">🧠</span>
                <h2 className="text-xs font-black uppercase tracking-widest text-white/50">
                  AI Portfolio Insight
                </h2>
                <div className="flex-1 h-px bg-white/[0.06]" />
                <span className="text-[10px] mono text-white/20 border border-white/10 px-2 py-0.5 rounded-full">
                  AUTO-GENERATED
                </span>
              </div>
              <div className="px-6 py-5">
                <p className="text-sm text-white/60 leading-relaxed">
                  Your portfolio shows exposure across{" "}
                  <span className="text-white font-bold">{stocks.length} assets</span>.
                  Current performance is driven mainly by{" "}
                  <span className="text-emerald-400 font-bold">{analytics.best_performer}</span>.
                  Overall risk is moderate based on volatility of individual positions.
                  Consider diversification if one asset dominates gains.
                </p>
                <div className="flex gap-3 mt-4">
                  {[
                    { label: "BUY signals",  value: buyCount,  color: "text-emerald-400" },
                    { label: "SELL signals", value: sellCount, color: "text-red-400" },
                    { label: "Total assets", value: stocks.length, color: "text-white/60" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-white/[0.04] rounded-xl px-4 py-2 text-center">
                      <p className={`text-lg font-black mono ${color}`}>{value}</p>
                      <p className="text-[9px] text-white/25 mono uppercase">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </>
  );
}