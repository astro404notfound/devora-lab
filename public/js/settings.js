const $ = id => document.getElementById(id);
const storage = {
  getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
  setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
  removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
};
let db = null, user = null, timer, armed = null, editing = null;
try { db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } }); } catch (e) {}
const say = text => { $("msg").textContent = text; $("msg").hidden = false; clearTimeout(timer); timer = setTimeout(() => $("msg").hidden = true, 3500); };
const showName = name => { $("nm").textContent = name; $("av").textContent = name.charAt(0).toUpperCase(); };
const vib = () => $("vib").textContent = localStorage.getItem("devora_vibrate") === "off" ? "Off" : "On";
vib();

if (!db) location.replace("login.html");
else db.auth.getSession().then(({ data }) => {
  user = data.session?.user;
  if (!user) return location.replace("login.html");
  showName(user.user_metadata.full_name || user.email.split("@")[0]);
  $("mail").textContent = user.email;
});

function edit(kind) {
  editing = kind;
  const input = $("val");
  input.type = kind === "pass" ? "password" : "text";
  input.minLength = kind === "pass" ? 8 : 2;
  input.maxLength = kind === "pass" ? 72 : 30;
  input.placeholder = kind === "pass" ? "New password (8+ characters)" : "Display name";
  input.value = "";
  $("edit").hidden = false;
  input.focus();
}
$("no").onclick = () => $("edit").hidden = true;
$("edit").onsubmit = async e => {
  e.preventDefault();
  const value = $("val").value.trim();
  if (value.length < $("val").minLength) return say("That’s too short.");
  const { error } = await db.auth.updateUser(editing === "pass" ? { password: value } : { data: { full_name: value } });
  if (error) return say(error.message);
  if (editing === "name") showName(value);
  $("edit").hidden = true;
  say("Saved.");
};

document.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => {
  const a = b.dataset.a;
  if (!user) return;
  if (a === "vib") {
    localStorage.setItem("devora_vibrate", localStorage.getItem("devora_vibrate") === "off" ? "on" : "off");
    navigator.vibrate?.(40);
    return vib();
  }
  if (a === "name" || a === "pass") return edit(a);
  if ((a === "reset" || a === "chats") && armed !== a) { armed = a; return say("Tap again to confirm. This can’t be undone."); }
  armed = null;
  if (a === "chats") { localStorage.removeItem("devora_chats"); return say("Tutor chats cleared."); }
  if (a === "reset") {
    const { error } = await db.from("progress").delete().eq("user_id", user.id);
    if (error) return say("Couldn’t reset. Check your connection.");
    localStorage.removeItem("devora_progress");
    return say("Progress reset.");
  }
  await db.auth.signOut();
  ["devora_progress", "devora_owner", "devora_chats", "devora_credits", "devora_projects"].forEach(k => localStorage.removeItem(k));
  location.replace("login.html");
});
