// "Report a problem" opens an in-app form
window.addEventListener("click", e => {
  const link = e.target.closest('#menu a[href*="subject=Problem"]');
  if (!link) return;
  e.preventDefault();
  document.getElementById("menu").hidden = true;
  const field = "width:100%;box-sizing:border-box;margin:6px 0;padding:13px;border-radius:12px;border:1px solid #38325c;background:#0d0b1d;color:#f5f5fa;font:inherit";
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#000c";
  box.innerHTML = `<form style="width:100%;max-width:380px;padding:20px;border-radius:22px;background:#15132a;border:1px solid #8b5cf6">
    <h2 style="margin-top:0"><i class="fa-solid fa-bug" style="color:#c6f94f"></i> Report</h2>
    <select aria-label="Type" style="${field}"><option>Bug</option><option>Idea</option><option>Other</option></select>
    <textarea aria-label="Message" minlength="5" maxlength="1000" required placeholder="What happened? Don’t include passwords." style="${field};height:130px"></textarea>
    <p role="status" style="color:#c4a5ff;margin:4px 0"></p>
    <button style="${field};background:#c6f94f;color:#08080f;font-weight:700;border:0">Send</button>
    <button type="button" style="${field};background:none">Close</button></form>`;
  const form = box.firstElementChild, [send, close] = form.querySelectorAll("button"), status = form.querySelector("p");
  close.onclick = () => box.remove();
  form.onsubmit = async ev => {
    ev.preventDefault();
    send.disabled = true;
    status.textContent = "Sending…";
    const { error } = await db.from("reports").insert({
      kind: form.querySelector("select").value,
      message: form.querySelector("textarea").value.trim(),
      page: (document.referrer || location.href).split("?")[0].split("#")[0].slice(0, 200),
      device: navigator.userAgent.slice(0, 300)
    });
    status.textContent = !error ? "Thank you! Your report was sent." : error.message.includes("daily limit") ? "You’ve sent 5 reports today. Try tomorrow." : "Couldn’t send. Check your connection.";
    send.disabled = !error;
  };
  document.body.append(box);
}, true);

// Fixed report notice
(async () => {
  const user = (await db.auth.getSession()).data.session?.user;
  if (!user) return;
  const { data } = await db.from("reports").select("id,message").eq("user_id", user.id).eq("fixed", true);
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem("devora_seen_reports")) || []; } catch (e) {}
  const fresh = (data || []).filter(r => !seen.includes(r.id));
  if (!fresh.length) return;
  const box = document.createElement("div"), title = document.createElement("b"), text = document.createElement("p"), ok = document.createElement("button");
  box.style.cssText = "position:fixed;top:14px;left:14px;right:14px;z-index:45;max-width:460px;margin:auto;padding:16px;border-radius:18px;background:#15132a;border:1px solid #c6f94f;box-shadow:0 10px 30px #000a";
  title.innerHTML = '<i class="fa-solid fa-bell" style="color:#c6f94f"></i> Your report was marked as fixed';
  text.textContent = fresh.map(r => "• " + r.message.slice(0, 80)).join("\n");
  text.style.whiteSpace = "pre-wrap";
  ok.textContent = "Got it";
  ok.style.cssText = "width:100%;padding:11px;border:0;border-radius:12px;background:#c6f94f;color:#08080f;font-weight:700";
  ok.onclick = () => { localStorage.setItem("devora_seen_reports", JSON.stringify([...seen, ...fresh.map(r => r.id)])); box.remove(); };
  box.append(title, text, ok);
  document.body.append(box);
})();

// Shake to report
(() => {
  if (!window.DeviceMotionEvent) return;
  let last = 0, times = [];
  const open = () => document.querySelector('#menu a[href*="subject=Problem"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  function onMotion(e) {
    const a = e.accelerationIncludingGravity;
    if (!a) return;
    const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0), now = Date.now();
    if (g < 28 || now - last < 400) return;
    last = now;
    times = [...times.filter(t => now - t < 1200), now];
    if (times.length >= 3) { times = []; open(); }
  }
  if (typeof DeviceMotionEvent.requestPermission === "function") {
    const ask = () => DeviceMotionEvent.requestPermission().then(r => { if (r === "granted") addEventListener("devicemotion", onMotion); });
    addEventListener("click", ask, { once: true });
  } else addEventListener("devicemotion", onMotion);
})();
