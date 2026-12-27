for f in public/html/*.html; do
  grep -q 'css/app.css' "$f" || sed -i 's|</head>|<link rel="stylesheet" href="/css/app.css">\n</head>|' "$f"
  grep -q 'js/app.js' "$f" || sed -i 's|</body>|<script src="/js/app.js"></script>\n</body>|' "$f"
done
echo "Done"
