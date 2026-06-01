import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts";

const API = "http://127.0.0.1:8000";

// ── custom tooltip ────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(3,5,14,0.95)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 12,
      padding: "8px 14px",
      fontFamily: "'Space Mono',monospace",
    }}>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, marginBottom: 2 }}>{label}</p>
      <p style={{ color: "#60a5fa", fontSize: 14, fontWeight: 700 }}>
        ${Number(payload[0].value).toFixed(2)}
      </p>
    </div>
  );
}

// ── stock card ────────────────────────────────────────────────────────────────
function StockCard({ stock, selected, onClick }) {
  const isUp = stock.current_price >= (stock.previous_close || stock.current_price);
  return (
    <div
      onClick={onClick}
      className={`relative group glass-card rounded-2xl p-4 cursor-pointer transition-all duration-200
        ${selected ? "ring-1 ring-blue-500/60 bg-blue-500/10" : "hover:bg-white/[0.07]"}`}
    >
      {selected && (
        <span className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-blue-400" />
      )}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h2 className="text-sm font-black tracking-tight">{stock.symbol}</h2>
          <p className="text-[11px] text-white/30 mono mt-0.5 leading-tight line-clamp-1">
            {stock.company_name}
          </p>
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
          isUp
            ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/25"
            : "text-red-300 bg-red-500/10 border-red-500/25"
        }`}>
          {isUp ? "▲" : "▼"}
        </span>
      </div>
      <p className={`text-xl font-black mono ${isUp ? "text-emerald-400" : "text-red-400"}`}>
        ${stock.current_price}
      </p>
    </div>
  );
}

// ── range button ──────────────────────────────────────────────────────────────
function RangeBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-black mono transition-all duration-150
        ${active
          ? "bg-blue-600 text-white shadow-[0_0_16px_rgba(37,99,235,0.4)]"
          : "glass-card text-white/40 hover:text-white/70"
        }`}
    >
      {label}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════
export default function Watchlist() {
  const [watchlist, setWatchlist]       = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [chartData, setChartData]       = useState([]);
  const [range, setRange]               = useState("1M");
  const [chartLoading, setChartLoading] = useState(false);

  // ---------------- FETCH WATCHLIST ----------------
  const fetchWatchlist = async () => {
    try {
      const res = await axios.get(`${API}/watchlist`);
      setWatchlist(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchWatchlist(); }, []);

  // ---------------- MAP RANGE TO BACKEND ----------------
  const getPeriod = (range) => {
    switch (range) {
      case "1D": return "1d";
      case "1W": return "5d";
      case "1M": return "1mo";
      case "6M": return "6mo";
      case "1Y": return "1y";
      default:   return "1mo";
    }
  };

  // ---------------- LOAD CHART ----------------
  const loadChart = async (symbol, selectedRange) => {
    try {
      setChartLoading(true);
      const period = getPeriod(selectedRange);
      const res = await axios.get(`${API}/stock-history/${symbol}?period=${period}`);
      setChartData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setChartLoading(false);
    }
  };

  // ---------------- HANDLE CLICK STOCK ----------------
  const handleStockClick = (symbol) => {
    setSelectedStock(symbol);
    loadChart(symbol, range);
  };

  // ---------------- HANDLE RANGE CHANGE ----------------
  const handleRangeChange = (r) => {
    setRange(r);
    if (selectedStock) loadChart(selectedStock, r);
  };

  // ── derived chart stats ───────────────────────────────────────────────────
  const chartMin   = chartData.length ? Math.min(...chartData.map((d) => d.close)) : 0;
  const chartMax   = chartData.length ? Math.max(...chartData.map((d) => d.close)) : 0;
  const chartFirst = chartData[0]?.close ?? 0;
  const chartLast  = chartData[chartData.length - 1]?.close ?? 0;
  const chartUp    = chartLast >= chartFirst;
  const chartDelta = chartFirst ? (((chartLast - chartFirst) / chartFirst) * 100).toFixed(2) : "0.00";

  const strokeColor = chartUp ? "#22c55e" : "#ef4444";
  const gradStart   = chartUp ? "rgba(34,197,94,0.18)"  : "rgba(239,68,68,0.18)";
  const gradEnd     = "rgba(0,0,0,0)";

  const selectedInfo = watchlist.find((s) => s.symbol === selectedStock);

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

        {/* ── header ────────────────────────────────────────────── */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <span className="text-base">⭐</span>
            <h1 className="text-base font-black tracking-tight">WATCHLIST</h1>
            <span className="hidden sm:block text-[10px] text-white/30 mono border border-white/10 px-2 py-0.5 rounded-full">
              {watchlist.length} STOCKS
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] mono text-white/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot" />
            LIVE
          </span>
        </header>

        <main className="px-6 py-8 max-w-7xl mx-auto">

          {/* ── grid ──────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-8">
            {watchlist.map((stock) => (
              <StockCard
                key={stock.symbol}
                stock={stock}
                selected={selectedStock === stock.symbol}
                onClick={() => handleStockClick(stock.symbol)}
              />
            ))}
            {watchlist.length === 0 && (
              <div className="col-span-5 flex flex-col items-center py-16 text-white/15">
                <p className="mono text-sm">NO WATCHLIST DATA</p>
              </div>
            )}
          </div>

          {/* ── chart panel ───────────────────────────────────────── */}
          {selectedStock && (
            <div className="glass-card rounded-2xl overflow-hidden fade-up">

              {/* chart header */}
              <div className="flex flex-wrap items-center justify-between gap-4 px-6 pt-5 pb-4 border-b border-white/[0.06]">
                <div>
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-xl font-black">{selectedStock}</h2>
                    {selectedInfo && (
                      <span className="text-xs text-white/30 mono">{selectedInfo.company_name}</span>
                    )}
                  </div>
                  {chartData.length > 0 && (
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`text-2xl font-black mono ${chartUp ? "text-emerald-400" : "text-red-400"}`}>
                        ${chartLast.toFixed(2)}
                      </span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                        chartUp
                          ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/25"
                          : "text-red-300 bg-red-500/10 border-red-500/25"
                      }`}>
                        {chartUp ? "+" : ""}{chartDelta}%
                      </span>
                    </div>
                  )}
                </div>

                {/* range buttons */}
                <div className="flex gap-1.5">
                  {["1D","1W","1M","6M","1Y"].map((r) => (
                    <RangeBtn key={r} label={r} active={range === r} onClick={() => handleRangeChange(r)} />
                  ))}
                </div>
              </div>

              {/* mini stats strip */}
              {chartData.length > 0 && (
                <div className="grid grid-cols-3 divide-x divide-white/[0.06] border-b border-white/[0.06]">
                  {[
                    { label: "Period High", value: `$${chartMax.toFixed(2)}`, color: "text-emerald-400" },
                    { label: "Period Low",  value: `$${chartMin.toFixed(2)}`, color: "text-red-400" },
                    { label: "Data Points", value: chartData.length,          color: "text-white/60" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="px-6 py-3">
                      <p className="text-[10px] text-white/30 mono uppercase">{label}</p>
                      <p className={`text-sm font-black mono ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* chart */}
              <div className="px-2 pt-4 pb-2" style={{ height: 320 }}>
                {chartLoading ? (
                  <div className="flex items-center justify-center h-full text-white/20 mono text-sm">
                    LOADING CHART…
                  </div>
                ) : chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%"   stopColor={gradStart} />
                          <stop offset="100%" stopColor={gradEnd}   />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="date"
                        tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "'Space Mono'" }}
                        axisLine={false} tickLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "'Space Mono'" }}
                        axisLine={false} tickLine={false}
                        domain={["auto","auto"]}
                        width={55}
                        tickFormatter={(v) => `$${v.toFixed(0)}`}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }} />
                      <ReferenceLine y={chartFirst} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
                      <Area
                        type="monotone"
                        dataKey="close"
                        stroke={strokeColor}
                        strokeWidth={2}
                        fill="url(#chartGrad)"
                        dot={false}
                        activeDot={{ r: 4, fill: strokeColor, strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-white/20 mono text-sm">
                    NO CHART DATA
                  </div>
                )}
              </div>
            </div>
          )}

          {/* empty prompt */}
          {!selectedStock && watchlist.length > 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-white/15">
              <p className="mono text-sm">SELECT A STOCK TO VIEW CHART</p>
            </div>
          )}

        </main>
      </div>
    </>
  );
}