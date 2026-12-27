grep -q 'consent.js' public/html/login.html || sed -i 's|</body>|<script src="/js/consent.js"></script>\n</body>|' public/html/login.html
echo "Done"
