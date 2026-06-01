import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

const QUICK_SYMBOLS = ["AAPL", "TSLA", "NVDA", "GOOGL", "MSFT", "META"];

export default function News() {
  const [symbol, setSymbol] = useState("AAPL");
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeSymbol, setActiveSymbol] = useState("AAPL");
  const [visibleCards, setVisibleCards] = useState([]);

  const fetchNews = async (stock) => {
    try {
      setLoading(true);
      setVisibleCards([]);
      const res = await axios.get(`${API}/stock-news/${stock}`);
      setNews(res.data || []);
      setActiveSymbol(stock);
    } catch (err) {
      console.error("News error:", err);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(symbol);
  }, []);

  useEffect(() => {
    if (news.length === 0) return;
    news.forEach((_, i) => {
      setTimeout(() => {
        setVisibleCards((prev) => [...prev, i]);
      }, i * 80);
    });
  }, [news]);

  const handleQuick = (s) => {
    setSymbol(s);
    fetchNews(s);
  };

  const formatTime = (ts) => {
    if (!ts) return "";
    const d = new Date(ts * 1000);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const getSentimentColor = (sentiment) => {
    if (!sentiment) return "#6b7280";
    if (sentiment > 0.1) return "#10b981";
    if (sentiment < -0.1) return "#ef4444";
    return "#f59e0b";
  };

  const getSentimentLabel = (sentiment) => {
    if (!sentiment) return "Neutral";
    if (sentiment > 0.1) return "Bullish";
    if (sentiment < -0.1) return "Bearish";
    return "Neutral";
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

        * { box-sizing: border-box; }

        .news-root {
          min-height: 100vh;
          background: #080c14;
          color: #e8eaf0;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        .noise-overlay {
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 0;
          opacity: 0.6;
        }

        .bg-glow-1 {
          position: fixed;
          top: -200px;
          right: -200px;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(56, 97, 251, 0.12) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .bg-glow-2 {
          position: fixed;
          bottom: -100px;
          left: -100px;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.07) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .content-wrap {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
          padding: 48px 24px 80px;
        }

        /* Header */
        .header-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .live-dot {
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse-dot 2s infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(16,185,129,0.4); }
          50% { opacity: 0.8; box-shadow: 0 0 0 6px rgba(16,185,129,0); }
        }

        .eyebrow-text {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #10b981;
        }

        .main-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2rem, 5vw, 3.2rem);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.02em;
          color: #f0f2f8;
          margin: 0 0 8px;
        }

        .main-title span {
          background: linear-gradient(135deg, #3861fb, #10b981);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          color: rgba(232,234,240,0.45);
          font-size: 15px;
          font-weight: 300;
          margin-bottom: 36px;
          font-style: italic;
        }

        /* Search bar */
        .search-section {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 36px;
        }

        .search-row {
          display: flex;
          gap: 10px;
          align-items: stretch;
        }

        .input-wrap {
          position: relative;
          flex: 1;
          max-width: 320px;
        }

        .ticker-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 15px;
          opacity: 0.5;
        }

        .stock-input {
          width: 100%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: #f0f2f8;
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.06em;
          padding: 13px 14px 13px 40px;
          border-radius: 14px;
          outline: none;
          transition: all 0.2s;
        }

        .stock-input:focus {
          border-color: rgba(56, 97, 251, 0.6);
          background: rgba(56, 97, 251, 0.08);
          box-shadow: 0 0 0 3px rgba(56,97,251,0.12);
        }

        .stock-input::placeholder { color: rgba(232,234,240,0.3); }

        .fetch-btn {
          background: linear-gradient(135deg, #3861fb, #2545d4);
          color: #fff;
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.04em;
          padding: 13px 24px;
          border-radius: 14px;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
          box-shadow: 0 4px 20px rgba(56,97,251,0.35);
        }

        .fetch-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 28px rgba(56,97,251,0.5);
        }

        .fetch-btn:active { transform: translateY(0); }

        /* Quick pills */
        .quick-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .quick-label {
          font-size: 11px;
          color: rgba(232,234,240,0.35);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          align-self: center;
          margin-right: 4px;
          font-family: 'Syne', sans-serif;
        }

        .pill {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(232,234,240,0.65);
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.06em;
          padding: 6px 14px;
          border-radius: 100px;
          cursor: pointer;
          transition: all 0.18s;
        }

        .pill:hover {
          background: rgba(56,97,251,0.15);
          border-color: rgba(56,97,251,0.4);
          color: #a5b4fc;
        }

        .pill.active {
          background: rgba(56,97,251,0.2);
          border-color: rgba(56,97,251,0.6);
          color: #818cf8;
        }

        /* Status bar */
        .status-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .results-label {
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: rgba(232,234,240,0.45);
        }

        .results-label strong {
          color: #f0f2f8;
          font-size: 15px;
        }

        .count-badge {
          background: rgba(56,97,251,0.15);
          border: 1px solid rgba(56,97,251,0.3);
          color: #818cf8;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 100px;
        }

        /* Loading */
        .loading-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 0;
          gap: 16px;
        }

        .spinner-ring {
          width: 48px;
          height: 48px;
          border: 2px solid rgba(56,97,251,0.15);
          border-top-color: #3861fb;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .loading-text {
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(56,97,251,0.8);
          animation: fadeFlicker 1.4s ease-in-out infinite;
        }

        @keyframes fadeFlicker {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        /* Grid */
        .news-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 18px;
        }

        /* Card */
        .news-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          overflow: hidden;
          text-decoration: none;
          color: inherit;
          display: flex;
          flex-direction: column;
          transition: all 0.25s cubic-bezier(0.34,1.56,0.64,1);
          opacity: 0;
          transform: translateY(18px);
          position: relative;
        }

        .news-card.visible {
          opacity: 1;
          transform: translateY(0);
          transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s, border-color 0.25s, background 0.25s;
        }

        .news-card:hover {
          border-color: rgba(56,97,251,0.3);
          background: rgba(56,97,251,0.05);
          box-shadow: 0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(56,97,251,0.15);
          transform: translateY(-3px) !important;
        }

        .card-img-wrap {
          position: relative;
          overflow: hidden;
        }

        .card-img {
          width: 100%;
          height: 170px;
          object-fit: cover;
          display: block;
          transition: transform 0.4s ease;
        }

        .news-card:hover .card-img { transform: scale(1.04); }

        .card-img-fade {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 60px;
          background: linear-gradient(transparent, #080c14);
        }

        .card-body {
          padding: 16px 18px 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .card-meta-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          gap: 8px;
        }

        .source-tag {
          font-family: 'Syne', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #3861fb;
          background: rgba(56,97,251,0.12);
          border: 1px solid rgba(56,97,251,0.25);
          padding: 3px 9px;
          border-radius: 100px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 130px;
        }

        .sentiment-tag {
          font-family: 'Syne', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 3px 9px;
          border-radius: 100px;
          white-space: nowrap;
        }

        .card-headline {
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.4;
          color: #e8eaf0;
          margin-bottom: 10px;
          transition: color 0.2s;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .news-card:hover .card-headline { color: #c7d2fe; }

        .card-summary {
          font-size: 13px;
          font-weight: 300;
          line-height: 1.65;
          color: rgba(232,234,240,0.5);
          flex: 1;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid rgba(255,255,255,0.06);
          gap: 8px;
        }

        .card-time {
          font-size: 11px;
          color: rgba(232,234,240,0.3);
          font-family: 'Syne', sans-serif;
          font-weight: 500;
        }

        .read-link {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #3861fb;
          display: flex;
          align-items: center;
          gap: 4px;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .news-card:hover .read-link { opacity: 1; }

        /* Empty state */
        .empty-state {
          text-align: center;
          padding: 80px 20px;
        }

        .empty-icon {
          font-size: 52px;
          margin-bottom: 16px;
          opacity: 0.3;
        }

        .empty-title {
          font-family: 'Syne', sans-serif;
          font-size: 18px;
          font-weight: 700;
          color: rgba(232,234,240,0.4);
          margin-bottom: 8px;
        }

        .empty-sub {
          font-size: 13px;
          color: rgba(232,234,240,0.25);
        }

        /* Divider line */
        .divider {
          height: 1px;
          background: linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent);
          margin: 28px 0;
        }

        @media (max-width: 600px) {
          .content-wrap { padding: 28px 16px 60px; }
          .news-grid { grid-template-columns: 1fr; }
          .search-row { flex-direction: column; }
          .input-wrap { max-width: 100%; }
          .fetch-btn { width: 100%; text-align: center; }
        }
      `}</style>

      <div className="news-root">
        <div className="noise-overlay" />
        <div className="bg-glow-1" />
        <div className="bg-glow-2" />

        <div className="content-wrap">

          {/* HEADER */}
          <div className="header-eyebrow">
            <div className="live-dot" />
            <span className="eyebrow-text">Live Market Feed</span>
          </div>

          <h1 className="main-title">
            Market <span>News</span> Intelligence
          </h1>
          <p className="subtitle">Real-time signals on the stocks that matter to you</p>

          {/* SEARCH */}
          <div className="search-section">
            <div className="search-row">
              <div className="input-wrap">
                <span className="ticker-icon">$</span>
                <input
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  className="stock-input"
                  placeholder="AAPL, TSLA, NVDA..."
                  onKeyDown={(e) => e.key === "Enter" && fetchNews(symbol)}
                />
              </div>
              <button onClick={() => fetchNews(symbol)} className="fetch-btn">
                Fetch News →
              </button>
            </div>

            <div className="quick-pills">
              <span className="quick-label">Quick:</span>
              {QUICK_SYMBOLS.map((s) => (
                <button
                  key={s}
                  className={`pill ${activeSymbol === s ? "active" : ""}`}
                  onClick={() => handleQuick(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="divider" />

          {/* STATUS */}
          {!loading && news.length > 0 && (
            <div className="status-bar">
              <p className="results-label">
                Showing news for <strong>{activeSymbol}</strong>
              </p>
              <span className="count-badge">{news.length} articles</span>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="loading-wrap">
              <div className="spinner-ring" />
              <p className="loading-text">Fetching latest signals…</p>
            </div>
          )}

          {/* GRID */}
          {!loading && news.length > 0 && (
            <div className="news-grid">
              {news.map((item, i) => (
                <a
                  key={i}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`news-card ${visibleCards.includes(i) ? "visible" : ""}`}
                >
                  {item.image && (
                    <div className="card-img-wrap">
                      <img src={item.image} className="card-img" alt={item.headline} />
                      <div className="card-img-fade" />
                    </div>
                  )}

                  <div className="card-body">
                    <div className="card-meta-top">
                      <span className="source-tag">{item.source}</span>
                      {item.sentiment !== undefined && (
                        <span
                          className="sentiment-tag"
                          style={{
                            color: getSentimentColor(item.sentiment),
                            background: `${getSentimentColor(item.sentiment)}18`,
                            border: `1px solid ${getSentimentColor(item.sentiment)}40`,
                          }}
                        >
                          {getSentimentLabel(item.sentiment)}
                        </span>
                      )}
                    </div>

                    <h2 className="card-headline">{item.headline}</h2>

                    {item.summary && (
                      <p className="card-summary">
                        {item.summary.slice(0, 160)}
                      </p>
                    )}

                    <div className="card-footer">
                      <span className="card-time">
                        {item.datetime ? formatTime(item.datetime) : "Recently published"}
                      </span>
                      <span className="read-link">Read ↗</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && news.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p className="empty-title">No articles found</p>
              <p className="empty-sub">Try a different ticker symbol or check back later.</p>
            </div>
          )}

        </div>
      </div>
    </>
  );
}