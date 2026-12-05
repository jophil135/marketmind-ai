const FEEDS = [
  ["CoinDesk","https://www.coindesk.com/arc/outboundfeeds/rss/"],
  ["Cointelegraph","https://cointelegraph.com/rss"]
];

function decode(s="") {
  return s.replace(/<!\[CDATA\[|\]\]>/g,"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
}
function tag(xml, name) {
  const match = xml.match(new RegExp(`<${name}(?:\\\\s[^>]*)?>([\\\\s\\\\S]*?)<\\\\/${name}>`,"i"));
  return match ? decode(match[1]) : "";
}
function classify(title) {
  const t = title.toLowerCase();
  const positive = ["approval","approved","adoption","partnership","surge","rally","record high","inflow","upgrade"];
  const negative = ["hack","exploit","lawsuit","ban","outflow","crash","investigation","liquidation","fraud"];
  const pos = positive.some(w=>t.includes(w)), neg = negative.some(w=>t.includes(w));
  const sentiment = pos && !neg ? "Positive wording" : neg && !pos ? "Negative wording" : "Mixed / neutral";
  const topics = [["Regulation",["sec","regulation","government","law","court","policy","ban"]],["Security",["hack","exploit","attack","breach"]],["Institutional",["etf","institution","fund","bank"]],["Macro & politics",["election","war","tariff","central bank","fed","politic"]]];
  const topic = topics.find(([_,words])=>words.some(w=>t.includes(w)))?.[0] || "Market";
  return { sentiment, topic };
}
export async function getNews() {
  const results = await Promise.allSettled(FEEDS.map(async ([source,url])=>{
    const res = await fetch(url,{headers:{"User-Agent":"MarketMindAI/1.0"}});
    if (!res.ok) throw new Error(`RSS ${res.status}`);
    const xml = await res.text();
    return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].slice(0,12).map(m=>{
      const item=m[1], title=tag(item,"title"), link=tag(item,"link"), date=tag(item,"pubDate");
      return { title,link,source,publishedAt:date,...classify(title) };
    }).filter(x=>x.title && x.link);
  }));
  return results.flatMap(r=>r.status==="fulfilled"?r.value:[]).sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt)).slice(0,20);
}
