const $ = id => document.getElementById(id);
const storage = {
  getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
  setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
  removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
};
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage: sessionStorage, storageKey: "devora-admin", detectSessionInUrl: false } });
const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const when = t => t ? new Date(t).toLocaleString() : "never";
async function load() {
  if (!(await db.auth.getSession()).data.session) return location.replace("login.html");
  $("msg").textContent = "Loading…";
  const { data, error } = await db.rpc("admin_stats");
  if (error) return $("msg").textContent = "Not available: " + error.message;
  $("msg").textContent = "Updated " + new Date().toLocaleTimeString();
  $("stats").textContent = "";
  Object.entries(data.stats).forEach(([name, value]) => {
    const box = el("div", "box", name);
    box.append(el("b", "", value));
    $("stats").append(box);
  });
  $("users").textContent = "";
  data.users.forEach(u => {
    const row = el("div", "user", u.email || "(no email)");
    row.append(el("small", "", `${u.provider} · ${u.confirmed ? "confirmed" : "NOT confirmed"}`), el("small", "", `Joined ${when(u.created_at)}`), el("small", "", `Last login ${when(u.last_sign_in_at)}`));
    $("users").append(row);
  });
  $("find").oninput();
}
$("find").oninput = () => [...$("users").children].forEach(r => r.hidden = !r.textContent.toLowerCase().includes($("find").value.toLowerCase()));
$("reload").onclick = load;
load();

// Sign out
const out = el("button", "", "Sign out");
out.onclick = async () => { await db.auth.signOut(); location.replace("login.html"); };
$("reload").after(out);
