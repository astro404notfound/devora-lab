const $ = id => document.getElementById(id);
const say = t => $("msg").textContent = t;
const next = new URL("dashboard.html", location.href).href;
const here = location.origin + location.pathname;
let mode = location.search.includes("reset") ? "reset" : "login", db = null;

const storage = {
  getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
  setItem: (k, v) => {
    const keep = localStorage.getItem("remember") !== "no";
    (keep ? sessionStorage : localStorage).removeItem(k);
    (keep ? localStorage : sessionStorage).setItem(k, v);
  },
  removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
};
const remember = () => localStorage.setItem("remember", $("remember").checked ? "yes" : "no");

function render() {
  const t = { login: ["Welcome back", "Log in to continue your journey.", "Log in →"],
    signup: ["Create account", "Start learning for free.", "Sign up →"],
    reset: ["New password", "Choose a new password.", "Save password"] }[mode];
  [$("title").textContent, $("sub").textContent, $("go").textContent] = t;
  $("extra").hidden = $("emailBox").hidden = mode === "reset";
  $("swap").hidden = mode === "reset";
  $("swap").textContent = mode === "signup" ? "Have an account? Log in" : "Don’t have an account? Create one";
  $("againBox").hidden = mode !== "signup";
  $("again").required = mode === "signup";
  $("email").required = mode !== "reset";
  $("forgot").hidden = mode !== "login";
  $("pass").autocomplete = mode === "login" ? "current-password" : "new-password";
}
render();

try {
  if (SUPABASE_URL && SUPABASE_KEY) db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } });
} catch (err) { console.error(err); }
if (db) {
  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") { mode = "reset"; render(); }
    else if (session && mode !== "reset") location.replace(next);
  });
} else {
  say("Login isn’t connected yet.");
  document.querySelectorAll("#go, #forgot, .social button").forEach(b => b.disabled = true);
}

$("swap").onclick = () => { mode = mode === "signup" ? "login" : "signup"; say(db ? "" : "Login isn’t connected yet."); render(); };
$("eye").onclick = () => {
  const show = $("pass").type === "password";
  $("pass").type = $("again").type = show ? "text" : "password";
  $("eye").setAttribute("aria-label", show ? "Hide password" : "Show password");
  $("eye").firstElementChild.className = "fa-regular " + (show ? "fa-eye-slash" : "fa-eye");
};
document.querySelectorAll("[data-p]").forEach(b => b.onclick = async () => {
  remember();
  const { error } = await db.auth.signInWithOAuth({ provider: b.dataset.p, options: { redirectTo: next } });
  if (error) say(error.message);
});
$("forgot").onclick = async () => {
  if (!$("email").value || !$("email").checkValidity()) return say("Enter your email first.");
  const { error } = await db.auth.resetPasswordForEmail($("email").value, { redirectTo: here + "?reset=1" });
  say(error ? error.message : "If that account exists, a reset link is on its way.");
};
$("form").onsubmit = async e => {
  e.preventDefault();
  if (!db) return;
  if (mode === "signup" && $("pass").value !== $("again").value) return say("Passwords don’t match.");
  remember();
  $("go").disabled = true;
  say("Please wait…");
  const email = $("email").value.trim(), password = $("pass").value;
  const { data, error } = mode === "reset" ? await db.auth.updateUser({ password })
    : mode === "signup" ? await db.auth.signUp({ email, password, options: { emailRedirectTo: next } })
    : await db.auth.signInWithPassword({ email, password });
  $("go").disabled = false;
  if (error) say(error.message);
  else if (mode === "signup" && !data.session) say("Check your email to confirm your account.");
  else if (mode === "reset") location.replace(next);
};

// Google coming soon
window.addEventListener("click", e => {
  if (!e.target.closest('[data-p="google"]')) return;
  e.preventDefault();
  e.stopPropagation();
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:24px;background:#000c";
  box.innerHTML = '<div style="width:100%;max-width:340px;padding:28px 22px;border-radius:22px;text-align:center;background:#15132a;border:1px solid #8b5cf6"><i class="fa-brands fa-google" style="font-size:2.6rem;color:#c6f94f"></i><h2>Coming soon</h2><p style="color:#a9a9bd">Google sign-in isn’t ready yet. Please use email or GitHub.</p><button type="button" style="width:100%;background:#c6f94f;color:#08080f;border:0">Got it</button></div>';
  box.querySelector("button").onclick = () => box.remove();
  document.body.append(box);
}, true);
