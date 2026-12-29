const json = (data, status = 200) => Response.json(data, { status });
const SYSTEM = "You are Devora Tutor, a friendly coding teacher for beginners. Only help with coding and computing. Be brief. Put code in fenced blocks with a language tag. For web examples give one complete html block. Answer as JSON with title (3-5 words for the chat) and reply.";

// Cost of a message: 0 free, 1 normal, 2 detailed, 3 big build
function costOf(text) {
  const t = String(text).trim();
  if (/^(hi+|hey+|hello+|yo|thanks?|thank you|ok(ay)?|cool|nice|bye|good (morning|afternoon|evening|night))( there| bro| tutor)?[\s!.,]*$/i.test(t)) return 0;
  const build = !/^(how|what|why|explain)\b/i.test(t) && /\b(build|create|make|design|code)\b[^.?!\n]{0,60}\b(website|site|portfolio|app|game|dashboard|landing page|web page|project)\b/i.test(t);
  const idea = t.length < 300 && !/\b(what|how|why|explain|is|does)\b/i.test(t) && /\b(portfolio|website|landing page|web ?app|dashboard|game)\b/i.test(t);
  if (build || idea) return 3;
  if (t.length > 900 || /\b(in detail|step by step|full explanation)\b/i.test(t)) return 2;
  return 1;
}

export async function onRequestPost({ request, env }) {
  const headers = { apikey: env.SUPABASE_KEY, Authorization: request.headers.get("Authorization") || "", "Content-Type": "application/json" };
  const user = await fetch(env.SUPABASE_URL + "/auth/v1/user", { headers });
  if (!user.ok) return json({ error: "Please log in" }, 401);

  let contents;
  try {
    const { messages } = await request.json();
    contents = messages.slice(-5).map(m => ({ role: m.mine ? "user" : "model", parts: [{ text: String(m.text).slice(0, 2000) }] }));
  } catch (e) { return json({ error: "Bad request" }, 400); }
  if (!contents.length) return json({ error: "Bad request" }, 400);

  const cost = costOf(contents[contents.length - 1].parts[0].text);
  if (cost === 0) return json({ reply: "Hi! 👋 Ask me any coding question. Greetings are free.", title: "" });

  const credit = await fetch(env.SUPABASE_URL + "/rest/v1/rpc/use_ai_credits", { method: "POST", headers, body: JSON.stringify({ p_cost: cost }) });
  if (!credit.ok) return json({ error: "Credit check failed: " + credit.status + " " + (await credit.text()).slice(0, 150) }, 500);
  const remaining = await credit.json();
  if (remaining < 0) return json({ error: "Daily limit" }, 429);

  const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM }] },
      contents,
      generationConfig: { maxOutputTokens: cost * 2000, responseMimeType: "application/json" }
    })
  });
  if (!res.ok) { const why = await res.text(); console.error(res.status, why); return json({ error: "AI " + res.status + ": " + (why.match(/"message": *"([^"]*)"/)?.[1] || "unavailable").slice(0, 160) }, 502); }
  const out = await res.json();
  const text = (out.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
  if (!text) return json({ error: "No answer" }, 502);
  let answer;
  try { answer = JSON.parse(text); } catch (e) { answer = { reply: text }; }
  return json({ reply: String(answer.reply || text), title: String(answer.title || "").slice(0, 40), remaining });
}
