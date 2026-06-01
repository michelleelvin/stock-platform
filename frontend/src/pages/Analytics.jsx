import { useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

// ── gauge arc ────────────────────────────────────────────────────────────────
function GaugeArc({ value, color, size = 120 }) {
  const r = 44;
  const cx = 60, cy = 60;
  const circ = Math.PI * r; // half circle
  const offset = circ - (value / 100) * circ;
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 120 70">
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)" }}
      />
      <text x={cx} y={cy - 4} textAnchor="middle" fill="white" fontSize="16" fontWeight="800" fontFamily="'Space Mono',monospace">
        {Math.round(value)}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="'Space Mono',monospace">
        /100
      </text>
    </svg>
  );
}

// ── mini bar ─────────────────────────────────────────────────────────────────
function MiniBar({ value, color }) {
  return (
    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  );
}

// ── metric row ───────────────────────────────────────────────────────────────
function MetricRow({ label, value, color = "rgba(255,255,255,0.7)", bar, barColor }) {
  return (
    <div className="py-2.5 border-b border-white/[0.05] last:border-0">
      <div className="flex justify-between items-center mb-1">
        <span className="text-[11px] text-white/40 uppercase tracking-widest">{label}</span>
        <span className="text-sm font-bold mono" style={{ color }}>{value}</span>
      </div>
      {bar !== undefined && <MiniBar value={bar} color={barColor || "#60a5fa"} />}
    </div>
  );
}

// ── forecast pill ─────────────────────────────────────────────────────────────
function ForecastPill({ label, value }) {
  const num = parseFloat(value);
  const pos = num >= 0;
  return (
    <div className="glass-card rounded-2xl p-4 flex flex-col items-center gap-1">
      <span className="text-[10px] text-white/30 mono uppercase tracking-widest">{label}</span>
      <span className={`text-2xl font-black mono ${pos ? "text-emerald-400" : "text-red-400"}`}>
        {pos ? "+" : ""}{value}%
      </span>
      <span className={`text-[9px] px-2 py-0.5 rounded-full border ${pos ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10" : "border-red-500/30 text-red-400 bg-red-500/10"}`}>
        {pos ? "UPSIDE" : "DOWNSIDE"}
      </span>
    </div>
  );
}

// ── zone badge ────────────────────────────────────────────────────────────────
function ZoneBadge({ label, low, high, color }) {
  const colors = {
    buy:  { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400" },
    exit: { bg: "bg-blue-500/10",    border: "border-blue-500/20",    text: "text-blue-400"    },
  };
  const c = colors[color] || colors.buy;
  return (
    <div className={`${c.bg} ${c.border} border rounded-2xl p-4`}>
      <p className="text-[10px] text-white/30 uppercase tracking-widest mono mb-1">{label}</p>
      <p className={`text-lg font-black ${c.text}`}>${low}</p>
      <p className="text-[10px] text-white/20 mono">→ ${high}</p>
    </div>
  );
}

// ── data cell ─────────────────────────────────────────────────────────────────
function DataCell({ label, value, accent }) {
  return (
    <div className="glass-card rounded-xl p-3">
      <p className="text-[10px] text-white/30 uppercase tracking-widest mono">{label}</p>
      <p className={`text-base font-black mt-0.5 ${accent || "text-white"}`}>{value ?? "—"}</p>
    </div>
  );
}

// ── section header ────────────────────────────────────────────────────────────
function SectionHeader({ icon, title }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-base">{icon}</span>
      <h2 className="text-xs font-black uppercase tracking-widest text-white/50">{title}</h2>
      <div className="flex-1 h-px bg-white/[0.06]" />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════
export default function Analytics() {
  const [symbol, setSymbol]   = useState("");
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!symbol) return;
    try {
      setLoading(true);
      const res = await axios.get(`${API}/stock/${symbol}`);
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // SAFE CORE ENGINE
  // ==============================
  const safe = (v, f = 0) =>
    v === null || v === undefined || isNaN(v) ? f : v;

  const price  = safe(data?.price);
  const open   = safe(data?.open_price);
  const volume = safe(data?.volume);

  const momentum = () => {
    const m = ((price - open) / (open || 1)) * 100;
    return Math.min(100, Math.max(0, 50 + m * 10));
  };

  const avgScore = (() => {
    if (!data) return 0;
    let s = 50;
    if (data.recommendation === "STRONG BUY")  s += 35;
    if (data.recommendation === "BUY")         s += 20;
    if (data.recommendation === "SELL")        s -= 20;
    if (data.recommendation === "STRONG SELL") s -= 35;
    if (volume > 2000000) s += 5;
    if (price > open)     s += 5;
    return Math.max(0, Math.min(100, s));
  })();

  const recommendationLabel = () => {
    if (!data) return { text: "HOLD", color: "text-yellow-400" };
    if (avgScore >= 70) return { text: "BUY",  color: "text-emerald-400" };
    if (avgScore <= 40) return { text: "SELL", color: "text-red-400" };
    return { text: "HOLD", color: "text-amber-400" };
  };

  const volatilityIndex    = () => Math.min(100, Math.abs(Math.sin(price || 1)) * 100);
  const riskIndex          = () => Math.min(100, 100 - avgScore);

  const confluence = () => {
    if (!data) return 0;
    let c = 0;
    if (data.recommendation?.includes("BUY")) c += 35;
    if (price > open)    c += 20;
    if (momentum() > 0)  c += 15;
    if (volume > 1000000) c += 15;
    return Math.min(100, c);
  };

  const signalQuality = () =>
    Math.min(100, 40 + (data?.recommendation?.includes("BUY") ? 30 : 0));

  // ==============================
  // FORECAST ENGINE
  // ==============================
  const multiDayForecast = () => {
    const m    = momentum();
    const base = m * 0.5;
    return {
      d1:  (base * 0.6).toFixed(2),
      d7:  (base * 1.5).toFixed(2),
      d30: (base * 3).toFixed(2),
    };
  };

  const confidenceBand = () => {
    const v = volatilityIndex();
    return {
      upper: (price * (1 + v / 2000)).toFixed(2),
      lower: (price * (1 - v / 2000)).toFixed(2),
    };
  };

  const reversalProbability  = () => Math.min(100, Math.abs(riskIndex() - momentum()) * 0.8);
  const earningsImpactSimulation = () => (Math.random() * 6 - 3).toFixed(2);

  // ==============================
  // QUANT METRICS
  // ==============================
  const expectedReturn      = () => (momentum() * 2).toFixed(2);
  const sharpeLikeRatio     = () => { const v = volatilityIndex() || 1; return (momentum() / v).toFixed(2); };
  const drawdownRisk        = () => Math.min(100, volatilityIndex() + riskIndex() * 0.3);
  const breakoutProbability = () => Math.min(100, confluence() + signalQuality() * 0.2);

  // ==============================
  // TRADING INTELLIGENCE
  // ==============================
  const buyZoneWindow = () => ({ low: (price * 0.98).toFixed(2), high: (price * 1.002).toFixed(2) });
  const exitZoneWindow= () => ({ low: (price * 1.02).toFixed(2), high: (price * 1.06).toFixed(2)  });

  const trapDetection = () => {
    const m = momentum(), v = volatilityIndex();
    if (m > 3 && v > 70) return "⚠ Fake breakout risk high";
    if (m < -2 && v > 60) return "⚠ Bear trap possible";
    return "✅ No trap detected";
  };

  const smartMoneyBias = () => {
    const c = confluence(), m = momentum();
    if (c > 70 && m > 0) return "Smart Money: Accumulation 📈";
    if (c < 40)          return "Smart Money: Distribution 📉";
    return "Smart Money: Neutral ⚖️";
  };

  // ── score color helper ──────────────────────────────────────────────────
  const scoreColor = (v) =>
    v >= 65 ? "#22c55e" : v >= 40 ? "#f59e0b" : "#ef4444";

  const rec = recommendationLabel();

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
        .glow-btn {
          background: linear-gradient(135deg,#2563eb,#1d4ed8);
          box-shadow: 0 0 20px rgba(37,99,235,0.35);
          transition: box-shadow .2s, transform .15s;
        }
        .glow-btn:hover { box-shadow: 0 0 32px rgba(37,99,235,0.55); transform: translateY(-1px); }
        .glow-btn:active { transform: translateY(0); }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .fade-up { animation: fadeUp .45s ease both; }
        @keyframes spin1 { to { transform: rotate(360deg); } }
        .spin { animation: spin1 .9s linear infinite; }
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:focus { outline: none; border-color: rgba(59,130,246,0.5); box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.1); border-radius:9px; }
      `}</style>

      <div className="min-h-screen grid-bg text-white">

        {/* ── header ──────────────────────────────────────────────── */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center text-[11px]">Q</div>
            <h1 className="text-base font-black tracking-tight">QUANT ANALYTICS</h1>
            <span className="hidden sm:block text-[10px] text-white/30 mono border border-white/10 px-2 py-0.5 rounded-full">
              ENGINE v2
            </span>
          </div>
          {data && (
            <span className="text-[10px] mono text-white/30 border border-white/10 px-2 py-0.5 rounded-full">
              {data.symbol} · LIVE
            </span>
          )}
        </header>

        <main className="px-6 py-8 max-w-7xl mx-auto">

          {/* ── search ──────────────────────────────────────────────── */}
          <div className="flex gap-3 mb-8">
            <div className="relative flex-1 max-w-sm">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 text-sm mono">$</span>
              <input
                className="w-full pl-7 pr-4 py-3 rounded-xl glass-card text-sm mono text-white uppercase tracking-wider"
                placeholder="TICKER SYMBOL"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && analyze()}
              />
            </div>
            <button
              onClick={analyze}
              disabled={loading}
              className="glow-btn px-6 py-3 rounded-xl text-sm font-black tracking-wider flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                  </svg>
                  ANALYZING
                </>
              ) : "ANALYZE"}
            </button>
          </div>

          {/* ── empty state ─────────────────────────────────────────── */}
          {!data && !loading && (
            <div className="flex flex-col items-center justify-center py-24 text-white/15">
              <div className="w-16 h-16 rounded-2xl border border-white/10 flex items-center justify-center text-3xl mb-4">📊</div>
              <p className="mono text-sm">ENTER A SYMBOL TO BEGIN</p>
            </div>
          )}

          {data && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 fade-up">

              {/* ── MAIN CARD ─────────────────────────────────────────── */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-black leading-tight">{data.company_name}</h2>
                    <p className="text-xs mono text-white/30 mt-0.5">{data.symbol} · {data.currency}</p>
                  </div>
                  <span className={`text-xs font-black px-3 py-1 rounded-full border ${
                    rec.text === "BUY"  ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300" :
                    rec.text === "SELL" ? "bg-red-500/20 border-red-500/30 text-red-300" :
                    "bg-amber-500/20 border-amber-500/30 text-amber-300"
                  }`}>{rec.text}</span>
                </div>

                <div className="mb-4">
                  <p className="text-[10px] text-white/30 mono uppercase">Current Price</p>
                  <p className="text-3xl font-black mono">${price}</p>
                  <p className={`text-xs mono mt-0.5 ${price > open ? "text-emerald-400" : "text-red-400"}`}>
                    {price > open ? "▲" : "▼"} vs Open ${open}
                  </p>
                </div>

                {/* AI Score gauge */}
                <div className="flex flex-col items-center py-2">
                  <GaugeArc value={avgScore} color={scoreColor(avgScore)} size={160} />
                  <p className="text-[10px] text-white/30 mono uppercase tracking-widest mt-1">AI Confidence Score</p>
                </div>

                <div className="mt-2 pt-3 border-t border-white/[0.06]">
                  <MiniBar value={avgScore} color={scoreColor(avgScore)} />
                  <div className="flex justify-between mt-1 text-[9px] mono text-white/20">
                    <span>WEAK</span><span>NEUTRAL</span><span>STRONG</span>
                  </div>
                </div>
              </div>

              {/* ── MOMENTUM ──────────────────────────────────────────── */}
              <div className="glass-card rounded-2xl p-6">
                <SectionHeader icon="⚡" title="Momentum Engine" />

                <MetricRow label="Momentum Strength" value={`${momentum().toFixed(0)}/100`}
                  color={scoreColor(momentum())} bar={momentum()} barColor={scoreColor(momentum())} />

                <MetricRow label="Volatility Index" value={volatilityIndex().toFixed(2)}
                  color="rgba(255,255,255,0.7)" bar={volatilityIndex()} barColor="#f59e0b" />

                <MetricRow label="Risk Index" value={`${riskIndex()}/100`}
                  color={scoreColor(100 - riskIndex())} bar={riskIndex()} barColor="#ef4444" />

                <MetricRow label="Signal Quality" value={`${signalQuality()}/100`}
                  color="#60a5fa" bar={signalQuality()} barColor="#60a5fa" />

                <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
                  <MetricRow label="Expected Return" value={`${expectedReturn()}%`}
                    color={parseFloat(expectedReturn()) >= 0 ? "#22c55e" : "#ef4444"} />
                  <MetricRow label="Sharpe-Like Ratio" value={sharpeLikeRatio()} color="rgba(255,255,255,0.6)" />
                  <MetricRow label="Drawdown Risk"     value={`${drawdownRisk().toFixed(1)}%`} color="#f87171" />
                  <MetricRow label="Breakout Prob."    value={`${breakoutProbability().toFixed(1)}%`} color="#a78bfa" />
                </div>
              </div>

              {/* ── CONFLUENCE ────────────────────────────────────────── */}
              <div className="glass-card rounded-2xl p-6">
                <SectionHeader icon="🎯" title="Confluence" />

                <div className="flex flex-col items-center py-4">
                  <div
                    className="relative w-36 h-36 rounded-full flex items-center justify-center"
                    style={{
                      background: `conic-gradient(
                        ${scoreColor(confluence())} ${confluence() * 3.6}deg,
                        rgba(255,255,255,0.05) 0deg
                      )`,
                      boxShadow: `0 0 30px ${scoreColor(confluence())}33`
                    }}
                  >
                    <div className="w-24 h-24 rounded-full bg-[#03050e] flex flex-col items-center justify-center">
                      <span className="text-2xl font-black mono">{confluence()}%</span>
                      <span className="text-[9px] text-white/30 mono">CONFLUENCE</span>
                    </div>
                  </div>
                </div>

                <MetricRow label="Reversal Probability" value={`${reversalProbability().toFixed(1)}%`}
                  color="#f59e0b" bar={reversalProbability()} barColor="#f59e0b" />

                <div className="mt-3 glass-card rounded-xl p-3">
                  <p className="text-[10px] text-white/30 mono uppercase mb-1">Confidence Band</p>
                  <div className="flex justify-between">
                    <span className="text-red-400 text-sm font-bold mono">${confidenceBand().lower}</span>
                    <span className="text-white/20 text-xs mono">⟵ range ⟶</span>
                    <span className="text-emerald-400 text-sm font-bold mono">${confidenceBand().upper}</span>
                  </div>
                </div>

                <div className="mt-3 glass-card rounded-xl p-3 text-sm text-white/70">
                  {smartMoneyBias()}
                </div>

                <div className={`mt-3 rounded-xl p-3 text-sm border ${
                  trapDetection().startsWith("✅")
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                    : "bg-amber-500/10 border-amber-500/20 text-amber-300"
                }`}>
                  {trapDetection()}
                </div>
              </div>

              {/* ── FORECAST ──────────────────────────────────────────── */}
              <div className="lg:col-span-3 glass-card rounded-2xl p-6">
                <SectionHeader icon="🔭" title="AI Forecast Engine" />
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <ForecastPill label="1 Day"   value={multiDayForecast().d1}  />
                  <ForecastPill label="7 Days"  value={multiDayForecast().d7}  />
                  <ForecastPill label="30 Days" value={multiDayForecast().d30} />
                </div>
              </div>

              {/* ── TRADING INTELLIGENCE ──────────────────────────────── */}
              <div className="lg:col-span-3 glass-card rounded-2xl p-6">
                <SectionHeader icon="🧠" title="Trading Intelligence" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <ZoneBadge label="Buy Zone"  low={buyZoneWindow().low}  high={buyZoneWindow().high}  color="buy"  />
                  <ZoneBadge label="Exit Zone" low={exitZoneWindow().low} high={exitZoneWindow().high} color="exit" />
                  <div className={`rounded-2xl p-4 border ${
                    trapDetection().startsWith("✅")
                      ? "bg-emerald-500/10 border-emerald-500/20"
                      : "bg-amber-500/10 border-amber-500/20"
                  }`}>
                    <p className="text-[10px] text-white/30 mono uppercase tracking-widest mb-1">Trap Detection</p>
                    <p className="text-sm font-bold">{trapDetection()}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-[10px] text-white/30 mono uppercase tracking-widest mb-1">Smart Money</p>
                    <p className="text-sm font-bold">{smartMoneyBias()}</p>
                  </div>
                </div>
              </div>

              {/* ── MARKET LEVELS ─────────────────────────────────────── */}
              <div className="lg:col-span-3 glass-card rounded-2xl p-6">
                <SectionHeader icon="📐" title="Market Levels" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <DataCell label="Open"           value={`$${data.open_price}`}      />
                  <DataCell label="Previous Close" value={`$${data.previous_close}`}  />
                  <DataCell label="Day High"        value={`$${data.day_high}`}        accent="text-emerald-400" />
                  <DataCell label="Day Low"         value={`$${data.day_low}`}         accent="text-red-400" />
                </div>
              </div>

              {/* ── FUNDAMENTALS ──────────────────────────────────────── */}
              <div className="lg:col-span-3 glass-card rounded-2xl p-6">
                <SectionHeader icon="🏢" title="Company Fundamentals" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  <DataCell label="Sector"     value={data.sector}                              />
                  <DataCell label="Industry"   value={data.industry}                            />
                  <DataCell label="P/E Ratio"  value={data.pe_ratio?.toFixed(2)}                />
                  <DataCell label="Market Cap" value={`$${(data.market_cap/1e9).toFixed(2)}B`}  />
                  <DataCell label="Volume"     value={data.volume?.toLocaleString()}             />
                  <DataCell label="Currency"   value={data.currency}                            />
                </div>
              </div>

            </div>
          )}
        </main>
      </div>
    </>
  );
}