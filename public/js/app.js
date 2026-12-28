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
