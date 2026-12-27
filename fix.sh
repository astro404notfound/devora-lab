sed -i 's|"/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"|"/icons/icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"|' public/manifest.json
grep -n maskable public/manifest.json
