grep -q 'My Projects card' public/js/dashboard.js || cat >> public/js/dashboard.js <<'JS'

// My Projects card
(() => {
  const a = document.createElement("a");
  a.href = "projects.html";
  a.className = "next";
  a.innerHTML = '<i class="fa-solid fa-folder-open"></i><span><small>MY PROJECTS</small><b>Build, save and show it</b></span>';
  const home = document.getElementById("home");
  home?.insertBefore(a, home.querySelector("#resume"));
})();
JS
sed -i 's|Your lesson progress, XP and active days are also saved to your account.|Your lesson progress, XP, active days and saved projects are also stored in your account.|' public/html/privacy.html
echo "Done"
