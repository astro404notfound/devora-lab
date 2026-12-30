(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const MAIL = "mailto:devora.lab.support@gmail.com";
  const report = () => `${MAIL}?subject=${encodeURIComponent("Problem in Devora Lab")}&body=${encodeURIComponent(`What happened:\n\n\nPage: ${document.referrer || location.pathname}\nPhone: ${navigator.userAgent}`)}`;
  const link = (href, icon, small, title) => {
    const a = el("a", "next"), i = el("i", "fa-solid " + icon), s = el("span");
    a.href = href;
    s.append(el("small", "", small), el("b", "", title));
    a.append(i, s);
    return a;
  };

  // Topic pages: remember the last topic, and bookmarks
  const grid = document.getElementById("grid"), name = document.getElementById("name");
  if (grid && name) {
    let current = null;
    const star = el("button", "");
    star.type = "button";
    const marked = () => load("devora_marks", []).some(m => m.url === current?.url);
    const draw = () => star.innerHTML = `<i class="fa-${marked() ? "solid" : "regular"} fa-bookmark"></i> ${marked() ? "Saved" : "Bookmark"}`;
    star.onclick = () => {
      const marks = load("devora_marks", []).filter(m => m.url !== current.url);
      if (!marked()) marks.unshift(current);
      save("devora_marks", marks.slice(0, 30));
      draw();
    };
    name.after(star);
    grid.addEventListener("click", e => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      current = { url: `${page}.html#t=${b.dataset.i}`, title: b.textContent.trim(), course: page.toUpperCase() };
      save("devora_last", current);
      draw();
    });
    const wanted = location.hash.match(/^#t=(\d+)$/);
    if (wanted) grid.querySelector(`button[data-i="${wanted[1]}"]`)?.click();
  }

  // Bash, Git and Deployment: remember the last step
  const path = document.getElementById("list");
  if (["bash", "git", "deploy"].includes(page) && path) {
    path.addEventListener("click", e => {
      const s = e.target.closest("summary");
      if (!s) return;
      const n = [...path.children].indexOf(s.parentElement);
      save("devora_last", { url: `${page}.html#s=${n}`, title: s.textContent.trim(), course: page.toUpperCase() });
    });
    const wanted = location.hash.match(/^#s=(\d+)$/), d = wanted && path.children[wanted[1]];
    if (d) { d.open = true; d.scrollIntoView(); }
  }

  // Share card
  async function share() {
    const p = load("devora_progress", {});
    const lessons = Object.values(p.done || {}).reduce((n, a) => n + a.length, 0);
    const xp = lessons * 20 + (p.xp || 0);
    const c = el("canvas"), g = c.getContext("2d");
    c.width = c.height = 1080;
    const bg = g.createLinearGradient(0, 0, 1080, 1080);
    bg.addColorStop(0, "#2a1466"); bg.addColorStop(.6, "#08080f"); bg.addColorStop(1, "#26330d");
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1080);
    g.textAlign = "center";
    const text = (t, y, size, color) => { g.font = `800 ${size}px system-ui, sans-serif`; g.fillStyle = color; g.fillText(t, 540, y); };
    text("Devora Lab", 170, 90, "#ffffff");
    text("Learn. Build. Ship.", 240, 42, "#c6f94f");
    text("Level " + (Math.floor(xp / 100) + 1), 520, 170, "#8b5cf6");
    text(xp + " XP", 660, 90, "#c6f94f");
    text(lessons + " lessons and challenges done", 760, 44, "#ffffff");
    text("from Astro Tech & Design", 1000, 34, "#a9a9bd");
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    const file = new File([blob], "devora-progress.png", { type: "image/png" });
    const data = { files: [file], text: "I’m learning to code on Devora Lab! " + location.origin };
    if (navigator.canShare?.(data)) return navigator.share(data).catch(() => {});
    const a = el("a");
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  }

  // Home: continue, share, bookmarks, report
  const home = document.getElementById("home");
  if (page === "dashboard" && home) {
    const last = load("devora_last", null);
    if (last) home.append(link(last.url, "fa-clock-rotate-left", "WHERE YOU LEFT OFF", `${last.course}: ${last.title}`));
    load("devora_marks", []).slice(0, 5).forEach(m => home.append(link(m.url, "fa-bookmark", "BOOKMARK", `${m.course}: ${m.title}`)));
    const s = link("#home", "fa-share-nodes", "SHARE", "Share my progress");
    s.onclick = e => { e.preventDefault(); share(); };
    home.append(s);
    const menu = document.getElementById("menu");
    if (menu) {
      const a = el("a"), i = el("i", "fa-solid fa-bug");
      a.href = report();
      a.append(i, "Report a problem");
      menu.append(a);
    }
  }
})();
