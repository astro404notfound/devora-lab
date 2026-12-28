const json = (b, status = 200) => Response.json(b, { status });
const TYPES = ["html", "css", "js", "python", "command"];
const need = { html: ["selector", "text"], css: ["starter", "selector", "property", "value"], js: ["solution"], python: ["starter", "answer"], command: ["answer"] };
function tidy(list) {
  if (!Array.isArray(list)) return "no list";
  const out = [];
  for (const type of TYPES) {
    const c = list.find(x => x && String(x.type).toLowerCase() === type) || list[TYPES.indexOf(type)];
    if (!c) return "missing " + type;
    const item = { type };
    for (const key of ["title", "task", ...need[type]]) {
      item[key] = typeof c[key] === "number" ? String(c[key]) : c[key];
      if (typeof item[key] !== "string" || !item[key] || item[key].length > 2000) return type + " " + key;
    }
    out.push(item);
  }
  return out;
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
1 {"type":"html","selector": a simple tag selector such as p or h2,"text": the exact text it must contain} (the task must name the tag and the exact text, and never mention selectors)
2 {"type":"css","starter": HTML with an empty <style></style> and the element,"selector","property","value"} (one simple property; the task states the exact value)
3 {"type":"js","solution": short JavaScript that prints the expected result with console.log; no DOM, network or randomness} (the task states exactly what to print)
4 {"type":"python","starter": short Python code, "answer": its exact printed output} (the task asks to type the output)
5 {"type":"command","answer": one exact ${command} command} (the task asks to type the command and names any file or folder)` }]
    })
  });
  if (!res.ok) { console.log("Groq", res.status, await res.text()); return json({ error: "Challenge maker unavailable" }, 502); }
  let items;
  try { items = JSON.parse((await res.json()).choices[0].message.content).items; } catch (e) {}
  const clean = tidy(items);
  if (!Array.isArray(clean)) return json({ error: "Bad challenges: " + clean }, 502);
  items = clean;
  const saved = await rpc("save_challenges", { p_secret: env.QUIZ_SECRET, p_items: items });
  if (!saved.ok) return json({ error: "Could not save challenges " + saved.status }, 500);
  return json(await saved.json());
}
