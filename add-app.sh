# Adds the app tags to every page. Safe to run more than once.
for f in public/html/*.html; do
  grep -q 'rel="manifest"' "$f" || sed -i 's|</head>|<link rel="manifest" href="/manifest.json">\n<meta name="theme-color" content="#08080f">\n<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js")</script>\n</head>|' "$f"
done
echo "Done"
