grep -q 'settings.html' public/html/dashboard.html || sed -i 's|<div id="menu" hidden>|<div id="menu" hidden><a href="settings.html"><i class="fa-solid fa-gear"></i>Settings</a>|' public/html/dashboard.html
# Vibration now lives in Settings
sed -i '/menu.append(a);/d' public/js/haptics.js
grep -c 'settings.html' public/html/dashboard.html
