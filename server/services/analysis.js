import { calculateIndicators } from "./indicators.js";
import { calculateRisk } from "./risk.js";

export function buildAnalysis(candles, symbol, interval = "1d") {
  const indicators = calculateIndicators(candles);
  const risk = calculateRisk(candles, interval);
  const closes = candles.map(c=>Number(c.close));
  const first = closes[0], last = closes.at(-1);
  const trendPct = first ? (last/first-1)*100 : 0;
  const sma20 = indicators.sma20.at(-1)?.value;
  const ema50 = indicators.ema50.at(-1)?.value;
  const trend = sma20 && ema50 ? (last > sma20 && sma20 > ema50 ? "Positive price structure" : last < sma20 && sma20 < ema50 ? "Negative price structure" : "Mixed price structure") : "Insufficient history";
  const momentum = indicators.rsi == null ? "Unavailable" : indicators.rsi >= 70 ? "High momentum" : indicators.rsi <= 30 ? "Low momentum" : "Mid-range momentum";
  const summary = `${symbol} has moved ${trendPct.toFixed(2)}% across the candles currently loaded. The latest calculated structure is ${trend.toLowerCase()}, with ${momentum.toLowerCase()}. The observed volatility regime is ${risk.regime.toLowerCase()}. These are historical measurements and do not establish the next price direction.`;
  return { symbol, generatedAt:new Date().toISOString(), summary, indicators, risk, signals:{trend,momentum,windowChangePercent:trendPct}, interval, methodology:{trend:"SMA(20) and EMA(50) relative to latest close",momentum:"Wilder RSI(14) descriptive bands",risk:"Historical return volatility, drawdown and empirical 5th percentile return"} };
}
