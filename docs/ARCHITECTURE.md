# Arsitektur dan Peta Modul

## Ringkasan teknologi

- Frontend statis: HTML, CSS, dan JavaScript ES modules tanpa framework/build step.
- Backend-as-a-service: Supabase Auth, PostgREST, dan Supabase Edge Functions.
- Media: Cloudinary; browser berinteraksi dengan upload dan fungsi penandatanganan.
- Navigasi Admin V2: kategori dan route menu tersimpan di Supabase, lalu dimuat dinamis.

## Alur aplikasi

```text
index.html
  -> assets/js/login.js
  -> Supabase Auth + user_profiles
  -> main.html
  -> assets/js/main.js
  -> menu_categories + app_menus
  -> import modules/<route>.js
```

Halaman login menerima role `super_admin`, `teacher`, dan `pic` jika profil aktif. `main.js` memeriksa cache role di browser, lalu memverifikasi sesi Supabase dan membaca profil lagi sebelum merender dashboard. Menu Admin V2 menyaring kategori `admin_v2`/`all`, status aktif, role, dan sebagian scope level di sisi klien.

Filter menu dan role pada frontend mengatur pengalaman pengguna; perlindungan data tetap harus ditegakkan oleh policy database/Edge Function.

## Peta modul

| Area | Modul | Tanggung jawab utama |
|---|---|---|
| Dashboard dan navigasi | `overview.js`, `menu-manager.js` | Ringkasan periode/aktivitas dan konfigurasi kategori/menu sidebar. |
| Pengguna dan struktur kelas | `user-management.js`, `registrasi-sekolah.js`, `registrasi-private.js` | Profil pengguna/role, sekolah, kelas, siswa, group private, serta periode. |
| Kurikulum | `guru-materi.js`, `materi-private.js`, `silabus.js`, `assembly-guide.js` | Materi sekolah/private, RPP, achievement, urutan silabus, dan panduan perakitan. |
| Absensi dan laporan | `absensi-harian.js`, `absensi-sekolah.js`, `absensi-private.js`, `rekap-absensi.js` | Input absensi/nilai dan laporan sesi sekolah/private. |
| Monitoring sesi | `monitoring-galeri.js`, `monitoring-private.js` | Monitoring pertemuan, penggantian/pengelolaan materi dan aktivitas private. |
| Galeri | `galeri-harian.js`, `galeri-master.js`, `galeri-group.js`, `galeri-sekolah.js`, `galeri-private.js` | Upload, pengelompokan, publikasi, dan tampilan galeri menurut konteks. |
| Billing | `billing.js`, `billing-guru.js`, `billing-sekolah.js` | Ringkasan billing private, rekap guru, siklus/invoice sekolah. |
| Branding & aset | `branding-settings.js` | Upload logo utama, logo alternatif, favicon, Apple touch icon, OG image, dan watermark ke Cloudinary; URL disimpan di `site_branding`. |
| Integrasi | `cloudinary-manager.js` | Konfigurasi akun Cloudinary dan penggunaan Edge Function terkait. |

`assets/js/image-cropper.js` dipakai oleh beberapa modul kurikulum. CSS shell berada di `assets/css/`; sejumlah modul menyuntikkan style sendiri.

## Pola yang perlu diketahui

- Sebagian besar modul membuat instance Supabase masing-masing dari URL/key di `assets/js/config.js`; config belum mengekspor satu client bersama.
- Modul dipilih melalui route di database. Perubahan menu baru perlu route yang cocok dengan file di `modules/`, kategori target aplikasi yang benar, role, dan urutan.
- Ada `login.js` di root selain `assets/js/login.js`. `index.html` memuat versi di `assets/js/`; versi root tampak sebagai sisa lama dan memiliki daftar role/key localStorage yang berbeda.
- File `modules/robotic admin page.code-workspace` berisi source JavaScript, bukan konfigurasi workspace JSON yang terbaca pada pemeriksaan. Konfirmasi pemilikannya sebelum memindahkan atau menghapus.

