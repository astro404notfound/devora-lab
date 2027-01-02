(() => {
  const page = location.pathname.split("/").pop().replace(".html", "");
  const grid = document.getElementById("grid");
  if (!grid) return;
  const COURSES = {
    html: { name: "HTML", icon: "</>", color: "#f97316", need: 20, code: "HTML" },
    css: { name: "CSS", icon: "{ }", color: "#3b82f6", need: 20, code: "CSS" },
    js: { name: "JavaScript", icon: "JS", color: "#facc15", need: 20, code: "JS" },
    python: { name: "Python", icon: "Py", color: "#8b5cf6", need: 20, code: "PY" }
  };
  const info = COURSES[page];
  if (!info) return;
  const storage = { getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k), setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v), removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); } };
  let db = null;
  try { db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } }); } catch (e) {}

  const btn = document.createElement("button");
  btn.type = "button";
  btn.hidden = true;
  btn.style.cssText = `display:flex;gap:8px;justify-content:center;align-items:center;width:100%;margin:14px 0;padding:14px;border-radius:16px;border:1px solid ${info.color};background:#12121d;color:#f5f5fa;font:700 1rem system-ui,sans-serif`;
  btn.innerHTML = `<i class="fa-solid fa-award" style="color:${info.color}"></i> Certificate (coming soon)`;
  btn.disabled = true;
  btn.style.opacity = ".6";
  document.getElementById("count")?.after(btn);

  const draw = () => { btn.hidden = grid.querySelectorAll(".ok").length < info.need; };
  new MutationObserver(draw).observe(grid, { childList: true, subtree: true, attributes: true });
  draw();

  function certImage(name, date, certNo) {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = 1400; c.height = 990;
    const W = c.width, H = c.height, accent = info.color;
    g.fillStyle = "#0b0a16"; g.fillRect(0, 0, W, H);
    g.strokeStyle = accent; g.lineWidth = 5; g.strokeRect(26, 26, W - 52, H - 52);
    g.strokeStyle = "#8b5cf655"; g.lineWidth = 2; g.strokeRect(46, 46, W - 92, H - 92);
    [[46, 46, 1, 1], [W - 46, 46, -1, 1], [46, H - 46, 1, -1], [W - 46, H - 46, -1, -1]].forEach(([cx, cy, sx, sy]) => {
      g.strokeStyle = accent; g.lineWidth = 4; g.beginPath();
      g.moveTo(cx, cy); g.lineTo(cx + 40 * sx, cy); g.moveTo(cx, cy); g.lineTo(cx, cy + 40 * sy); g.stroke();
    });
    // Devora Lab mark
    const mx = 140, my = 110;
    g.strokeStyle = "#8b5cf6"; g.lineWidth = 8;
    g.beginPath(); g.moveTo(mx, my - 55); g.lineTo(mx + 95, my - 55); g.lineTo(mx + 125, my); g.lineTo(mx + 95, my + 55); g.lineTo(mx, my + 55); g.lineTo(mx + 30, my); g.closePath(); g.stroke();
    g.strokeStyle = "#c6f94f"; g.lineWidth = 10;
    g.beginPath(); g.moveTo(mx + 25, my - 30); g.lineTo(mx + 25, my + 30); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.moveTo(mx + 45, my - 28); g.lineTo(mx + 85, my); g.lineTo(mx + 45, my + 28); g.stroke();
    g.textAlign = "left"; g.fillStyle = "#ffffff"; g.font = "800 34px system-ui, sans-serif"; g.fillText("Devora", 300, 102);
    g.fillStyle = "#8b5cf6"; g.fillText("Lab", 300 + g.measureText("Devora ").width, 102);
    g.font = "700 34px system-ui, sans-serif"; g.fillText("Lab", 300 + g.measureText("Devora ").width, 140);

    g.textAlign = "right";
    g.fillStyle = "#a9a9bd"; g.font = "20px system-ui, sans-serif"; g.fillText(`DL-${info.code}-2027-${String(certNo).padStart(4, "0")}`, W - 150, 95);
    g.fillStyle = "#6b6b85"; g.font = "16px system-ui, sans-serif"; g.fillText("Certificate ID", W - 150, 125);

    g.textAlign = "center";
    g.fillStyle = "#a9a9bd"; g.font = "30px system-ui, sans-serif"; g.fillText("CERTIFICATE OF COMPLETION", W / 2, 235);
    g.strokeStyle = accent; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 120, 260); g.lineTo(W / 2 + 120, 260); g.stroke();

    g.fillStyle = "#ffffff"; g.font = "800 72px system-ui, sans-serif"; g.fillText(name, W / 2, 345);
    g.fillStyle = accent; g.font = "30px system-ui, sans-serif"; g.fillText("has successfully completed the", W / 2, 410);

    const bx = W / 2 - 230, by = 485;
    g.strokeStyle = accent; g.lineWidth = 5; g.beginPath(); g.arc(bx, by, 45, 0, 7); g.stroke();
    g.fillStyle = accent; g.font = "800 34px system-ui, sans-serif"; g.fillText(info.icon, bx, by + 12);
    g.textAlign = "left"; g.fillStyle = "#ffffff"; g.font = "800 56px system-ui, sans-serif"; g.fillText(info.name + " Course", W / 2 + 40, 502);

    g.textAlign = "center"; g.fillStyle = "#a9a9bd"; g.font = "26px system-ui, sans-serif"; g.fillText(date, W / 2, 570);

    const sy = H - 150;
    g.strokeStyle = "#f5f5fa"; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 170, sy); g.lineTo(W / 2 + 170, sy); g.stroke();
    g.fillStyle = "#f5f5fa"; g.font = "700 28px system-ui, sans-serif"; g.fillText("Astro Tech & Design", W / 2, sy + 35);
    g.fillStyle = "#a9a9bd"; g.font = "18px system-ui, sans-serif"; g.fillText("Issuing Organisation", W / 2, sy + 65);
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
      const canvas = certImage(data.name, date, data.cert_no);
      const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
      const file = new File([blob], `devora-lab-${page}-certificate.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `I completed the ${info.name} course on Devora Lab!` });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); }
    } catch (e) { alert(e.message); }
    btn.disabled = false;
    btn.innerHTML = was;
  };
})();
