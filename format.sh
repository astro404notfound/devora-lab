for f in public/html/*.html; do
  grep -q 'format.css' "$f" || sed -i 's|</head>|<link rel="stylesheet" href="/css/format.css">\n</head>|' "$f"
  grep -q 'format.js' "$f" || sed -i 's|</body>|<script src="/js/format.js"></script>\n</body>|' "$f"
done
# Let AI help keep its code blocks
sed -i 's|(await res.json()).reply.replace(/```\\w\*\\n?/g, "")|(await res.json()).reply|; s|btn.type = "button";|btn.type = "button"; box.id = "ai-help";|' public/js/app.js
grep -c 'ai-help' public/js/app.js
echo "Done"
