# Catatan Keamanan

Dokumen ini adalah pembacaan source code repo, bukan hasil penetration test. Policy, grants, Edge Function, Secrets, dan konfigurasi produksi Supabase belum diverifikasi melalui dashboard.

## Temuan yang perlu ditinjau

### Prioritas tinggi: Cloudinary API secret dikirim ke browser

`cloudinary_accounts` memiliki kolom `api_secret`. `modules/cloudinary-manager.js` membaca `select('*')` dan mengisi kembali API secret ke form edit. `modules/galeri-master.js` dan `modules/galeri-harian.js` juga mengambil akun aktif dengan `select('*')`. Dengan demikian browser menerima kolom secret jika policy/grants mengizinkan query tersebut. Penggunaan password input hanya menyamarkan tampilan, bukan melindungi nilai dari JavaScript/browser.

**Arah perbaikan:** simpan secret hanya di sisi server/secret store, kirim operasi yang memerlukan tanda tangan melalui Edge Function `cloudinary-sign`, dan ubah query Admin agar hanya memilih kolom non-secret. Tinjau akses historis dan rotasi credential bila secret pernah dapat dibaca oleh role yang tidak seharusnya.

### Prioritas tinggi: policy Assembly Guide tidak dibatasi role

Migrasi `02_create_assembly_guides.sql` membuat policy `SELECT`, `INSERT`, `UPDATE`, dan `DELETE` dengan ekspresi `true`, tanpa klausa role `TO` atau syarat keanggotaan. Policy tersebut tidak dibatasi ke staf di dalam file migrasi. Dampak aktual tetap bergantung pada grants, policy lain, dan kondisi database live.

**Arah perbaikan:** batasi policy dengan role/identitas yang sesuai dan uji anon, pengguna login biasa, guru, PIC, serta admin. Jangan menerapkan perubahan policy tanpa memastikan alur baca/tulis yang diperlukan modul.

### Otorisasi tidak boleh berhenti di tampilan

`assets/js/main.js` memeriksa role cache, lalu memverifikasi sesi dan `user_profiles`. Ini membantu melindungi dashboard, tetapi menu yang disembunyikan atau pemeriksaan role di JavaScript tidak melindungi REST API dari akses langsung. Terapkan least privilege dan RLS di database untuk semua tabel yang berisi data pribadi, pembayaran, konfigurasi, dan aktivitas.

### Output HTML dinamis

Beberapa modul memiliki helper `escapeHtml` lokal, tetapi helper tidak dipusatkan dan pola render `innerHTML` tersebar di banyak file. Audit konsistensi escaping pada teks database, atribut HTML, URL, dan string yang dimasukkan ke event handler. Utamakan `textContent`/DOM API; gunakan allowlist untuk URL dan route.

## Praktik yang disarankan

- Jangan menaruh service-role key, API secret, atau credential berhak tinggi di client, Git, atau log.
- Minimalkan kolom `select`; hindari `select('*')` untuk tabel yang memiliki secret atau PII.
- Uji RLS dan grants secara eksplisit dengan anon dan role aplikasi, bukan hanya melalui UI.
- Jangan menaruh PII siswa/testimoni/foto anak ke halaman publik tanpa dasar akses dan persetujuan yang sesuai.
- Audit event log dan mekanisme pemulihan untuk tindakan hapus/perubahan data penting.

