grep -q 'js/reports.js' public/html/dashboard.html || sed -i 's|</body>|<script src="/js/reports.js"></script>\n</body>|' public/html/dashboard.html
grep -q 'admin-reports.js' public/html/admin.html || sed -i 's|</body>|<script src="/js/admin-reports.js"></script>\n</body>|' public/html/admin.html
grep -q 'Problem reports' public/html/privacy.html || sed -i 's|<h2>Your rights</h2>|<h2>Problem reports</h2><p>If you send a report, we store your message, account, page and phone or browser type so we can fix it.</p>\n&|' public/html/privacy.html
echo "Done"
