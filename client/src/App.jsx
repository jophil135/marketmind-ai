import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, ChevronDown, Clock3, Menu,
  RefreshCw, Search, Sparkles, TrendingUp, Wallet, AlertTriangle, Download,
  Globe2, Newspaper, ShieldCheck, Zap
} from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import Chart from "./components/Chart.jsx";
import { getMarkets, getCandles, getNews, getAnalysis, createReport } from "./api.js";

const money = n => Number.isFinite(Number(n)) ? Number(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Number(n) < 1 ? 5 : 2 }) : "—";
const compact = n => Number(n).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
const pct = n => `${Number(n) >= 0 ? "+" : ""}${Number(n || 0).toFixed(2)}%`;

function StatCard({ label, value, change, icon: Icon, tone = "green", note }) {
  return <div className="stat-card">
    <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={17}/></span></div>
    <div className="stat-value">{value}</div>
    <div className="stat-bottom"><span className={Number(change) >= 0 ? "positive" : "negative"}>{change !== undefined ? pct(change) : "Live feed"}</span><span>{note || "24h change"}</span></div>
  </div>;
}

function App() {
  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [markets, setMarkets] = useState([]);
  const [candles, setCandles] = useState([]);
  const [news, setNews] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [interval, setInterval] = useState("1h");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [reportBusy, setReportBusy] = useState(false);
  const [search, setSearch] = useState("");

  const selected = markets.find(m => m.symbol === symbol) || markets[0];
  const loadCore = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      const [m, c, n, a] = await Promise.all([
        getMarkets(), getCandles(symbol, interval), getNews(), getAnalysis(symbol, interval)
      ]);
      setMarkets(m.data || []);
      setCandles(c.data || []);
      setNews(n.data || []);
      setAnalysis(a.data || null);
    } catch (e) {
      setError(`${e.message}. Check that the API server is running.`);
    } finally { setLoading(false); setRefreshing(false); }
  }, [symbol, interval]);

  useEffect(() => { loadCore(); }, [loadCore]);
  useEffect(() => {
    const id = setInterval(() => loadCore(true), 30000);
    return () => clearInterval(id);
  }, [loadCore]);

  const filteredMarkets = useMemo(() => markets.filter(m => `${m.symbol} ${m.baseAsset}`.toLowerCase().includes(search.toLowerCase())), [markets, search]);

  async function runReport() {
    setReportBusy(true);
    try { setReport(await createReport(symbol)); }
    catch (e) { setError(`Report could not be generated: ${e.message}`); }
    finally { setReportBusy(false); }
  }
  function downloadReport() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `marketmind-${symbol}-report.json`; a.click();
    URL.revokeObjectURL(url);
  }

  const isOverview = active === "Overview";
  const titleMap = { Overview: "Market Overview", Markets: "Live Markets", "AI Analysis": "AI Market Analysis", "News Intelligence": "News Intelligence", "Historical Data": "Historical Analysis", "Risk Intelligence": "Risk Intelligence", Reports: "Market Reports" };

  return <div className="app-shell">
    <Sidebar active={active} onChange={setActive} open={mobileOpen} onClose={() => setMobileOpen(false)} />
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{titleMap[active]}</strong></div>
        </div>
        <div className="topbar-right">
          <div className="live-pill"><span className="status-pulse"/> LIVE DATA</div>
          <span className="top-date"><Clock3 size={14}/> Auto refresh · 30s</span>
          <button className={`icon-button ${refreshing ? "spinning" : ""}`} onClick={() => loadCore(true)} aria-label="Refresh data"><RefreshCw size={17}/></button>
          <button className="icon-button" aria-label="Notifications"><Bell size={17}/></button>
          <div className="avatar">MM</div>
        </div>
      </header>

      <div className="page-content">
        <div className="page-heading">
          <div><div className="eyebrow">CRYPTO MARKET INTELLIGENCE <span className="eyebrow-line"/></div><h1>{titleMap[active]}</h1><p>Real-time market context, quantitative signals and evidence-led analysis.</p></div>
          <div className="heading-actions"><button className="button secondary" onClick={() => loadCore(true)}><RefreshCw size={15}/> Refresh</button><button className="button primary" onClick={runReport} disabled={reportBusy}><Sparkles size={15}/>{reportBusy ? "Generating..." : "Generate report"}</button></div>
        </div>

        {error && <div className="error-banner"><AlertTriangle size={16}/>{error}<button onClick={() => setError("")}>Dismiss</button></div>}
        {loading && !markets.length ? <div className="loading-state"><div className="loader"/><span>Connecting to market data providers...</span></div> : <>
          <section className="stats-grid">
            <StatCard label="Bitcoin Price" value={money(selected?.lastPrice)} change={selected?.priceChangePercent} icon={Activity} tone="green" note="BTC / USDT"/>
            <StatCard label="24h Market High" value={money(selected?.highPrice)} icon={TrendingUp} tone="blue" note="Selected asset"/>
            <StatCard label="24h Market Low" value={money(selected?.lowPrice)} icon={ArrowDownRight} tone="red" note="Selected asset"/>
            <StatCard label="24h Quote Volume" value={selected ? `$${compact(selected.quoteVolume)}` : "—"} icon={Wallet} tone="purple" note="USDT volume"/>
          </section>

          {(isOverview || active === "Historical Data" || active === "AI Analysis") && <section className="content-grid chart-layout">
            <div className="panel chart-panel">
              <div className="panel-heading chart-heading">
                <div><div className="panel-kicker">PRICE ACTION</div><div className="asset-title"><span className="coin-badge">{symbol.startsWith("BTC") ? "₿" : symbol.slice(0,1)}</span><strong>{symbol.replace("USDT","")} / USDT</strong><span className="exchange-tag">BINANCE</span></div></div>
                <div className="chart-controls"><select value={symbol} onChange={e => setSymbol(e.target.value)} aria-label="Select asset">{["BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT","XRPUSDT","ADAUSDT","DOGEUSDT"].map(s => <option key={s}>{s}</option>)}</select><div className="intervals">{["15m","1h","4h","1d"].map(t => <button key={t} className={interval === t ? "selected" : ""} onClick={() => setInterval(t)}>{t}</button>)}</div></div>
              </div>
              <div className="chart-price-row"><div className="chart-current">{money(selected?.lastPrice)}</div><span className={Number(selected?.priceChangePercent) >= 0 ? "positive" : "negative"}>{pct(selected?.priceChangePercent)}</span><span className="muted-small">Past 24 hours</span></div>
              <Chart candles={candles} indicators={analysis?.indicators} />
              <div className="chart-legend"><span><i className="legend-dot teal"/> Price candles</span><span><i className="legend-dot amber"/> SMA 20</span><span><i className="legend-dot blue"/> EMA 50</span><span className="chart-source">Source: Binance · UTC</span></div>
            </div>
            <div className="panel signal-panel">
              <div className="panel-heading"><div><div className="panel-kicker">QUANTITATIVE ENGINE</div><h3>Technical signals</h3></div><span className="live-mini">LIVE</span></div>
              <div className="signal-main"><div className={`signal-gauge ${analysis?.signals?.momentum === "Positive" ? "gauge-up" : analysis?.signals?.momentum === "Negative" ? "gauge-down" : ""}`}><span>{analysis?.signals?.momentum || "—"}</span><small>Momentum</small></div></div>
              <div className="signal-list">
                <div><span>RSI (14)</span><strong>{analysis?.indicators?.rsi?.toFixed?.(1) ?? "—"}</strong></div>
                <div><span>MACD</span><strong>{analysis?.indicators?.macd?.toFixed?.(4) ?? "—"}</strong></div>
                <div><span>ATR (14)</span><strong>{analysis?.indicators?.atr ? money(analysis.indicators.atr) : "—"}</strong></div>
                <div><span>Volatility (30d)</span><strong>{analysis?.risk?.annualizedVolatility ? `${analysis.risk.annualizedVolatility.toFixed(1)}%` : "—"}</strong></div>
              </div>
              <div className="signal-disclaimer">Signals are descriptive indicators, not trade instructions.</div>
            </div>
          </section>}

          {(isOverview || active === "Markets") && <section className="panel market-panel">
            <div className="panel-heading"><div><div className="panel-kicker">MARKET SCANNER</div><h3>Top cryptocurrency pairs</h3></div><div className="table-tools"><div className="search-box"><Search size={14}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search asset"/></div><span className="muted-small">USDT pairs</span></div></div>
            <div className="table-wrap"><table><thead><tr><th>ASSET / PAIR</th><th>LAST PRICE</th><th>24H CHANGE</th><th>24H HIGH</th><th>24H LOW</th><th>QUOTE VOLUME</th></tr></thead><tbody>
              {filteredMarkets.slice(0, 12).map(m => <tr key={m.symbol} onClick={() => setSymbol(m.symbol)} className={symbol === m.symbol ? "row-selected" : ""}><td><div className="asset-cell"><span className="coin-badge small">{m.baseAsset?.slice(0,1)}</span><strong>{m.baseAsset}</strong><span className="muted-small">{m.symbol}</span></div></td><td className="numeric">{money(m.lastPrice)}</td><td className={Number(m.priceChangePercent) >= 0 ? "positive numeric" : "negative numeric"}>{pct(m.priceChangePercent)}</td><td className="numeric">{money(m.highPrice)}</td><td className="numeric">{money(m.lowPrice)}</td><td className="numeric">${compact(m.quoteVolume)}</td></tr>)}
            </tbody></table></div>
          </section>}

          {(isOverview || active === "AI Analysis" || active === "Risk Intelligence") && <section className="content-grid lower-grid">
            <div className="panel ai-panel"><div className="panel-heading"><div><div className="panel-kicker">MARKETMIND INTELLIGENCE</div><h3><Sparkles size={17}/> AI market briefing</h3></div><span className="ai-chip">AI ASSISTED</span></div>
              <div className="ai-summary">{analysis?.summary || "Collecting enough market observations to form a briefing..."}</div>
              <div className="insight-grid">
                <div className="insight"><span>Trend context</span><strong>{analysis?.signals?.trend || "Insufficient data"}</strong></div>
                <div className="insight"><span>Momentum context</span><strong>{analysis?.signals?.momentum || "Insufficient data"}</strong></div>
                <div className="insight"><span>Risk regime</span><strong>{analysis?.risk?.regime || "Calculating"}</strong></div>
              </div>
              <div className="disclaimer"><ShieldCheck size={14}/> Evidence-led commentary. Not personalized financial advice.</div>
            </div>
            <div className="panel risk-panel"><div className="panel-heading"><div><div className="panel-kicker">DOWNSIDE MEASURES</div><h3>Risk overview</h3></div><ShieldCheck size={18} className="muted-icon"/></div>
              <div className="risk-metric"><span>Historical max drawdown</span><strong className="negative">{analysis?.risk?.maxDrawdown != null ? `${analysis.risk.maxDrawdown.toFixed(2)}%` : "—"}</strong></div>
              <div className="risk-metric"><span>Historical 95% daily VaR</span><strong>{analysis?.risk?.var95 != null ? `${analysis.risk.var95.toFixed(2)}%` : "—"}</strong></div>
              <div className="risk-metric"><span>Annualized volatility</span><strong>{analysis?.risk?.annualizedVolatility != null ? `${analysis.risk.annualizedVolatility.toFixed(2)}%` : "—"}</strong></div>
              <div className="risk-foot">Historical estimates do not predict future losses.</div>
            </div>
          </section>}

          {(isOverview || active === "News Intelligence") && <section className="panel news-panel"><div className="panel-heading"><div><div className="panel-kicker">INFORMATION FLOW</div><h3><Globe2 size={17}/> News intelligence</h3></div><span className="muted-small">Public RSS sources</span></div>
            <div className="news-list">{news.slice(0, 5).map((item, i) => <a className="news-item" key={`${item.link}-${i}`} href={item.link} target="_blank" rel="noreferrer"><div className="news-icon"><Newspaper size={16}/></div><div className="news-copy"><strong>{item.title}</strong><div><span>{item.source}</span><i>·</i><span>{item.sentiment || "Unclassified"}</span><i>·</i><span>{item.topic || "Market"}</span></div></div><ArrowUpRight size={15} className="news-arrow"/></a>)}
              {!news.length && <div className="empty-state">News feed is unavailable right now. Market data can still be analysed.</div>}</div>
            <div className="news-note">News sentiment is a lightweight text classification of retrieved headlines, not a comprehensive measure of public or social opinion.</div>
          </section>}

          {active === "Reports" && <section className="panel report-panel"><div className="panel-heading"><div><div className="panel-kicker">AUTOMATED RESEARCH</div><h3>Market report generator</h3></div><button className="button primary" onClick={runReport} disabled={reportBusy}><Sparkles size={15}/>{reportBusy ? "Generating..." : "Generate report"}</button></div>
            <p className="report-intro">Generate an evidence-linked snapshot for the selected market pair. Reports include indicators, risk measurements, news context and uncertainty notes.</p>
            {report && <div className="report-result"><div className="report-result-head"><strong>{report.title}</strong><button className="button secondary" onClick={downloadReport}><Download size={14}/> Export JSON</button></div><p>{report.analysis?.summary || report.summary}</p><pre>{JSON.stringify(report, null, 2)}</pre></div>}
          </section>}

          {active === "Historical Data" && <div className="panel history-panel"><h3>Historical analysis</h3><p>Historical candlesticks and calculated indicators are displayed above. Switch between 15m, 1h, 4h and 1d intervals.</p><div className="history-note">Historical patterns describe prior observations; they do not establish future outcomes.</div></div>}
        </>}
        <footer className="page-footer"><span>© 2026 MARKETMIND AI</span><span>Market data may be delayed · Analysis is informational only</span><span><i className="status-pulse"/> Systems monitored</span></footer>
      </div>
    </main>
  </div>;
}

export default App;
