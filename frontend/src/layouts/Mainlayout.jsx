import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

const NAV_ITEMS = [
  { to: "/",          label: "Dashboard",  icon: "▪", glyph: "◈" },
  { to: "/watchlist", label: "Watchlist",  icon: "▪", glyph: "◉" },
  { to: "/portfolio", label: "Portfolio",  icon: "▪", glyph: "◍" },
  { to: "/analytics", label: "Analytics",  icon: "▪", glyph: "◎" },
  { to: "/news",      label: "News",       icon: "▪", glyph: "◌" },
];

export default function MainLayout({ children }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --sidebar-w: 230px;
          --sidebar-w-collapsed: 68px;
          --bg-deep: #07090f;
          --bg-side: #0b0f1a;
          --bg-main: #080c14;
          --accent: #3861fb;
          --accent-glow: rgba(56,97,251,0.22);
          --accent-soft: rgba(56,97,251,0.1);
          --border: rgba(255,255,255,0.07);
          --text-bright: #eef0f8;
          --text-mid: rgba(238,240,248,0.55);
          --text-dim: rgba(238,240,248,0.25);
          --green: #10b981;
        }

        .layout-root {
          display: flex;
          min-height: 100vh;
          background: var(--bg-deep);
          color: var(--text-bright);
          font-family: 'DM Mono', monospace;
        }

        /* ── SIDEBAR ─────────────────────────────── */
        .sidebar {
          width: var(--sidebar-w);
          min-height: 100vh;
          background: var(--bg-side);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          position: relative;
          transition: width 0.3s cubic-bezier(0.4,0,0.2,1);
          flex-shrink: 0;
          z-index: 10;
        }

        .sidebar.collapsed { width: var(--sidebar-w-collapsed); }

        /* vertical accent line */
        .sidebar::after {
          content: '';
          position: absolute;
          top: 0; right: -1px; bottom: 0;
          width: 1px;
          background: linear-gradient(
            to bottom,
            transparent 0%,
            var(--accent) 30%,
            var(--accent) 70%,
            transparent 100%
          );
          opacity: 0.25;
        }

        /* ── LOGO ───────────────────────────────── */
        .logo-area {
          padding: 28px 18px 24px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 12px;
          overflow: hidden;
          position: relative;
        }

        .logo-mark {
          width: 34px;
          height: 34px;
          background: linear-gradient(135deg, #3861fb, #1e3fcc);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
          box-shadow: 0 4px 16px rgba(56,97,251,0.45);
          position: relative;
          overflow: hidden;
        }

        .logo-mark::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
          border-radius: inherit;
        }

        .logo-text-wrap {
          overflow: hidden;
          transition: opacity 0.2s, width 0.3s;
          white-space: nowrap;
        }

        .sidebar.collapsed .logo-text-wrap {
          opacity: 0;
          width: 0;
          pointer-events: none;
        }

        .logo-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -0.01em;
          color: var(--text-bright);
          line-height: 1;
          margin-bottom: 3px;
        }

        .logo-sub {
          font-size: 9px;
          font-weight: 400;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--text-dim);
        }

        /* ── MARKET TICKER ──────────────────────── */
        .market-ticker {
          padding: 12px 18px;
          border-bottom: 1px solid var(--border);
          overflow: hidden;
          transition: opacity 0.2s;
        }

        .sidebar.collapsed .market-ticker { opacity: 0; pointer-events: none; }

        .ticker-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .ticker-sym {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.1em;
          color: var(--text-mid);
        }

        .ticker-val {
          font-size: 10px;
          font-weight: 500;
          color: var(--green);
        }

        .ticker-bar-track {
          height: 2px;
          background: rgba(255,255,255,0.06);
          border-radius: 2px;
          overflow: hidden;
          margin-top: 6px;
        }

        .ticker-bar-fill {
          height: 100%;
          border-radius: 2px;
          background: linear-gradient(to right, #3861fb, #10b981);
          animation: ticker-pulse 3s ease-in-out infinite;
        }

        @keyframes ticker-pulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }

        /* ── NAV ────────────────────────────────── */
        .nav-section {
          padding: 18px 12px;
          flex: 1;
        }

        .nav-label {
          font-size: 9px;
          font-weight: 500;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--text-dim);
          padding: 0 8px;
          margin-bottom: 10px;
          white-space: nowrap;
          overflow: hidden;
          transition: opacity 0.2s;
        }

        .sidebar.collapsed .nav-label { opacity: 0; }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 10px;
          border-radius: 12px;
          text-decoration: none;
          color: var(--text-mid);
          font-size: 13px;
          font-weight: 400;
          letter-spacing: 0.02em;
          margin-bottom: 3px;
          position: relative;
          transition: all 0.18s ease;
          overflow: hidden;
          white-space: nowrap;
        }

        .nav-link::before {
          content: '';
          position: absolute;
          inset: 0;
          background: var(--accent-soft);
          border-radius: inherit;
          opacity: 0;
          transition: opacity 0.18s;
        }

        .nav-link:hover::before { opacity: 1; }
        .nav-link:hover { color: var(--text-bright); }

        .nav-link.active {
          color: var(--text-bright);
          background: var(--accent-soft);
          border: 1px solid rgba(56,97,251,0.25);
        }

        .nav-link.active::after {
          content: '';
          position: absolute;
          left: 0; top: 20%; bottom: 20%;
          width: 3px;
          background: var(--accent);
          border-radius: 0 3px 3px 0;
          box-shadow: 0 0 10px var(--accent);
        }

        .nav-glyph {
          font-size: 17px;
          width: 22px;
          text-align: center;
          flex-shrink: 0;
          opacity: 0.6;
          transition: opacity 0.18s;
          color: var(--accent);
          font-family: 'Syne', sans-serif;
          line-height: 1;
        }

        .nav-link.active .nav-glyph,
        .nav-link:hover .nav-glyph { opacity: 1; }

        .nav-link-label {
          transition: opacity 0.2s;
          font-family: 'Syne', sans-serif;
          font-weight: 600;
          font-size: 13px;
        }

        .sidebar.collapsed .nav-link-label { opacity: 0; width: 0; overflow: hidden; }

        /* active shimmer */
        .nav-link.active .nav-glyph::after {
          content: '';
          position: absolute;
          inset: 0;
          animation: shimmer 2s linear infinite;
        }

        /* ── COLLAPSE TOGGLE ────────────────────── */
        .collapse-btn {
          margin: 0 12px 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 9px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border);
          cursor: pointer;
          color: var(--text-dim);
          font-size: 11px;
          font-family: 'Syne', sans-serif;
          font-weight: 600;
          letter-spacing: 0.06em;
          transition: all 0.18s;
          white-space: nowrap;
          overflow: hidden;
        }

        .collapse-btn:hover {
          background: rgba(255,255,255,0.07);
          color: var(--text-mid);
          border-color: rgba(255,255,255,0.12);
        }

        .collapse-arrow {
          font-size: 13px;
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1);
          flex-shrink: 0;
        }

        .sidebar.collapsed .collapse-arrow { transform: rotate(180deg); }

        .collapse-text {
          transition: opacity 0.2s, width 0.3s;
        }

        .sidebar.collapsed .collapse-text { opacity: 0; width: 0; overflow: hidden; }

        /* ── SIDEBAR FOOTER ─────────────────────── */
        .sidebar-footer {
          padding: 14px 18px;
          border-top: 1px solid var(--border);
          overflow: hidden;
          transition: opacity 0.2s;
        }

        .sidebar.collapsed .sidebar-footer { opacity: 0; pointer-events: none; }

        .status-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          animation: blink 2s infinite;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(16,185,129,0.5); }
          50% { opacity: 0.7; box-shadow: 0 0 0 5px rgba(16,185,129,0); }
        }

        .status-text {
          font-size: 10px;
          color: var(--text-dim);
          letter-spacing: 0.08em;
        }

        /* ── MAIN CONTENT ───────────────────────── */
        .main-content {
          flex: 1;
          background: var(--bg-main);
          overflow-y: auto;
          position: relative;
          min-width: 0;
        }

        /* subtle grid texture */
        .main-content::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(56,97,251,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56,97,251,0.015) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        .main-inner {
          position: relative;
          z-index: 1;
          padding: 32px;
          min-height: 100vh;
        }

        /* ── TOOLTIP for collapsed state ───────── */
        .nav-link[data-label]:hover::after {
          display: none;
        }

        .sidebar.collapsed .nav-link {
          justify-content: center;
          padding: 10px;
        }

        @media (max-width: 768px) {
          .sidebar { position: fixed; left: 0; top: 0; bottom: 0; transform: translateX(0); }
          .sidebar.collapsed { transform: translateX(calc(-1 * var(--sidebar-w-collapsed))); width: var(--sidebar-w); }
        }
      `}</style>

      <div className="layout-root">

        {/* ── SIDEBAR ── */}
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>

          {/* Logo */}
          <div className="logo-area">
            <div className="logo-mark">📈</div>
            <div className="logo-text-wrap">
              <div className="logo-title">StockAI</div>
              <div className="logo-sub">Intelligence Platform</div>
            </div>
          </div>

          {/* Mini market ticker */}
          <div className="market-ticker">
            {[
              { sym: "S&P 500", val: "+1.24%", w: "72%" },
              { sym: "NASDAQ",  val: "+0.87%", w: "58%" },
            ].map((t) => (
              <div key={t.sym}>
                <div className="ticker-row">
                  <span className="ticker-sym">{t.sym}</span>
                  <span className="ticker-val">{t.val}</span>
                </div>
                <div className="ticker-bar-track">
                  <div className="ticker-bar-fill" style={{ width: t.w }} />
                </div>
              </div>
            ))}
          </div>

          {/* Nav */}
          <nav className="nav-section">
            <div className="nav-label">Navigation</div>
            {NAV_ITEMS.map(({ to, label, glyph }) => (
              <Link
                key={to}
                to={to}
                className={`nav-link ${location.pathname === to ? "active" : ""}`}
                title={collapsed ? label : undefined}
              >
                <span className="nav-glyph">{glyph}</span>
                <span className="nav-link-label">{label}</span>
              </Link>
            ))}
          </nav>

          {/* Collapse toggle */}
          <button className="collapse-btn" onClick={() => setCollapsed((c) => !c)}>
            <span className="collapse-arrow">‹</span>
            <span className="collapse-text">Collapse</span>
          </button>

          {/* Footer status */}
          <div className="sidebar-footer">
            <div className="status-row">
              <div className="status-dot" />
              <span className="status-text">Markets Open · Live</span>
            </div>
          </div>

        </aside>

        {/* ── MAIN ── */}
        <main className="main-content">
          <div className="main-inner">
            {children}
          </div>
        </main>

      </div>
    </>
  );
}