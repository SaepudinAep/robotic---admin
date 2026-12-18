# Dokumentasi Robopanda Admin

Dokumen ini menjelaskan isi repo Admin berdasarkan source code dan berkas yang tersedia pada **18 Desember 2026**. Ini bukan konfirmasi bahwa database Supabase live memiliki skema atau kebijakan yang sama.

## Daftar dokumen

| Dokumen | Cakupan |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Teknologi, alur autentikasi, navigasi SPA, dan kelompok modul. |
| [DATABASE.md](DATABASE.md) | Domain data, snapshot skema, serta urutan dan tujuan migrasi. |
| [SECURITY.md](SECURITY.md) | Temuan keamanan yang terlihat di kode dan batasan verifikasinya. |
| [ROADMAP.md](ROADMAP.md) | Usulan perbaikan bertahap dan pemeriksaan sebelum rilis. |
| [SQL-PROMPT.md](SQL-PROMPT.md) | Prompt baku untuk menulis/mereview migrasi SQL Supabase (preflight, RLS, grant, uuid[], uji staging). |

## Menjalankan secara lokal

Repo ini berupa situs statis. Jalankan server HTTP dari root repo (jangan membuka `index.html` dengan `file://`, karena aplikasi menggunakan ES modules dan request Supabase). Contoh dengan Python:

```powershell
py -m http.server 8000
```

Buka `http://localhost:8000/`. Login dan modul yang mengambil data memerlukan koneksi internet serta akun yang terdaftar dan aktif di Supabase.

Tidak ada `package.json`, perintah build, linter, atau test runner yang didefinisikan. Tidak perlu menjalankan instalasi npm untuk versi repo ini.

## Titik masuk aplikasi

1. `index.html` adalah halaman login dan memuat `assets/js/login.js`.
2. Setelah login, aplikasi berpindah ke `main.html`, yang memuat `assets/js/main.js`.
3. Dashboard memuat menu dari tabel `menu_categories` dan `app_menus`, lalu mengimpor modul dari `modules/` sesuai route.
4. `assets/js/config.js` berisi URL dan publishable key Supabase; database dan autentikasi diakses langsung dari browser. Konfigurasi akun Cloudinary dikelola melalui database dan modul Admin terkait.

`CNAME` menunjukkan penggunaan domain kustom. Repo ini hanya berisi workflow GitHub Actions untuk keep-alive Supabase; konfigurasi deployment GitHub Pages harus diperiksa pada pengaturan repo.

## Cara membaca dokumen database

- [`../schema.sql`](../schema.sql) sendiri menyebut dirinya sebagai snapshot konteks dan memperingatkan urutan tabel/constraint mungkin tidak valid untuk dijalankan.
- Perubahan skema dicatat sebagai file terpisah di [`../migrations/`](../migrations/). Komentar migrasi mengarahkan penerapan manual melalui SQL Editor Supabase; repo tidak menyediakan migration runner atau penanda versi database.
- Sebelum menjalankan migrasi, cocokkan kondisi database live, dependensi, policy RLS, backup, serta langkah pemulihan.

