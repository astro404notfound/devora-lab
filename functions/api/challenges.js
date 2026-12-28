const json = (b, status = 200) => Response.json(b, { status });
const TYPES = ["html", "css", "js", "python", "command"];
const str = v => typeof v === "string" && v.length > 0 && v.length < 600;
function valid(list) {
  return Array.isArray(list) && list.length === 5 && list.every((c, i) => c && c.type === TYPES[i] && str(c.title) && str(c.task) && (
    c.type === "html" ? str(c.selector) :
    c.type === "css" ? str(c.selector) && str(c.property) && str(c.value) && str(c.starter) :
    c.type === "js" ? str(c.solution) :
    c.type === "python" ? str(c.starter) && str(c.answer) : str(c.answer)));
}

export async function onRequestPost({ request, env }) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sign in first" }, 401);
  const rpc = (name, args) => fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_KEY, Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify(args)
  });
  const found = await rpc("get_challenges", {});
  if (!found.ok) return json({ error: "Challenge check failed " + found.status }, 500);
  const today = await found.json();
  if (today.items) return json(today);

  const command = ["Bash", "Git", "Deployment with Git"][Math.floor(Math.random() * 3)];
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.GROQ_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.GROQ_MODEL || "openai/gpt-oss-120b",
      reasoning_effort: "low",
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: `Write 5 beginner coding challenges for ${today.day}. Reply only as JSON {"items":[...]} with exactly these, in this order, each with "type", "title" and "task":
1 {"type":"html","selector": a CSS selector that must match an element with text or an input after the student solves it}
2 {"type":"css","starter": HTML with an empty <style></style> and the element,"selector","property","value"} (one simple property; the task states the exact value)
3 {"type":"js","solution": short JavaScript that prints the expected result with console.log; no DOM, network or randomness} (the task states exactly what to print)
4 {"type":"python","starter": short Python code, "answer": its exact printed output} (the task asks to type the output)
5 {"type":"command","answer": one exact ${command} command} (the task asks to type the command and names any file or folder)` }]
    })
  });
  if (!res.ok) { console.log("Groq", res.status, await res.text()); return json({ error: "Challenge maker unavailable" }, 502); }
  let items;
  try { items = JSON.parse((await res.json()).choices[0].message.content).items; } catch (e) {}
  if (!valid(items)) return json({ error: "Bad challenges, try again" }, 502);
  const saved = await rpc("save_challenges", { p_secret: env.QUIZ_SECRET, p_items: items });
  if (!saved.ok) return json({ error: "Could not save challenges " + saved.status }, 500);
  return json(await saved.json());
}
