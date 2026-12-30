grep -q 'account owner' public/html/privacy.html || sed -i 's|<h2>Your rights</h2>|<h2>Administration</h2><p>The account owner of Devora Lab can see your email, sign-in times and method, and usage totals to run and support the app.</p>\n&|' public/html/privacy.html
echo "Done"
