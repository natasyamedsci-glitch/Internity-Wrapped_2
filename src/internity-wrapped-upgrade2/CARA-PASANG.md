# Upgrade Internity 2

Dari folder proyek (yang berisi package.json), salin folder src hasil extract (merge, timpa yang sama):

    Copy-Item -Path "C:\LOKASI\EXTRACT\src\*" -Destination src -Recurse -Force

Tidak ada dependency baru. Data lama aman (semua field baru opsional).
vite.config.ts dan .github/workflows TIDAK diubah, jadi deploy-mu tetap.
Lalu: npm run build  (cek), git add . ; git commit ; git push

## Cloud: "mime type audio/mpeg is not supported"
Penyebabnya setting bucket Supabase, bukan kode. Perbaiki sekali:
Supabase -> Storage -> pilih bucket (wrapped-assets) -> Edit bucket ->
 "Allowed MIME types": kosongkan, atau isi  image/*, audio/*
 "File size limit": naikkan (mis. 50 MB; batas Free plan 50 MB per file).
Atau SQL Editor:
    update storage.buckets set allowed_mime_types = null, file_size_limit = 52428800 where id = 'wrapped-assets';
(ganti 'wrapped-assets' dengan nama bucket-mu). Lalu klik "Simpan ke cloud" lagi.
