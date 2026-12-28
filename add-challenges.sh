# Adds a Challenges card to the dashboard Home (runs once)
grep -q 'Daily challenges card' public/js/dashboard.js || cat >> public/js/dashboard.js <<'JS'

// Daily challenges card
(() => {
  const a = document.createElement("a");
  a.href = "challenges.html";
  a.className = "next";
  a.innerHTML = '<i class="fa-solid fa-trophy"></i><span><small>DAILY CHALLENGES</small><b>5 new ones every day</b></span>';
  const home = document.getElementById("home");
  home?.insertBefore(a, home.querySelector("#resume"));
})();
JS
echo "Done"
