const API_BASE = import.meta.env.VITE_API_BASE || "";

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export const getMarkets = () => request("/api/markets");
export const getCandles = (symbol = "BTCUSDT", interval = "1h", limit = 240) =>
  request(`/api/candles?symbol=${encodeURIComponent(symbol)}&interval=${interval}&limit=${limit}`);
export const getNews = () => request("/api/news");
export const getAnalysis = (symbol = "BTCUSDT", interval = "1h") =>
  request(`/api/analysis?symbol=${encodeURIComponent(symbol)}&interval=${interval}`);
export async function createReport(symbol = "BTCUSDT") {
  const response = await fetch(`${API_BASE}/api/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symbol })
  });
  if (!response.ok) throw new Error(`Report failed (${response.status})`);
  return response.json();
}
