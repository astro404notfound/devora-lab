(async () => {
  const ICONS = ["user-astronaut", "robot", "user-ninja", "cat", "dragon", "rocket", "ghost", "code", "crown", "bolt", "gamepad", "dog"];
  const COLORS = [["#8b5cf6", "#c6f94f"], ["#f97316", "#facc15"], ["#3b82f6", "#22d3ee"], ["#ec4899", "#8b5cf6"], ["#10b981", "#c6f94f"]];
  const storage = {
    getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
    setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
    removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
  };
  let db, user;
  try {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } });
    user = (await db.auth.getSession()).data.session?.user;
  } catch (e) {}
  if (!user) return;
  let [icon, color] = String(user.user_metadata.avatar || "").split(",");
  color = COLORS[+color] ? +color : 0;
  const paint = el => {
    if (!el || !ICONS.includes(icon)) return;
    el.style.background = `linear-gradient(135deg,${COLORS[color].join(",")})`;
    el.style.color = "#08080f";
    el.innerHTML = `<i class="fa-solid fa-${icon}"></i>`;
  };
  const me = document.getElementById("me"), big = document.getElementById("av");
  paint(me);
  setTimeout(() => paint(big), 600);
  if (!big) return;

  const box = document.createElement("div");
  box.style.cssText = "background:#12121d;border:1px solid #27273a;border-radius:18px;padding:14px;margin:12px 0";
  box.innerHTML = `<b>Choose your avatar</b><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:12px 0">${ICONS.map(i => `<button type="button" data-i="${i}" aria-label="${i}" style="aspect-ratio:1;border-radius:50%;border:1px solid #38325c;background:#0d0b1d;color:#f5f5fa;font-size:1.1rem"><i class="fa-solid fa-${i}"></i></button>`).join("")}</div><div style="display:flex;gap:12px;justify-content:center">${COLORS.map((c, n) => `<button type="button" data-c="${n}" aria-label="colour ${n + 1}" style="width:32px;height:32px;border-radius:50%;border:2px solid #fff3;background:linear-gradient(135deg,${c.join(",")})"></button>`).join("")}</div>`;
  big.parentElement.after(box);
  box.onclick = async e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.i) icon = b.dataset.i;
    else { color = +b.dataset.c; if (!ICONS.includes(icon)) icon = ICONS[0]; }
    paint(big);
    const { error } = await db.auth.updateUser({ data: { avatar: icon + "," + color } });
    if (error) alert("Couldn’t save your avatar. Check your connection.");
  };
})();
