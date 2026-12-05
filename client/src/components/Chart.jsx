import React, { useEffect, useRef } from "react";
import { createChart, CandlestickSeries, LineSeries, ColorType } from "lightweight-charts";

export default function Chart({ candles = [], indicators, height = 320 }) {
  const host = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const linesRef = useRef([]);

  useEffect(() => {
    if (!host.current) return;
    const chart = createChart(host.current, {
      height,
      layout: { background: { type: ColorType.Solid, color: "#10161e" }, textColor: "#82909f", fontFamily: "Inter, sans-serif" },
      grid: { vertLines: { color: "#1c2631" }, horzLines: { color: "#1c2631" } },
      rightPriceScale: { borderColor: "#26313d" },
      timeScale: { borderColor: "#26313d", timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { color: "#536779", labelBackgroundColor: "#243443" }, horzLine: { color: "#536779", labelBackgroundColor: "#243443" } },
      handleScroll: true,
      handleScale: true
    });
    const candlesSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#28c99a", downColor: "#f06475",
      borderUpColor: "#28c99a", borderDownColor: "#f06475",
      wickUpColor: "#28c99a", wickDownColor: "#f06475"
    });
    chartRef.current = chart;
    seriesRef.current = candlesSeries;
    const resize = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width;
      if (width) chart.applyOptions({ width });
    });
    resize.observe(host.current);
    return () => { resize.disconnect(); chart.remove(); chartRef.current = null; };
  }, [height]);

  useEffect(() => {
    if (!seriesRef.current || !candles.length) return;
    seriesRef.current.setData(candles.map(c => ({
      time: c.time, open: Number(c.open), high: Number(c.high),
      low: Number(c.low), close: Number(c.close)
    })));
    linesRef.current.forEach(line => chartRef.current?.removeSeries(line));
    linesRef.current = [];
    const addLine = (data, color) => {
      if (!data?.length) return;
      const line = chartRef.current.addSeries(LineSeries, { color, lineWidth: 2, priceLineVisible: false, lastValueVisible: false });
      line.setData(data.filter(d => Number.isFinite(d.value)).map(d => ({ time: d.time, value: d.value })));
      linesRef.current.push(line);
    };
    addLine(indicators?.sma20, "#e8b65c");
    addLine(indicators?.ema50, "#64a7f5");
    chartRef.current.timeScale().fitContent();
  }, [candles, indicators]);

  return <div className="chart-host" ref={host} aria-label="Cryptocurrency candlestick chart" />;
}
