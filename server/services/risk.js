export function calculateRisk(candles, interval = "1d") {
  const closes = candles.map(c => Number(c.close)).filter(v => Number.isFinite(v) && v > 0);
  const returns = closes.slice(1).map((v,i) => v / closes[i] - 1).filter(Number.isFinite);
  if (returns.length < 10) return { regime: "Insufficient history", annualizedVolatility: null, maxDrawdown: null, var95: null };
  const mean = returns.reduce((a,b)=>a+b,0)/returns.length;
  const variance = returns.reduce((a,b)=>a+(b-mean)**2,0)/(returns.length-1);
  const periodsPerYear = ({"15m": 365*24*4, "1h": 365*24, "4h": 365*6, "1d": 365})[interval] || 365;
  const annualizedVolatility = Math.sqrt(variance*periodsPerYear)*100;
  let peak = closes[0], maxDrawdown = 0;
  for (const price of closes) { peak = Math.max(peak,price); maxDrawdown = Math.min(maxDrawdown,(price/peak-1)*100); }
  const sorted = [...returns].sort((a,b)=>a-b);
  const var95 = sorted[Math.max(0,Math.floor(sorted.length*0.05))]*100;
  const regime = annualizedVolatility > 100 ? "High volatility" : annualizedVolatility > 45 ? "Elevated volatility" : "Lower observed volatility";
  return { annualizedVolatility, maxDrawdown, var95, regime, observationCount: returns.length };
}
