const BINANCE = "https://api.binance.com/api/v3";
const allowedIntervals = new Set(["15m","1h","4h","1d"]);

export async function getMarketTickers() {
  const response = await fetch(`${BINANCE}/ticker/24hr`);
  if (!response.ok) throw new Error(`Binance ticker returned ${response.status}`);
  const all = await response.json();
  const preferred = ["BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT","XRPUSDT","ADAUSDT","DOGEUSDT","AVAXUSDT","LINKUSDT","TRXUSDT","DOTUSDT","LTCUSDT"];
  const bySymbol = new Map(all.map(x=>[x.symbol,x]));
  return preferred.map(symbol => bySymbol.get(symbol)).filter(Boolean).map(x=>({
    symbol:x.symbol, baseAsset:x.symbol.replace("USDT",""),
    lastPrice:Number(x.lastPrice), priceChangePercent:Number(x.priceChangePercent),
    highPrice:Number(x.highPrice), lowPrice:Number(x.lowPrice), quoteVolume:Number(x.quoteVolume),
    weightedAvgPrice:Number(x.weightedAvgPrice), openTime:x.openTime, closeTime:x.closeTime
  }));
}
export async function getKlines(symbol="BTCUSDT", interval="1h", limit=240) {
  if (!/^[A-Z0-9]{5,15}$/.test(symbol)) throw new Error("Invalid symbol");
  if (!allowedIntervals.has(interval)) throw new Error("Unsupported interval");
  const safeLimit = Math.max(50,Math.min(500,Number(limit)||240));
  const response = await fetch(`${BINANCE}/klines?symbol=${symbol}&interval=${interval}&limit=${safeLimit}`);
  if (!response.ok) throw new Error(`Binance candles returned ${response.status}`);
  const raw = await response.json();
  return raw.map(k=>({ time:Math.floor(k[0]/1000), open:Number(k[1]), high:Number(k[2]), low:Number(k[3]), close:Number(k[4]), volume:Number(k[5]) }));
}
