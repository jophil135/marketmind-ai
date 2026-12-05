import "dotenv/config";
import express from "express";
import cors from "cors";
import { getMarketTickers, getKlines } from "./services/market.js";
import { getNews } from "./services/news.js";
import { buildAnalysis } from "./services/analysis.js";
import { generateAICommentary } from "./services/ai.js";

const app = express();
const port = Number(process.env.PORT || 4000);
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || "http://localhost:5173" }));
app.use(express.json({ limit:"100kb" }));

const cache = new Map();
async function cached(key, ttl, fn) {
  const hit=cache.get(key);
  if (hit && Date.now()-hit.at<ttl) return hit.value;
  const value=await fn(); cache.set(key,{at:Date.now(),value}); return value;
}
app.get("/api/health",(req,res)=>res.json({ok:true,service:"marketmind-api",time:new Date().toISOString()}));
app.get("/api/markets",async(req,res)=>{
  try { res.json({data:await cached("markets",8000,getMarketTickers),source:"Binance",asOf:new Date().toISOString()}); }
  catch(e){res.status(502).json({error:"Market data temporarily unavailable",detail:e.message});}
});
app.get("/api/candles",async(req,res)=>{
  try { const {symbol="BTCUSDT",interval="1h",limit=240}=req.query; const data=await cached(`candles:${symbol}:${interval}:${limit}`,15000,()=>getKlines(symbol,interval,limit)); res.json({data,source:"Binance",asOf:new Date().toISOString()}); }
  catch(e){res.status(400).json({error:"Unable to retrieve candles",detail:e.message});}
});
app.get("/api/news",async(req,res)=>{
  try {res.json({data:await cached("news",120000,getNews),source:"Public RSS feeds",asOf:new Date().toISOString()});}
  catch(e){res.status(502).json({error:"News feed unavailable",detail:e.message});}
});
app.get("/api/analysis",async(req,res)=>{
  try { const symbol=String(req.query.symbol||"BTCUSDT"); const interval=String(req.query.interval||"1h"); const candles=await getKlines(symbol,interval,240); res.json({data:buildAnalysis(candles,symbol,interval)}); }
  catch(e){res.status(502).json({error:"Analysis unavailable",detail:e.message});}
});
app.post("/api/report",async(req,res)=>{
  try {
    const symbol=String(req.body?.symbol||"BTCUSDT");
    const [candles,news]=await Promise.all([getKlines(symbol,"1d",180),getNews()]);
    const analysis=buildAnalysis(candles,symbol);
    const context={analysis,news:news.slice(0,8).map(({title,source,publishedAt,sentiment,topic})=>({title,source,publishedAt,sentiment,topic}))};
    const ai=await generateAICommentary(context);
    res.json({title:`${symbol} market intelligence report`,createdAt:new Date().toISOString(),analysis,news:context.news,ai,scope:"Educational market research; not personalized financial advice."});
  } catch(e){res.status(502).json({error:"Report generation failed",detail:e.message});}
});
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:"Unexpected server error"});});
app.listen(port,()=>console.log(`MarketMind API listening on ${port}`));
