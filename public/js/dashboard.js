const $ = id => document.getElementById(id);

// Lesson pages will save: {done:{html:[1,2]}, days:["Thu Dec 24 2026"]}
let data = {};
try { data = JSON.parse(localStorage.getItem("devora_progress")) || {}; } catch (e) {}
const done = data.done || {}, days = new Set(data.days || []);

// file, icon, color, title, description
const list = [
  ["html", "fa-brands fa-html5", "#f97316", "HTML: HyperText Markup Language", "Build the structure of web pages."],
  ["css", "fa-brands fa-css3-alt", "#3b82f6", "CSS: Cascading Style Sheets", "Style pages and fit them to any screen."],
  ["js", "fa-brands fa-js", "#facc15", "JavaScript", "Make pages interactive."],
  ["py", "fa-brands fa-python", "#8b5cf6", "Python", "Solve problems with readable code."],
  ["bash", "fa-solid fa-terminal", "#c6f94f", "Bash: Bourne Again Shell", "Control your computer with commands."],
  ["git", "fa-brands fa-git-alt", "#f05032", "Git", "Save and track versions of your code."],
  ["deploy", "fa-solid fa-rocket", "#22d3ee", "Deployment", "Put your project online."]
];
const count = id => (done[id] || []).length;
const nextUp = list.find(([id]) => count(id) < (["html", "css", "js", "py"].includes(id) ? 20 : 10)) || list[0];
$("resume").href = nextUp[0] + ".html";
$("current").textContent = nextUp[3].split(":")[0];
const tips = ["Type the code yourself. Don’t just read it.", "Read the error message first.", "Practise a little every day.", "Break big problems into small steps.", "Save your work with Git."];
$("tip").textContent = tips[new Date().getDate() % tips.length];
$("courses").innerHTML = list.map(([id, icon, color, title, text]) =>
  `<a class="course" href="${id}.html"><i class="${icon}" style="color:${color}" aria-hidden="true"></i><span><b>${title}</b><small>${text}</small></span></a>`).join("");

// Help chat: title, keywords, answer
const faq = [
  ["Reset my password", "reset forgot password change lost", "1. Sign out.\n2. On the login screen, enter your email.\n3. Tap “Forgot password?”.\n4. Open the email link and choose a new password."],
  ["Create an account", "create account sign up register new join", "On the login screen tap “Create one”, enter your email and a password of 8 or more characters, then confirm from your email."],
  ["I didn’t get the email", "email link confirm verify verification received spam code", "Check spam and wait a few minutes. We send a link, not a code. If you already have an account, try logging in."],
  ["I can’t log in", "login log signin cannot wrong error", "Check your email and password, and confirm your email first. You can also reset your password."],
  ["Sign out", "sign out logout leave exit", "Tap the arrow icon at the top right."],
  ["Where are the lessons?", "lesson course learn html css javascript python bash git deploy", "Tap “Lessons” in the bottom bar and pick a topic."],
  ["My progress is missing", "progress missing lost phone saved", "Progress is saved to your account. Log in and open the app while online to sync it."],
  ["Is it free?", "free price pay cost money", "Yes, Devora Lab is free."],
  ["Quiz and Tutor", "quiz tutor ai test question chat", "Use the Quiz and Tutor buttons in the bottom bar. You get 10 tutor messages a day and 5 quizzes per topic."],
  ["Delete my account", "delete remove account data privacy", "Email devora.lab.support@gmail.com from the address on your account."]
];
function bubble(text, mine) {
  const d = document.createElement("div");
  d.className = "msg" + (mine ? " mine" : "");
  d.textContent = text;
  $("chat").append(d);
  return d;
}
function chips(items) {
  const d = document.createElement("div");
  d.className = "chips";
  items.forEach(f => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = f[0];
    b.onclick = () => { bubble(f[0], true); bubble(f[2]).scrollIntoView(); };
    d.append(b);
  });
  $("chat").append(d);
  d.scrollIntoView({ block: "nearest" });
}
$("ask").onsubmit = e => {
  e.preventDefault();
  const text = $("q").value.trim();
  if (!text) return;
  $("q").value = "";
  bubble(text, true);
  const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  const found = faq.map(f => [words.filter(w => f[1].split(" ").some(k => k === w || (k.length > 3 && w.startsWith(k)))).length, f])
    .filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
  bubble(found.length ? found[0][2] : "I don’t have that answer yet. Try one of these, or email devora.lab.support@gmail.com.");
  chips(found.length ? found.slice(1, 4) : faq.slice(0, 4));
};
bubble("Hi! How can I help you?");
chips(faq.slice(0, 5));
$("me").onclick = () => $("card").hidden = !$("card").hidden;

const views = ["home", "lessons", "terms", "contact", "support"];
function setMenu(open) {
  $("menu").hidden = !open;
  $("burger").setAttribute("aria-expanded", open);
}
function show() {
  const view = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  views.forEach(v => $(v).hidden = v !== view);
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + view));
  document.body.classList.toggle("overlay", ["terms", "contact", "support"].includes(view));
  $("home").hidden = view !== "home";
  setMenu(false);
  scrollTo(0, 0);
}
$("burger").onclick = () => setMenu($("menu").hidden);
addEventListener("click", e => { if (!e.target.closest("#menu, #burger")) setMenu(false); });
addEventListener("hashchange", show);
show();

// Send logged-out visitors to the login page
const storage = {
  getItem: k => sessionStorage.getItem(k) || localStorage.getItem(k),
  setItem: (k, v) => (localStorage.getItem("remember") === "no" ? sessionStorage : localStorage).setItem(k, v),
  removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }
};
let db = null;
try { db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage } }); } catch (e) { console.error(e); }
const toLogin = () => location.replace("login.html");
if (!db) toLogin();
else db.auth.getSession().then(({ data: { session } }) => {
  if (!session) return toLogin();
  const u = session.user;
  $("name").textContent = $("pname").textContent = u.user_metadata.full_name || u.email.split("@")[0];
  $("pmail").textContent = u.email;
});
$("out").onclick = async () => { if (db) await db.auth.signOut(); toLogin(); };

// XP in the profile popup
(() => {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("devora_progress")) || {}; } catch (e) {}
  const lessons = Object.values(p.done || {}).reduce((n, a) => n + a.length, 0);
  const line = document.createElement("small");
  line.textContent = "" + (lessons * 20 + (p.xp || 0)) + " XP · " + lessons + " lessons done";
  document.getElementById("card")?.append(line);
})();

// Stats on Home
(() => {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("devora_progress")) || {}; } catch (e) {}
  const lessons = Object.values(p.done || {}).reduce((n, a) => n + a.length, 0);
  const days = new Set(p.days || []);
  const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toDateString(); };
  let streak = 0, i = days.has(ago(0)) ? 0 : 1;
  while (days.has(ago(i++))) streak++;
  const row = document.createElement("div");
  row.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0";
  row.innerHTML = [[`<i class="fa-solid fa-bolt" style="color:#c6f94f"></i> XP`, lessons * 20 + (p.xp || 0)], [`<i class="fa-solid fa-fire" style="color:#f97316"></i> Streak`, streak], [`<i class="fa-solid fa-circle-check" style="color:#8b5cf6"></i> Done`, lessons]]
    .map(([name, value]) => `<div style="background:#12121d;border:1px solid #27273a;border-radius:16px;padding:12px;text-align:center">${name}<strong style="display:block;font-size:1.6rem">${value}</strong></div>`).join("");
  const home = document.getElementById("home");
  home?.insertBefore(row, home.querySelector("#resume"));
})();

// Levels and badges
(() => {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("devora_progress")) || {}; } catch (e) {}
  const done = p.done || {}, count = k => (done[k] || []).length;
  const xp = Object.values(done).reduce((n, a) => n + a.length, 0) * 20 + (p.xp || 0);
  const level = Math.floor(xp / 100) + 1;
  const badges = [
    ["HTML Builder", "fa-brands fa-html5", "#f97316", count("html") >= 20, "Finish 20 HTML topics"],
    ["CSS Stylist", "fa-brands fa-css3-alt", "#3b82f6", count("css") >= 20, "Finish 20 CSS topics"],
    ["JS Wizard", "fa-brands fa-js", "#facc15", count("js") >= 20, "Finish 20 JavaScript topics"],
    ["Pythonista", "fa-brands fa-python", "#8b5cf6", count("py") >= 20, "Finish 20 Python topics"],
    ["Shell Pro", "fa-solid fa-terminal", "#c6f94f", count("bash") >= 10, "Finish 10 Bash sets"],
    ["Git Hero", "fa-brands fa-git-alt", "#f05032", count("git") >= 10, "Finish 10 Git steps"],
    ["Shipper", "fa-solid fa-rocket", "#22d3ee", count("deploy") >= 10, "Finish 10 Deployment steps"],
    ["Quiz Starter", "fa-solid fa-brain", "#f472b6", (p.xp || 0) >= 50, "Earn 50 quiz XP"]
  ];
  const box = document.createElement("div");
  box.style.cssText = "background:#12121d;border:1px solid #8b5cf6;border-radius:18px;padding:16px;margin:14px 0";
  box.innerHTML = `<b>Level ${level}</b> <span style="float:right;color:#a9a9bd">${xp % 100}/100 XP</span>
    <progress max="100" value="${xp % 100}" style="width:100%;height:8px;accent-color:#c6f94f"></progress>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px">${badges.map(([name, icon, color, got, need]) =>
      `<button type="button" data-tip="${got ? "Earned: " + name : need}" style="padding:10px 2px;font-size:.68rem;border-radius:14px;opacity:${got ? 1 : .35}"><i class="${icon}" style="display:block;font-size:1.5rem;color:${color};margin-bottom:6px"></i>${name}</button>`).join("")}</div>
    <small style="display:block;margin-top:10px;color:#a9a9bd">Tap a badge to see how to earn it.</small>`;
  box.onclick = e => { const b = e.target.closest("button"); if (b) box.querySelector("small").textContent = b.dataset.tip; };
  const home = document.getElementById("home");
  home?.insertBefore(box, home.querySelector("#resume"));
})();

// Daily challenges card
(() => {
  const a = document.createElement("a");
  a.href = "challenges.html";
  a.className = "next";
  a.innerHTML = '<i class="fa-solid fa-trophy"></i><span><small>DAILY CHALLENGES</small><b>5 new ones every day</b></span>';
  const home = document.getElementById("home");
  home?.insertBefore(a, home.querySelector("#resume"));
})();

// Today's challenges on Home
(async () => {
  const home = document.getElementById("home");
  if (!home || !db) return;
  const box = document.createElement("div");
  box.style.cssText = "background:linear-gradient(150deg,#26330d,#12121d 70%);border:1px solid #c6f94f;border-radius:18px;padding:16px;margin:14px 0";
  box.innerHTML = '<a href="challenges.html" style="display:flex;justify-content:space-between;font-weight:800"><span><i class="fa-solid fa-trophy" style="color:#c6f94f"></i> Daily Challenges</span><span>See all <i class="fa-solid fa-arrow-right"></i></span></a><div>Loading…</div>';
  document.getElementById("challenge-box")?.remove(); box.id = "challenge-box"; home.append(box);
  home.querySelector('a.next[href="challenges.html"]')?.remove();
  const list = box.lastElementChild;
  try {
    const session = (await db.auth.getSession()).data.session;
    if (!session) return;
    const res = await fetch("/api/challenges", { method: "POST", headers: { Authorization: "Bearer " + session.access_token } });
    if (!res.ok) throw new Error();
    const { day, items } = await res.json();
    let done = [];
    try { done = JSON.parse(localStorage.getItem("devora_progress")).done.challenge || []; } catch (e) {}
    list.textContent = "";
    items.forEach((c, i) => {
      const a = document.createElement("a"), tick = document.createElement("i");
      a.href = "challenges.html#" + i;
      a.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #ffffff1f;margin-top:6px";
      tick.className = done.includes(Date.parse(day) / 864e5 * 10 + i) ? "fa-solid fa-circle-check" : "fa-regular fa-circle";
      tick.style.color = "#c6f94f";
      a.append(tick, c.title);
      list.append(a);
    });
  } catch (e) { list.textContent = "Couldn’t load today’s challenges. Tap See all to retry."; }
})();


// My Projects card
(() => {
  const a = document.createElement("a");
  a.href = "projects.html";
  a.className = "next";
  a.innerHTML = '<i class="fa-solid fa-folder-open"></i><span><small>MY PROJECTS</small><b>Build, save and show it</b></span>';
  const home = document.getElementById("home");
  home?.insertBefore(a, home.querySelector("#resume"));
})();

// Newer help answers
faq.push(
  ["Daily challenges", "challenge challenges daily trophy hint", "You get 5 new challenges daily at 6am. Each one you pass earns 20 XP."],
  ["My Projects", "project projects save build", "Tap My Projects on Home to create, save and reopen your work."],
  ["Settings", "settings name password vibration reset", "Open the middle menu and tap Settings."],
  ["AI request limits", "limit limits credit credits requests tutor", "Greetings are free. Questions use 1 request, detailed ones 2 and big builds 3. You get 10 a day."]
);

// Coming soon lessons
(() => {
  const list = document.getElementById("courses");
  if (!list) return;
  const head = document.createElement("h2");
  head.textContent = "Next version";
  head.style.cssText = "color:#a9a9bd;font-size:1rem;margin-top:26px";
  list.append(head);
  [["fa-brands fa-react", "React", "Build interactive interfaces."],
   ["fa-brands fa-node-js", "Node.js", "Run JavaScript on a server."],
   ["fa-solid fa-database", "SQL & Databases", "Store and query data."],
   ["fa-brands fa-docker", "Docker", "Package apps in containers."],
   ["fa-brands fa-linux", "Linux", "Go further than the terminal."],
   ["fa-solid fa-shield-halved", "Cybersecurity", "Keep your apps safe."]
  ].forEach(([icon, name, about]) => {
    const card = document.createElement("div");
    card.className = "course";
    card.setAttribute("aria-disabled", "true");
    card.style.cssText = "opacity:.35;filter:grayscale(1);border-style:dashed;pointer-events:none";
    card.innerHTML = `<i class="${icon}" aria-hidden="true"></i><span style="flex:1"><b>${name}</b><small>${about} Coming soon.</small></span><i class="fa-solid fa-lock" style="font-size:1rem;width:auto"></i>`;
    list.append(card);
  });
})();

// Leaderboard card
(() => {
  const a = document.createElement("a");
  a.href = "leaderboard.html";
  a.className = "next";
  a.innerHTML = '<i class="fa-solid fa-ranking-star"></i><span><small>LEADERBOARD</small><b>See the top learners</b></span>';
  const home = document.getElementById("home");
  home?.insertBefore(a, home.querySelector("#resume"));
})();

// Admin account goes to the admin page
db?.auth.getSession().then(({ data }) => {
  if (data.session?.user.email !== "admin@devora.lab") return;
  const key = "sb-" + new URL(SUPABASE_URL).hostname.split(".")[0] + "-auth-token";
  sessionStorage.setItem("devora-admin", sessionStorage.getItem(key) || localStorage.getItem(key));
  sessionStorage.removeItem(key);
  localStorage.removeItem(key);
  location.replace("admin.html");
});
