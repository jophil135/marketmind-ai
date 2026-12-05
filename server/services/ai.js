export async function generateAICommentary(context) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { provider:"rule-based fallback", commentary:"AI commentary is not configured. The quantitative summary below is calculated locally from retrieved exchange candles. Add OPENAI_API_KEY on the server to enable an AI-written explanation.", limitations:["No social-network firehose is connected.","News labels are headline-level heuristics.","Forecasts are scenarios, not guaranteed outcomes."] };
  const response = await fetch("https://api.openai.com/v1/responses",{
    method:"POST",
    headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},
    body:JSON.stringify({
      model:process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input:[
        {role:"system",content:"You are a cautious quantitative market research assistant. Explain evidence and uncertainty. Never give personalized financial advice, trading instructions, guaranteed predictions, or invented facts. Clearly separate observed data from interpretation. Do not infer political facts not present in the supplied context."},
        {role:"user",content:`Write a concise educational market research note using only this JSON context. Include observed facts, plausible scenarios, invalidation conditions, and data limitations. Context: ${JSON.stringify(context)}`}
      ],
      max_output_tokens:650
    })
  });
  if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
  const data = await response.json();
  const text = (data.output || []).flatMap(x=>x.content || []).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
  return { provider:"OpenAI", commentary:text, limitations:["Model-generated interpretation can be wrong.","No model output is a guaranteed forecast.","Only supplied source data was considered."] };
}
