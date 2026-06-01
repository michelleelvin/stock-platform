import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

// ── tiny sparkline ──────────────────────────────────────────────────────────
function Sparkline({ bullish }) {
  const pts = bullish
    ? "0,18 8,14 16,16 24,10 32,12 40,6 48,8 56,4 64,2"
    : "0,2 8,6 16,4 24,10 32,8 40,14 48,12 56,16 64,18";
  return (
    <svg width="64" height="20" className="opacity-60">
      <polyline
        points={pts}
        fill="none"
        stroke={bullish ? "#22c55e" : "#ef4444"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ── badge ───────────────────────────────────────────────────────────────────
function Badge({ rec }) {
  const map = {
    BUY: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    SELL: "bg-red-500/20 text-red-300 border-red-500/30",
    HOLD: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  };
  return (
    <span
      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tracking-widest ${
        map[rec] ?? map.HOLD
      }`}
    >
      {rec ?? "HOLD"}
    </span>
  );
}

// ── stat card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, accent }) {
  return (
    <div className="glass-card flex flex-col gap-1 p-4 rounded-2xl">
      <span className="text-[11px] text-white/40 uppercase tracking-widest">
        {label}
      </span>
      <span className={`text-2xl font-black tabular-nums ${accent}`}>
        {value}
      </span>
    </div>
  );
}

// ── ticker tape ─────────────────────────────────────────────────────────────
function TickerTape({ stocks }) {
  if (!stocks.length) return null;
  const items = [...stocks, ...stocks];
  return (
    <div className="overflow-hidden whitespace-nowrap border-y border-white/[0.06] py-2 mb-6 text-xs font-mono text-white/50">
      <div className="inline-flex animate-ticker gap-10">
        {items.map((s, i) => (
          <span key={i} className="inline-flex items-center gap-1.5">
            <span className="text-white/70 font-semibold">{s.symbol}</span>
            <span
              className={
                s.recommendation === "BUY"
                  ? "text-emerald-400"
                  : s.recommendation === "SELL"
                  ? "text-red-400"
                  : "text-amber-400"
              }
            >
              ${s.price ?? "—"}
            </span>
            <span className="opacity-30">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ── heatmap tile ─────────────────────────────────────────────────────────────
function HeatTile({ stock, rank }) {
  const isBullish = stock.recommendation === "BUY";
  const isBearish = stock.recommendation === "SELL";

  const bg = isBullish
    ? "bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20"
    : isBearish
    ? "bg-red-500/10 border-red-500/20 hover:bg-red-500/20"
    : "bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20";

  return (
    <div
      className={`group relative p-4 rounded-2xl border transition-all duration-300 cursor-default ${bg}`}
    >
      <span className="absolute top-2 right-2 text-[9px] text-white/20 font-mono">
        #{rank + 1}
      </span>

      <div className="flex items-start justify-between mb-2">
        <h3 className="font-black text-base tracking-tight">{stock.symbol}</h3>
        <Badge rec={stock.recommendation} />
      </div>

      <p className="text-lg font-bold tabular-nums text-white/90 mb-2">
        ${stock.price ?? "—"}
      </p>

      <Sparkline bullish={isBullish} />

      <div
        className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none
        ${
          isBullish
            ? "shadow-[inset_0_0_30px_rgba(34,197,94,0.07)]"
            : isBearish
            ? "shadow-[inset_0_0_30px_rgba(239,68,68,0.07)]"
            : "shadow-[inset_0_0_30px_rgba(245,158,11,0.07)]"
        }`}
      />
    </div>
  );
}

// ── signal row ──────────────────────────────────────────────────────────────
function SignalRow({ s, type }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/[0.05] last:border-0 group">
      <div className="flex items-center gap-2">
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            type === "gain" ? "bg-emerald-400" : "bg-red-400"
          }`}
        />
        <span className="text-sm font-semibold group-hover:text-white transition-colors">
          {s.symbol}
        </span>
      </div>
      <span
        className={`text-sm font-bold tabular-nums ${
          type === "gain" ? "text-emerald-400" : "text-red-400"
        }`}
      >
        ${s.price ?? "—"}
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
export default function Dashboard() {
  const [symbols, setSymbols] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [pulse, setPulse] = useState(false);

  // ==============================
  // FETCH SYMBOLS FROM BACKEND
  // ==============================
  const fetchSymbols = async () => {
    try {
      const res = await axios.get(`${API}/portfolio`);
      const backendSymbols = res.data.map((item) => item.symbol.toUpperCase());
      setSymbols(backendSymbols);
    } catch (err) {
      console.error("Error fetching portfolio symbols:", err);
    }
  };

  // ==============================
  // FETCH MARKET DATA
  // ==============================
  const fetchMarket = async (symbolList) => {
    try {
      setLoading(true);
      const results = await Promise.all(
        symbolList.map(async (symbol) => {
          const res = await axios.get(`${API}/stock/${symbol}`);
          return res.data;
        })
      );
      setStocks(results);
      setLastUpdated(new Date());
      setPulse(true);
      setTimeout(() => setPulse(false), 800);
    } catch (err) {
      console.error("Market fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // INIT LOAD
  // ==============================
  useEffect(() => {
    fetchSymbols();
  }, []);

  // ==============================
  // RUN MARKET FETCH WHEN SYMBOLS CHANGE
  // ==============================
  useEffect(() => {
    if (!symbols.length) return;
    fetchMarket(symbols);
    const interval = setInterval(() => {
      fetchMarket(symbols);
    }, 15000);
    return () => clearInterval(interval);
  }, [symbols]);

  // ==============================
  // SORT + FILTER DATA
  // ==============================
  const sorted = [...stocks].sort((a, b) => (b.price || 0) - (a.price || 0));
  const gainers = stocks.filter((s) => s.recommendation === "BUY").slice(0, 5);
  const losers = stocks.filter((s) => s.recommendation === "SELL").slice(0, 5);

  const buyCount = stocks.filter((s) => s.recommendation === "BUY").length;
  const sellCount = stocks.filter((s) => s.recommendation === "SELL").length;
  const holdCount = stocks.filter(
    (s) => s.recommendation !== "BUY" && s.recommendation !== "SELL"
  ).length;

  const sentimentPct = stocks.length
    ? Math.round((buyCount / stocks.length) * 100)
    : 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800;900&display=swap');

        * { box-sizing: border-box; }

        body {
          background: #03050e;
          font-family: 'Syne', sans-serif;
        }

        .mono { font-family: 'Space Mono', monospace; }

        .grid-bg {
          background-color: #03050e;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 32px 32px;
        }

        .glass-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          backdrop-filter: blur(12px);
        }

        @keyframes ticker {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 28s linear infinite;
          will-change: transform;
        }

        @keyframes ping-once {
          0%   { transform: scale(1); opacity: 1; }
          70%  { transform: scale(2.2); opacity: 0; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        .ping-once { animation: ping-once 0.8s ease-out forwards; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.5s ease both; }

        .sentiment-fill {
          transition: width 1s cubic-bezier(.22,1,.36,1);
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 9px; }
      `}</style>

      <div className="min-h-screen grid-bg text-white">

        {/* TOP BAR */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              {pulse && (
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 ping-once" />
              )}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <h1 className="text-lg font-black tracking-tight">MARKET INTEL</h1>
            <span className="hidden sm:block text-[10px] text-white/30 mono border border-white/10 px-2 py-0.5 rounded-full">
              LIVE · 15s
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] mono text-white/30">
            {lastUpdated && (
              <span>
                UPD{" "}
                {lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            )}
            {loading && (
              <span className="text-blue-400 animate-pulse">SYNCING…</span>
            )}
            <span className="border border-white/10 px-2 py-0.5 rounded-full">
              {stocks.length} SYMBOLS
            </span>
          </div>
        </header>

        {/* TICKER TAPE */}
        <TickerTape stocks={stocks} />

        <main className="px-6 pb-10">

          {/* STAT STRIP */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <StatCard label="Active Stocks" value={stocks.length} accent="text-white" />
            <StatCard label="Buy Signals"   value={buyCount}      accent="text-emerald-400" />
            <StatCard label="Sell Signals"  value={sellCount}     accent="text-red-400" />
            <StatCard label="Hold Signals"  value={holdCount}     accent="text-amber-400" />
          </div>

          {/* SENTIMENT BAR */}
          {stocks.length > 0 && (
            <div className="glass-card rounded-2xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-white/40 uppercase tracking-widest">
                  Portfolio Sentiment
                </span>
                <span className="text-xs mono text-white/50">
                  {sentimentPct}% Bullish
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 sentiment-fill"
                  style={{ width: `${sentimentPct}%` }}
                />
              </div>
              <div className="flex justify-between mt-1 text-[10px] text-white/20 mono">
                <span>BEARISH</span>
                <span>NEUTRAL</span>
                <span>BULLISH</span>
              </div>
            </div>
          )}

          {/* SIGNALS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

            {/* GAINERS */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-1.5 h-4 rounded-sm bg-emerald-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-emerald-400">
                  Top Gainers
                </h2>
              </div>
              {gainers.length ? (
                gainers.map((s, i) => <SignalRow key={i} s={s} type="gain" />)
              ) : (
                <p className="text-xs text-white/20 mono">No BUY signals yet</p>
              )}
            </div>

            {/* LOSERS */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-1.5 h-4 rounded-sm bg-red-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-red-400">
                  Top Losers
                </h2>
              </div>
              {losers.length ? (
                losers.map((s, i) => <SignalRow key={i} s={s} type="loss" />)
              ) : (
                <p className="text-xs text-white/20 mono">No SELL signals yet</p>
              )}
            </div>

            {/* PORTFOLIO PULSE */}
            <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-1.5 h-4 rounded-sm bg-blue-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-blue-400">
                  Portfolio Pulse
                </h2>
              </div>

              {/* donut */}
              <div className="flex items-center justify-center flex-1 py-2">
                <div className="relative w-24 h-24">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle
                      cx="18" cy="18" r="15.9"
                      fill="none"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="3"
                    />
                    {stocks.length > 0 && (
                      <>
                        <circle
                          cx="18" cy="18" r="15.9"
                          fill="none"
                          stroke="#22c55e"
                          strokeWidth="3"
                          strokeDasharray={`${(buyCount / stocks.length) * 100} 100`}
                          strokeLinecap="round"
                        />
                        <circle
                          cx="18" cy="18" r="15.9"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="3"
                          strokeDasharray={`${(sellCount / stocks.length) * 100} 100`}
                          strokeDashoffset={`-${(buyCount / stocks.length) * 100}`}
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs mono text-white/40">{stocks.length}</span>
                    <span className="text-[9px] text-white/20">total</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-around text-center mt-2">
                {[
                  { label: "BUY",  val: buyCount,  color: "text-emerald-400" },
                  { label: "SELL", val: sellCount, color: "text-red-400" },
                  { label: "HOLD", val: holdCount, color: "text-amber-400" },
                ].map(({ label, val, color }) => (
                  <div key={label} className="flex flex-col">
                    <span className={`text-lg font-black ${color}`}>{val}</span>
                    <span className="text-[9px] text-white/30 mono">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* HEATMAP */}
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-sm font-black uppercase tracking-widest text-white/70">
              Portfolio Heatmap
            </h2>
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-[10px] mono text-white/20">{sorted.length} assets</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {sorted.map((stock, i) => (
              <div key={i} className="fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                <HeatTile stock={stock} rank={i} />
              </div>
            ))}
          </div>

          {stocks.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-white/20">
              <p className="mono text-sm">NO DATA AVAILABLE</p>
              <p className="text-xs mt-1">Check your backend connection</p>
            </div>
          )}

        </main>
      </div>
    </>
  );
}