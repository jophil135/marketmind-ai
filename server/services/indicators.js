const closeOf = candles => candles.map(c => Number(c.close));

export function sma(values, period) {
  return values.map((_, i) => {
    if (i + 1 < period) return null;
    const slice = values.slice(i + 1 - period, i + 1);
    return slice.reduce((a, b) => a + b, 0) / period;
  });
}
export function ema(values, period) {
  const out = Array(values.length).fill(null);
  if (values.length < period) return out;
  const k = 2 / (period + 1);
  let previous = values.slice(0, period).reduce((a,b) => a+b,0) / period;
  out[period - 1] = previous;
  for (let i = period; i < values.length; i++) {
    previous = values[i] * k + previous * (1-k);
    out[i] = previous;
  }
  return out;
}
export function rsi(values, period = 14) {
  if (values.length <= period) return null;
  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i-1];
    if (diff >= 0) gains += diff; else losses -= diff;
  }
  let avgGain = gains / period, avgLoss = losses / period;
  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i-1];
    avgGain = (avgGain * (period-1) + Math.max(diff,0)) / period;
    avgLoss = (avgLoss * (period-1) + Math.max(-diff,0)) / period;
  }
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}
export function macd(values) {
  const fast = ema(values, 12), slow = ema(values, 26);
  const line = values.map((_, i) => fast[i] == null || slow[i] == null ? null : fast[i] - slow[i]);
  const valid = line.filter(v => v != null);
  const signalTail = ema(valid, 9);
  return line.length ? line[line.length-1] : null;
}
export function bollinger(values, period = 20, deviations = 2) {
  if (values.length < period) return null;
  const slice = values.slice(-period);
  const mean = slice.reduce((a,b)=>a+b,0)/period;
  const variance = slice.reduce((a,b)=>a+(b-mean)**2,0)/period;
  const sd = Math.sqrt(variance);
  return { middle: mean, upper: mean + deviations*sd, lower: mean - deviations*sd };
}
export function atr(candles, period = 14) {
  if (candles.length < period + 1) return null;
  const ranges = [];
  for (let i=1;i<candles.length;i++) {
    const c=candles[i], prev=Number(candles[i-1].close);
    ranges.push(Math.max(Number(c.high)-Number(c.low), Math.abs(Number(c.high)-prev), Math.abs(Number(c.low)-prev)));
  }
  return ranges.slice(-period).reduce((a,b)=>a+b,0)/period;
}
export function calculateIndicators(candles) {
  const values = closeOf(candles);
  const sma20 = sma(values,20);
  const ema50 = ema(values,50);
  return {
    rsi: rsi(values),
    macd: macd(values),
    bollinger: bollinger(values),
    atr: atr(candles),
    sma20: sma20.map((v,i)=>v == null ? null : ({time:candles[i].time,value:v})).filter(Boolean),
    ema50: ema50.map((v,i)=>v == null ? null : ({time:candles[i].time,value:v})).filter(Boolean)
  };
}
