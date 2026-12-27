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
