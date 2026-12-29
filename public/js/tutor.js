const $ = id => document.getElementById(id);
const storage = {
  getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
  setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
  removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
};
let db = null;
try { db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } }); } catch (e) {}
const preview = typeof SUPABASE_URL === "undefined";
if (!preview) {
  const toLogin = () => location.replace("login.html");
  if (!db) toLogin();
  else db.auth.getSession().then(({ data }) => { if (!data.session) toLogin(); });
}

// The server must enforce this limit too. The bar only displays it.
const LIMIT = 10;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const today = () => new Date(Date.now() - 6 * 3600e3).toDateString(); // new day at 6am
let chats = load("devora_chats", []), chat = null, busy = false;
const used = () => { const u = load("devora_credits", {}); return u.day === today() ? u.n : 0; };
function credits() {
  const left = Math.max(0, LIMIT - used());
  $("left").textContent = `⚡ ${left} of ${LIMIT} requests left · resets 6am`;
  $("bar").value = left;
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
function codeBlock(lang, code) {
  const box = el("div", "block"), tools = el("div", "tools"), pre = el("pre"), c = el("code", "language-" + lang, code);
  tools.append(el("span", "", lang || "code"));
  const copy = el("button", "", "Copy");
  copy.onclick = () => navigator.clipboard.writeText(code).then(() => copy.textContent = "Copied");
  tools.append(copy);
  pre.append(c);
  box.append(tools, pre);
  if (window.hljs && hljs.getLanguage(lang)) hljs.highlightElement(c);
  if (lang === "html") {
    const run = el("button", "run", "▷ Run");
    let frame = null;
    run.onclick = () => {
      if (frame) { frame.remove(); frame = null; run.textContent = "▷ Run"; return; }
      frame = el("iframe");
      frame.sandbox = "allow-scripts";
      frame.srcdoc = code;
      box.append(frame);
      run.textContent = "Close";
      frame.scrollIntoView({ block: "nearest" });
    };
    tools.append(run);
  }
  return box;
}
function add(text, mine) {
  const d = el("div", "msg " + (mine ? "mine" : "bot-msg"));
  if (mine) d.textContent = text;
  else text.split("```").forEach((part, i) => {
    if (i % 2) {
      const n = part.indexOf("\n");
      d.append(codeBlock(part.slice(0, n).trim(), part.slice(n + 1).trimEnd()));
    } else if (part.trim()) d.append(el("div", "", part.trim()));
  });
  $("log").append(d);
  d.scrollIntoView({ block: "nearest" });
  return d;
}
function open_(c) {
  chat = c;
  document.querySelectorAll(".msg").forEach(m => m.remove());
  $("welcome").hidden = !!c;
  $("title").textContent = c ? c.title : "New chat";
  if (c) c.msgs.forEach(m => add(m.text, m.mine));
  $("drawer").hidden = true;
}
function history_() {
  const d = $("drawer");
  d.hidden = !d.hidden;
  d.textContent = "";
  chats.forEach(c => { const b = el("button", "", c.title); b.onclick = () => !busy && open_(c); d.append(b); });
  if (!chats.length) { d.append(el("p", "", "No chats yet.")); return; }
}
const sample = 'Here is a simple web page:\n```html\n<h1>Hello!</h1>\n<p>My first page.</p>\n<button onclick="this.textContent=\'It works!\'">Tap me</button>\n```\nTap Run to see it.';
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

function confirmCost(message, cost, left) {
  document.getElementById("cost")?.remove();
  const card = el("div", "msg bot-msg", `This request uses ${cost} of your ${left} remaining free requests.`);
  card.id = "cost";
  const row = el("div", "cost-row"), yes = el("button", "yes", "Send"), no = el("button", "", "Cancel");
  yes.type = no.type = "button";
  yes.onclick = () => { card.remove(); ask(message, true); };
  no.onclick = () => card.remove();
  row.append(yes, no);
  card.append(row);
  $("welcome").hidden = true;
  $("log").append(card);
  card.scrollIntoView({ block: "nearest" });
}

async function ask(message, approved) {
  if (!message || busy) return;
  const cost = costOf(message), left = Math.max(0, LIMIT - used());
  document.getElementById("cost")?.remove();
  if (cost === 0) {
    $("welcome").hidden = true;
    $("q").value = "";
    add(message, true);
    add("Hi! 👋 Ask me any coding question. Greetings are free.");
    return;
  }
  if (cost > left) { $("welcome").hidden = true; add(`This needs ${cost} requests, but you have ${left}. They reset at 6am.`); return; }
  if (cost > 1 && !approved) return confirmCost(message, cost, left);
  busy = true;
  $("send").disabled = true;
  if (!chat) { chat = { title: message.slice(0, 30), msgs: [] }; chats.unshift(chat); }
  $("welcome").hidden = true;
  $("title").textContent = chat.title;
  $("q").value = "";
  chat.msgs.push({ mine: true, text: message });
  add(message, true);
  const wait = add("Thinking…");
  try {
    let answer = { reply: sample };
    if (!preview) {
      const { data } = await db.auth.getSession();
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + data.session.access_token },
        body: JSON.stringify({ messages: chat.msgs.slice(-5) })
      });
      if (!res.ok) throw new Error(res.status + " " + ((await res.json().catch(() => ({}))).error || ""));
      answer = await res.json();
    }
    wait.remove();
    if (answer.title && chat.msgs.length === 1) $("title").textContent = chat.title = answer.title;
    chat.msgs.push({ mine: false, text: answer.reply });
    add(answer.reply);
    save("devora_credits", { day: today(), n: answer.remaining >= 0 ? LIMIT - answer.remaining : used() + cost });
    chats = chats.slice(0, 20);
    save("devora_chats", chats);
  } catch (e) {
    wait.textContent = e.message.startsWith("429") ? "Daily limit reached. It resets at 6am." : "Tutor error: " + e.message;
    chat.msgs.pop();
  }
  busy = false;
  $("send").disabled = false;
  credits();
}
$("form").onsubmit = e => { e.preventDefault(); ask($("q").value.trim()); };
document.querySelectorAll(".chips button").forEach(b => b.onclick = () => ask(b.textContent));
$("new").onclick = () => !busy && open_(null);
$("hist").onclick = history_;
credits();
$("clear").onclick = () => { if (busy || !chat) return; chats = chats.filter(c => c !== chat); save("devora_chats", chats); open_(null); };
// A lesson page can pass a question in the address
const asked = new URLSearchParams(location.search).get("q");
if (asked) $("q").value = asked.slice(0, 1000);

// Show the real count from the database
async function syncCredits() {
  if (!db) return;
  const day = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10); // 6am in Lesotho
  const { data, error } = await db.from("ai_usage").select("n").eq("day", day);
  if (error) return;
  save("devora_credits", { day: today(), n: data[0] ? data[0].n : 0 });
  credits();
}
syncCredits();
$("form").addEventListener("submit", () => setTimeout(syncCredits, 5000));
document.querySelectorAll(".chips button").forEach(b => b.addEventListener("click", () => setTimeout(syncCredits, 5000)));

// Keep the chat box above the keyboard
(() => {
  const view = window.visualViewport;
  if (!view) return;
  const fit = () => {
    document.documentElement.style.setProperty("--app-h", view.height + "px");
    scrollTo(0, 0);
    $("log").scrollTop = $("log").scrollHeight;
  };
  view.addEventListener("resize", fit);
  fit();
})();
