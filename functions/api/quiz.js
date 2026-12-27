const json = (b, status = 200) => Response.json(b, { status });
const TOPICS = ["HTML", "CSS", "JavaScript", "Python", "Bash", "Git", "Deployment"];
const valid = q => Array.isArray(q) && q.length === 5 && q.every(x =>
  typeof x.q === "string" && Array.isArray(x.options) && x.options.length === 4 &&
  Number.isInteger(x.answer) && x.answer >= 0 && x.answer < 4);

export async function onRequestPost({ request, env }) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sign in first" }, 401);
  let topic;
  try { ({ topic } = await request.json()); } catch (e) {}
  if (!TOPICS.includes(topic)) return json({ error: "Unknown topic" }, 400);

  const rpc = (name, args) => fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_KEY, Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify(args)
  });
  const first = await rpc("quiz_next", { p_topic: topic });
  if (!first.ok) return json({ error: "Quiz check failed " + first.status }, 500);
  const next = await first.json();
  if (next.used >= 5) return json({ error: "Daily limit reached" }, 429);

  // Reuse today's shared quiz; only ask Groq when there is none yet
  let questions = next.questions;
  if (!questions) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.GROQ_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.GROQ_MODEL || "openai/gpt-oss-120b",
        reasoning_effort: "low",
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: `Write 5 beginner ${topic} multiple-choice questions (set ${next.slot} of 5, avoid the most obvious ones). Reply only as JSON: {"questions":[{"q":string,"options":[4 strings],"answer":index 0-3,"why":short explanation}]}` }]
      })
    });
    if (!res.ok) { console.log("Groq", res.status, await res.text()); return json({ error: "Quiz maker unavailable" }, 502); }
    try { questions = JSON.parse((await res.json()).choices[0].message.content).questions; } catch (e) {}
    if (!valid(questions)) return json({ error: "Bad quiz, try again" }, 502);
  }
  const taken = await rpc("quiz_take", { p_secret: env.QUIZ_SECRET, p_topic: topic, p_questions: questions });
  if (!taken.ok) return json({ error: "Could not save quiz " + taken.status + " " + (env.QUIZ_SECRET ? "" : "(QUIZ_SECRET missing) ") + (await taken.text()).slice(0, 150) }, 500);
  const out = await taken.json();
  return out ? json(out) : json({ error: "Daily limit reached" }, 429);
}
