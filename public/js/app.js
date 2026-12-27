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
