(() => {
  // Small offline notice
  const bar = document.createElement("div");
  bar.textContent = "No internet. Some features won’t work.";
  bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:60;padding:8px;text-align:center;background:#fbbf24;color:#08080f;font:700 13px system-ui";
  const net = () => navigator.onLine ? bar.remove() : document.body.append(bar);
  addEventListener("online", net);
  addEventListener("offline", net);
  net();

  // First-time tour
  if (!/\/dashboard(\.html)?$/.test(location.pathname) || localStorage.getItem("devora_tour")) return;
  const slides = [
    ["fa-book-open", "Lessons", "Learn HTML, CSS, JavaScript, Python and more, with code you can run."],
    ["fa-trophy", "Challenges", "Five new ones every day. Pass them to earn XP."],
    ["fa-robot", "Tutor", "Stuck? Ask the AI tutor. You get 10 requests a day."]
  ];
  let n = 0;
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:55;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:32px;text-align:center;background:radial-gradient(circle at 50% 20%,#2a1466,#08080f 70%);color:#f5f5fa";
  const done = () => { localStorage.setItem("devora_tour", "1"); box.remove(); };
  const draw = () => {
    const [icon, title, text] = slides[n];
    box.innerHTML = `<i class="fa-solid ${icon}" style="font-size:4.5rem;color:#c6f94f"></i><h1 style="margin:8px 0">${title}</h1><p style="max-width:320px;margin:0">${text}</p><div style="letter-spacing:8px;color:#8b5cf6">${slides.map((s, i) => i === n ? "●" : "○").join("")}</div><button type="button" data-next style="width:100%;max-width:320px;padding:15px;border:0;border-radius:16px;background:#c6f94f;color:#08080f;font:700 1rem system-ui">${n === 2 ? "Start learning" : "Next"}</button><button type="button" data-skip style="background:none;border:0;color:#a9a9bd;padding:10px">Skip</button>`;
  };
  box.onclick = e => {
    if (e.target.closest("[data-skip]")) done();
    else if (e.target.closest("[data-next]")) ++n < slides.length ? draw() : done();
  };
  draw();
  document.body.append(box);
})();
