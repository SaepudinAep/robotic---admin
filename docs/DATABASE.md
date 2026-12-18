# Database dan Migrasi

## Sumber informasi

`schema.sql` adalah snapshot untuk konteks, bukan baseline migrasi yang dijamin dapat dijalankan. Beberapa tabel/kolom ditambahkan melalui migrasi, dan sebagian migrasi merujuk kondisi database live pada tanggal pembuatannya. Jangan menyimpulkan keadaan production hanya dari file ini.

## Kelompok data utama

| Domain | Tabel yang tercatat |
|---|---|
| Organisasi, akun, dan periode | `schools`, `user_profiles`, `teachers`, `academic_years`, `semesters`, `classes`, `students`, `group_private`, `class_private`, `students_private` |
| Master kurikulum | `levels`, `sub_levels`, `materi`, `materi_private`, `achievement_sekolah`, `achievement_private` |
| Pertemuan dan penilaian | `pertemuan_kelas`, `pertemuan_private`, `attendance`, `attendance_private`, `achievement_kelas`, `achievement_siswa`, `achievement_target`, `achievement_pertemuan` |
| Galeri dan aset | `gallery_contents`, `cloudinary_accounts`, `site_branding` |
| Navigasi dan aktivitas | `menu_categories`, `app_menus`, `activity_logs` |
| Billing | `billing_periods`; `billing_periods_sekolah` dan `invoices_sekolah` ditambahkan melalui migrasi. |
| Tabel dari migrasi | `materi_versions`, `assembly_guides`, `assembly_guide_steps` |

Relasi konseptual utamanya adalah sekolah -> kelas -> siswa -> pertemuan/absensi; group private -> kelas private -> siswa/pertemuan private; level -> sub-level -> materi; serta periode billing -> invoice/sesi terkait.

## Daftar migrasi yang ada

Jalankan hanya setelah meninjau isi file dan mencocokkan keadaan database aktual.

| File | Tujuan yang dinyatakan di migrasi |
|---|---|
| `01_add_rpp_fields.sql` | Menambah field RPP, versioning, soft delete, dan tabel versi materi. |
| `02_create_assembly_guides.sql` | Struktur panduan perakitan/langkah, menu, index, serta policy RLS untuk tabel panduan. |
| `03_add_monitoring_galeri_menu.sql` | Mendaftarkan menu Monitoring Galeri. |
| `2026-08-24-silabus-order-index.sql` | Field/index urutan level, sub-level, dan materi. |
| `2026-08-26-billing-menus.sql` | Registrasi menu Summary Billing Private. |
| `2026-08-26-billing-periods-private.sql` | Periode/kuota billing prepaid private per group. |
| `2026-08-27-billing-sekolah.sql` | Periode billing dan invoice sekolah. |
| `2026-08-27-pertemuan-jumlah-sesi.sql` | Jumlah sesi untuk pertemuan private. |
| `2026-08-31-classes-level-dinamis.sql` | Mengubah pembatasan level kelas agar mengikuti master `levels`. |
| `2026-09-05-billing-sekolah-jumlah-pertemuan.sql` | Kolom jumlah pertemuan pada periode billing sekolah. |
| `2026-09-05-rpp-advanced-fields.sql` | Field lanjutan untuk format RPP. |
| `2026-09-06-billing-sekolah-pembayaran.sql` | Status pembayaran invoice sekolah. |
| `2026-12-19-landing-cms-menu.sql` | Registrasi menu CMS Landing Page. |
| `2026-12-18-site-branding.sql` | Tabel single-row `site_branding` + RLS + registrasi menu **Branding & Logo**. |

Nama file memberi urutan historis, tetapi tidak membuktikan semuanya telah diterapkan atau diterapkan tepat satu kali. Repo belum memiliki migration ledger, tool migrasi, atau prosedur rollback terstandardisasi.

## Catatan konsistensi snapshot

- `schema.sql` berisi foreign key ganda pada `attendance_private` untuk relasi ke pertemuan dan siswa. Validasi nama constraint di database live sebelum perubahan.
- `schema.sql` belum mencakup semua tabel/kolom yang muncul di migrasi, termasuk tabel panduan, versi materi, dan billing sekolah.
- Snapshot tersebut tidak mendokumentasikan RLS untuk sebagian besar tabel. Ini bukan bukti policy live tidak ada; periksa Dashboard/SQL metadata Supabase sebelum mengambil tindakan.
- `attendance.status` sekolah berupa teks, sedangkan penilaian private menggunakan beberapa integer/field berbeda. Pertahankan normalisasi di kode atau rencanakan migrasi data yang kompatibel sebelum mengubah kontrak tabel.

