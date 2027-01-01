(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");
  const grid = document.getElementById("grid");
  if (!grid) return;
  const NEED = 20, NAMES = { html: "HTML", css: "CSS", js: "JavaScript", python: "Python" };
  if (!NAMES[page]) return;
  const storage = { getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k), setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v), removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); } };
  let db = null;
  try { db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } }); } catch (e) {}

  const btn = document.createElement("button");
  btn.type = "button";
  btn.hidden = true;
  btn.style.cssText = "display:flex;gap:8px;justify-content:center;align-items:center;width:100%;margin:14px 0;padding:14px;border-radius:16px;border:1px solid #c6f94f;background:linear-gradient(90deg,#1c3b12,#12121d);color:#f5f5fa;font:700 1rem system-ui,sans-serif";
  btn.innerHTML = '<i class="fa-solid fa-award" style="color:#c6f94f"></i> Get my certificate';
  document.getElementById("count")?.after(btn);

  const draw = () => {
    const done = grid.querySelectorAll(".ok").length;
    btn.hidden = done < NEED;
  };
  new MutationObserver(draw).observe(grid, { childList: true, subtree: true, attributes: true });
  draw();

  function certImage(name, course, date) {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = 1200; c.height = 850;
    const bg = g.createLinearGradient(0, 0, 1200, 850);
    bg.addColorStop(0, "#1b1035"); bg.addColorStop(1, "#08080f");
    g.fillStyle = bg; g.fillRect(0, 0, 1200, 850);
    g.strokeStyle = "#c6f94f"; g.lineWidth = 6; g.strokeRect(40, 40, 1120, 770);
    g.strokeStyle = "#8b5cf633"; g.lineWidth = 2; g.strokeRect(58, 58, 1084, 734);
    g.textAlign = "center";
    g.fillStyle = "#a9a9bd"; g.font = "600 26px system-ui, sans-serif"; g.fillText("DEVORA LAB · CERTIFICATE OF COMPLETION", 600, 190);
    g.fillStyle = "#ffffff"; g.font = "800 70px system-ui, sans-serif"; g.fillText(name, 600, 330);
    g.fillStyle = "#c6f94f"; g.font = "600 32px system-ui, sans-serif"; g.fillText("has completed the", 600, 400);
    g.fillStyle = "#8b5cf6"; g.font = "800 58px system-ui, sans-serif"; g.fillText(course + " Course", 600, 480);
    g.fillStyle = "#a9a9bd"; g.font = "28px system-ui, sans-serif"; g.fillText(date, 600, 560);
    g.fillStyle = "#f5f5fa"; g.font = "700 30px system-ui, sans-serif"; g.fillText("Astro Tech & Design", 600, 730);
    return c;
  }

  btn.onclick = async () => {
    btn.disabled = true;
    const was = btn.innerHTML;
    btn.textContent = "Checking…";
    try {
      const session = db && (await db.auth.getSession()).data.session;
      if (!session) throw new Error("Please sign in first.");
      const { data, error } = await db.rpc("issue_certificate", { p_course: page });
      if (error || !data.ok) throw new Error(data?.error || error?.message || "Not ready yet.");
      const date = new Date(data.issued_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
      const canvas = certImage(data.name, NAMES[page], date);
      const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
      const file = new File([blob], `devora-lab-${page}-certificate.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `I completed the ${NAMES[page]} course on Devora Lab!` });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); }
    } catch (e) { alert(e.message); }
    btn.disabled = false;
    btn.innerHTML = was;
  };
})();
