# Roadmap Pemeliharaan

Prioritas berikut adalah usulan berdasarkan file repo, bukan perubahan yang sudah dilakukan.

## P0 — Lindungi data dan credential

1. Hentikan pengiriman `cloudinary_accounts.api_secret` ke browser; pindahkan penggunaan secret ke Edge Function/secret store.
2. Tinjau ulang policy/grants untuk tabel domain, khususnya policy `true` di migrasi Assembly Guide.
3. Verifikasi RLS untuk profil, siswa, kelas, absensi, billing, galeri, menu, dan konfigurasi lewat akses anon serta tiap role.
4. Audit apakah foto dan informasi siswa yang dipublikasikan memang telah disetujui untuk kanal publik.

## P1 — Stabilkan aplikasi

1. Satukan pembuatan client Supabase agar semua modul memakai konfigurasi/helper yang sama.
2. Buat daftar route modul yang diizinkan; validasi route menu sebelum dynamic import dan tampilkan error yang informatif.
3. Pusatkan helper escaping/validasi input dan audit template `innerHTML`.
4. Konsolidasikan dua file login. `index.html` saat ini memuat `assets/js/login.js`; root `login.js` tidak terlihat dirujuk dan menggunakan kontrak role/localStorage yang berbeda.
5. Pastikan error Supabase tidak diabaikan pada proses simpan/hapus; tampilkan status sukses/gagal yang dapat dipahami operator.

## P2 — Mudahkan pengembangan dan operasi

1. Tambahkan panduan migrasi dengan urutan, prasyarat, verifikasi hasil, backup, dan rencana rollback; gunakan migration ledger/tool agar status live tidak bergantung ingatan.
2. Tambahkan smoke test untuk login, menu, dan pemuatan modul serta pemeriksaan migrasi/tautan sederhana. Saat ini repo tidak mengonfigurasi test runner, linter, atau build.
3. Tinjau file legacy/artefak setelah memastikan tidak dipakai: `style_main.css`, root `login.js`, dan `modules/robotic admin page.code-workspace` yang berisi source JavaScript alih-alih file konfigurasi workspace yang terbaca.
4. Pisahkan CSS modul dari string JavaScript secara bertahap dan rapikan pesan error/loading agar konsisten.
5. Pantau workflow keep-alive Supabase. Workflow dijadwalkan berkala, tetapi GitHub dapat menonaktifkan scheduled workflow setelah repo tidak aktif selama periode tertentu; uji dispatch manual dan cek run terakhir.

## Sebelum perubahan production

- Cocokkan snapshot `schema.sql` dan migrasi dengan struktur aktual di Supabase.
- Buat backup dan tinjau dependency/foreign key.
- Terapkan perubahan di staging bila tersedia.
- Uji akses anon, `teacher`, `pic`, dan `super_admin`, termasuk query langsung ke REST.
- Periksa log deployment dan workflow; repo tidak memiliki test/build otomatis untuk aplikasi frontend.

