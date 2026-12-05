# Internity Wrapped

Rekap internship interaktif bergaya kamar mainan untuk BPM FF UI (BPMates).
React + Vite + TypeScript + Tailwind v4 + framer-motion (stack & dependency sama dengan `package.json` asli, tidak ada yang ditambah).

## Menjalankan

```bash
npm install
npm run dev      # buka http://localhost:5173/internity-wrapped/
npm run build    # tsc -b && vite build
```

Di halaman pertama klik **Coba proyek contoh** untuk langsung melihat semua template & reveal.
Saat presentasi: `←/→/Space` pindah slide, `P` jeda/lanjut, `F` layar penuh, `Esc` keluar.

## Struktur

```
src/
  lib/        db (IndexedDB), assets, supabase, cloud, exporter, defaults, theme
  store.tsx   state proyek + undo + autosave + backup otomatis
  present/    ToyRoomEnvironment (SVG berlapis), Reveal, slides (6 template + cover/outro),
              kit (ToyFrame, Nameplate, Sticker, ToyScreenFrame, AnimatedNumber), PresentationMode
  editor/     Editor + panel Overview / Kategori / Profil / Tema / Preview & Ekspor, Cropper
  Library.tsx daftar Wrapped lokal + cloud + akun
docs/         brief desain + moodboard (hanya referensi, tidak dipakai di app)
```

Panggung presentasi memakai kanvas desain tetap 1600×900 (laptop) atau 900×1600 (tablet/mobile portrait) yang diskalakan,
jadi komposisi portrait benar-benar disusun ulang, bukan sekadar diperkecil.

## Catatan penting (baca ini)

Folder `src/` versi lama **tidak ikut terupload**, jadi seluruh `src/` di sini ditulis ulang mengikuti checklist brief.
Artinya lapisan data adalah implementasi baru:

- **IndexedDB** memakai database `internity-wrapped` (store `projects`, `assets`, `backups`). Data dari versi lama
  yang memakai nama/struktur lain tidak otomatis terbaca.
- **Supabase** memakai tabel `wrapped_projects` dan bucket `wrapped-assets` (ubah dua konstanta di `src/lib/cloud.ts`
  bila tabel/bucket aslimu berbeda). Env tetap `VITE_SUPABASE_URL` & `VITE_SUPABASE_PUBLISHABLE_KEY` (`.env.local` sudah disertakan).
- Foto/aset disimpan sebagai file terpisah (Blob WebP), bukan Base64 di JSON proyek.

Skema SQL yang dibutuhkan (jalankan di Supabase SQL editor bila belum ada):

```sql
create table if not exists wrapped_projects (
  id text primary key,
  owner_id uuid not null default auth.uid(),
  title text,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table wrapped_projects enable row level security;
create policy "own rows" on wrapped_projects for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

insert into storage.buckets (id, name, public) values ('wrapped-assets', 'wrapped-assets', false)
  on conflict do nothing;
create policy "own assets" on storage.objects for all
  using (bucket_id = 'wrapped-assets' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'wrapped-assets' and (storage.foldername(name))[1] = auth.uid()::text);
```
Guest mode memakai anonymous sign-in, aktifkan di Supabase → Authentication → Providers.

## Fitur (checklist brief)

Buat/edit Wrapped · 7 jenis kategori · ranking sesuai Top-N pilihan (1–50) · profil + foto (upload/crop/ganti/hapus) ·
overview & tema · template & reveal per kategori (`toy_box`, `curtain`, `card_flip`, `bounce`, `slide`) · preview ·
Presentation Mode (next/prev, pause/resume, auto-advance, progress, keyboard, swipe, fullscreen, exit) ·
ekspor PNG slide / ZIP semua slide / paket proyek+aset (+ impor) · autosave + indikator · undo · backup/restore ·
guest/email Supabase · simpan & buka dari cloud · custom cursor (nonaktif di touch) · `prefers-reduced-motion`.
