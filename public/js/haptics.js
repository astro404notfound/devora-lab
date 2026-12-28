(() => {
  if (!navigator.vibrate) return;
  const on = () => localStorage.getItem("devora_vibrate") !== "off";
  const PATTERN = { tap: 10, done: 40, win: [40, 60, 40, 60, 120], miss: [90, 60, 90] };
  const buzz = type => on() && navigator.vibrate(PATTERN[type]);

  // Taps
  document.addEventListener("click", e => {
    if (e.target.closest("#done")) buzz("done");
    else if (e.target.closest("nav a, #burger, #run, #tweak, #send")) buzz("tap");
  });

  // Challenge results and quiz answers
  new MutationObserver(changes => {
    for (const c of changes) {
      if (c.type === "attributes") {
        if (c.target.matches("#opts button.bad")) return buzz("miss");
      } else for (const n of c.addedNodes) {
        if (n.classList?.contains("res")) return buzz(n.classList.contains("win") ? "win" : "miss");
      }
    }
    const right = changes.find(c => c.type === "attributes" && c.target.matches("#opts button.good"));
    if (right) buzz("win");
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });

  // Switch in the middle menu
  const menu = document.getElementById("menu");
  if (menu) {
    const a = document.createElement("a");
    a.style.cursor = "pointer";
    const draw = () => a.innerHTML = `<i class="fa-solid fa-mobile-screen-button"></i>Vibration: ${on() ? "On" : "Off"}`;
    a.onclick = e => { e.stopPropagation(); localStorage.setItem("devora_vibrate", on() ? "off" : "on"); draw(); buzz("done"); };
    draw();
    menu.append(a);
  }
})();
