for f in public/html/{html,css,js,py}.html; do
  grep -q 'certificate.js' "$f" || sed -i 's|</body>|<script src="/js/certificate.js"></script>\n</body>|' "$f"
done
grep -q 'Certificates' public/html/privacy.html || sed -i 's|<h2>Administration</h2>|<h2>Certificates</h2><p>We check your saved progress to confirm a course is complete before issuing a certificate, which includes a certificate number.</p>\n&|' public/html/privacy.html
echo "Done"
