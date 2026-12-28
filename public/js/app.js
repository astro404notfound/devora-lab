(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");

  // Bottom menu on learning pages
  if (["html", "css", "js", "py", "bash", "git", "deploy", "quiz"].includes(page)) {
    const nav = document.createElement("nav");
    nav.id = "tabs-app";
    nav.innerHTML = [["dashboard.html#home", "house", "Home"], ["dashboard.html#lessons", "book-open", "Lessons"], ["quiz.html", "circle-question", "Quiz"], ["tutor.html", "robot", "Tutor"]]
      .map(([href, icon, name]) => `<a href="${href}" class="${(page === "quiz" ? name === "Quiz" : name === "Lessons") ? "on" : ""}"><i class="fa-solid fa-${icon}"></i>${name}</a>`).join("");
    document.body.append(nav);
    document.body.classList.add("has-tabs");
  }

  // Android Back closes an open topic instead of leaving the page
  const lesson = document.getElementById("lesson");
  if (lesson) {
    new MutationObserver(() => {
      if (!lesson.hidden && !history.state?.topic) history.pushState({ topic: true }, "");
      else if (lesson.hidden && history.state?.topic) history.back();
    }).observe(lesson, { attributes: true, attributeFilter: ["hidden"] });
    addEventListener("popstate", () => { if (!lesson.hidden) document.getElementById("back").click(); });
  }
})();

// App-style Back: Home, then tabs, then lesson pages
(() => {
  const info = url => {
    const u = new URL(url, location.href);
    const page = u.pathname.split("/").pop().replace(".html", "");
    const view = page === "dashboard" ? (u.hash || "#home") : "";
    const level = view === "#home" ? 0 : u.searchParams.has("q") ? 3 : ["dashboard", "quiz", "tutor", "login"].includes(page) ? 1 : 2;
    return { id: page + view, level };
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.defaultPrevented) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin) return;
    const to = info(url), from = info(location.href);
    const old = window.navigation?.entries().slice(0, navigation.currentEntry.index).reverse().find(x => info(x.url).id === to.id);
    if (old && to.level < from.level) { e.preventDefault(); navigation.traverseTo(old.key); }
    else if (to.level <= from.level) { e.preventDefault(); location.replace(url.href); }
  });
})();

// Stay on Home when swiping back
(() => {
  if (!/\/dashboard(\.html)?$/.test(location.pathname)) return;
  const atHome = () => !location.hash || location.hash === "#home";
  const guard = () => { if (atHome() && !history.state?.guard) history.pushState({ guard: true }, ""); };
  addEventListener("pointerup", () => setTimeout(guard, 0));
  addEventListener("popstate", guard);
  guard();
})();

// Cloud progress
(async () => {
  if (!window.supabase || typeof SUPABASE_URL !== "string") return;
  const storage = {
    getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
    setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
    removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  };
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } });
  const user = (await db.auth.getSession()).data.session?.user;
  if (!user) return;
  const KEY = "devora_progress";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const merge = (a, b) => {
    const union = (x = [], y = []) => [...new Set([...x, ...y])].sort();
    const done = {};
    union(Object.keys(a.done || {}), Object.keys(b.done || {})).forEach(k => done[k] = union(a.done?.[k], b.done?.[k]));
    return { done, days: union(a.days, b.days), xp: Math.max(a.xp || 0, b.xp || 0) };
  };
  const { data, error } = await db.from("progress").select("data").maybeSingle();
  if (error) return console.log(error.message);
  const owner = localStorage.getItem("devora_owner");
  const local = owner && owner !== user.id ? {} : read();
  const merged = merge(local, data?.data || {});
  const changed = JSON.stringify(merge(read(), {})) !== JSON.stringify(merged);
  const set = Storage.prototype.setItem;
  set.call(localStorage, "devora_owner", user.id);
  set.call(localStorage, KEY, JSON.stringify(merged));
  const push = () => db.from("progress").upsert({ user_id: user.id, data: read() }).then(({ error }) => error && console.log(error.message));
  Storage.prototype.setItem = function (k, v) {
    set.call(this, k, v);
    if (this === localStorage && k === KEY) push();
  };
  await push();
  if (changed && /\/dashboard(\.html)?$/.test(location.pathname)) location.reload();
})();

// AI code help
(() => {
  const code = document.getElementById("code"), run = document.getElementById("run"), out = document.getElementById("out");
  if (window.aiHelpOn || !code || !run || !window.supabase || typeof SUPABASE_URL !== "string") return;
  const storage = {
    getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
    setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
    removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  };
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } });
  window.aiHelpOn = true; const btn = document.createElement("button"), box = document.createElement("div");
  btn.type = "button"; box.id = "ai-help"; box.id = "ai-help";
  btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI help';
  box.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;background:#1a1a2e;border:1px solid #8b5cf6;border-radius:14px;padding:14px;margin:10px 0";
  box.hidden = true;
  document.getElementById("done").after(btn); document.getElementById("ask").after(box);
  const clear = () => { box.hidden = true; };
  code.addEventListener("input", clear);
  document.getElementById("back")?.addEventListener("click", clear);
  btn.onclick = async () => {
    btn.disabled = true;
    box.hidden = false;
    box.textContent = "Checking your code…";
    try {
      const session = (await db.auth.getSession()).data.session;
      if (!session) throw new Error("Please sign in first.");
      const output = out && out.tagName === "PRE" ? out.textContent.slice(-200) : "";
      const text = `Explain any error in my code simply and show a fix. If it is correct, suggest one improvement.\nPage: ${document.title}\nCode:\n${code.value.slice(0, 600)}\nOutput:\n${output}`;
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ messages: [{ mine: true, text }] })
      });
      if (res.status === 429) throw new Error("No AI messages left today. They reset at 6am.");
      if (!res.ok) throw new Error("AI help isn’t available right now.");
      box.textContent = (await res.json()).reply;
    } catch (e) { box.textContent = e.message; }
    btn.disabled = false;
  };
})();

// AI code help
(() => {
  const code = document.getElementById("code"), run = document.getElementById("run"), out = document.getElementById("out");
  if (window.aiHelpOn || !code || !run || !window.supabase || typeof SUPABASE_URL !== "string") return;
  const storage = {
    getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
    setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
    removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  };
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } });
  window.aiHelpOn = true; const btn = document.createElement("button"), box = document.createElement("div");
  btn.type = "button"; box.id = "ai-help"; box.id = "ai-help";
  btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI help';
  box.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;background:#1a1a2e;border:1px solid #8b5cf6;border-radius:14px;padding:14px;margin:10px 0";
  box.hidden = true;
  document.getElementById("done").after(btn); document.getElementById("ask").after(box);
  const clear = () => { box.hidden = true; };
  code.addEventListener("input", clear);
  document.getElementById("back")?.addEventListener("click", clear);
  btn.onclick = async () => {
    btn.disabled = true;
    box.hidden = false;
    box.textContent = "Checking your code…";
    try {
      const session = (await db.auth.getSession()).data.session;
      if (!session) throw new Error("Please sign in first.");
      const output = out && out.tagName === "PRE" ? out.textContent.slice(-200) : "";
      const text = `Explain any error in my code simply and show a fix. If it is correct, suggest one improvement.\nPage: ${document.title}\nCode:\n${code.value.slice(0, 600)}\nOutput:\n${output}`;
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ messages: [{ mine: true, text }] })
      });
      if (res.status === 429) throw new Error("No AI messages left today. They reset at 6am.");
      if (!res.ok) throw new Error("AI help isn’t available right now.");
      box.textContent = (await res.json()).reply;
    } catch (e) { box.textContent = e.message; }
    btn.disabled = false;
  };
})();

// Make sure the formatter is loaded
if (document.getElementById("more") || document.getElementById("log")) {
  if (!document.querySelector('script[src*="format.js"]')) {
    const s = document.createElement("script"); s.src = "/js/format.js?v=2"; document.body.append(s);
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "/css/format.css?v=2"; document.head.append(c);
  }
}

// Proper icons on lesson buttons
(() => {
  const icons = { tweak: "fa-wand-magic-sparkles", ask: "fa-comments", run: "fa-play", done: "fa-circle-check" };
  Object.entries(icons).forEach(([id, icon]) => {
    const b = document.getElementById(id);
    if (!b) return;
    const draw = () => {
      if (b.querySelector("i")) return;
      const i = document.createElement("i");
      i.className = "fa-solid " + icon;
      b.replaceChildren(i, " " + b.textContent.replace(/^[^A-Za-z]+/, ""));
    };
    new MutationObserver(draw).observe(b, { childList: true });
    draw();
  });
})();
