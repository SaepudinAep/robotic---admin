# Prompt Baku — Perubahan SQL / Migrasi Supabase

> Dokumen ini adalah **prompt template** untuk meminta AI/developer menulis atau mereview migrasi SQL
> pada project Robopanda. Tujuannya mencegah kesalahan berulang: cast `text[]` vs `uuid[]`, grant/RLS
> yang terlalu luas, `CREATE TABLE IF NOT EXISTS` tanpa validasi, dan eksekusi tanpa staging.
>
> Prompt ini **tidak** menggantikan review manusia. Semua migrasi tetap diuji di staging sebelum production.

## 1. Prompt siap pakai (copy-paste)

```text
Kamu adalah database engineer untuk project Supabase Robopanda (PostgreSQL + PostgREST + RLS).
Tugas: buat/perbaiki migrasi SQL untuk fitur berikut:

FITUR      : {{jelaskan fitur/perubahan}}
TABEL/OBJEK: {{daftar tabel, kolom, fungsi, policy, menu}}
DAMPAK     : {{siapa yang boleh baca/tulis; halaman/modul yang memakai}}
LINGKUNGAN : staging (belum production)

Aturan wajib:
1. JANGAN menjalankan SQL. Hasilkan file migrasi yang bisa direview di `migrations/YYYY-MM-DD-nama.sql`.
2. Bungkus dengan `begin;` ... `commit;`. Satu migrasi = satu tujuan.
3. Tambahkan `DO $preflight$ ... $preflight$` yang:
   - memeriksa dependency (`to_regclass`, `information_schema.columns`, tipe kolom);
   - MENGHENTIKAN migrasi bila objek target sudah ada (kecuali memang idempotent dan dijelaskan);
   - memeriksa tabel menu (`app_menus`, `menu_categories`) bila migrasi menyentuh menu.
4. Gunakan tipe yang benar sesuai schema:
   - `app_menus.allowed_level_ids` = `uuid[]` → tulis `array[]::uuid[]`
   - `app_menus.allowed_roles` = `text[]` → tulis `array['super_admin']::text[]`
   - `user_profiles.role` = enum → cast `role::text` saat dibandingkan
   - Jangan menebak tipe; sertakan query verifikasi `information_schema.columns`.
5. RLS:
   - `alter table ... enable row level security;`
   - policy terpisah per operasi/role (`to anon, authenticated`), jangan `using (true)` untuk tulis.
   - helper role memakai `security definer` + `set search_path = ''` + nama tabel terkuallifikasi.
   - `revoke all on function ... from public, anon, service_role;` lalu `grant execute` hanya ke role yang perlu.
6. Grants:
   - revoke dulu, lalu grant minimal.
   - gunakan grant per kolom bila ada kolom audit/PII (`updated_by`, `created_by`, data anak).
   - `service_role` boleh penuh untuk server-side; jangan kirim service-role key ke browser.
7. Menu Admin V2: daftarkan lewat `menu_categories` (upsert `category_key`) + `app_menus`
   (update bila route sudah ada, insert bila belum) dengan tipe array yang benar.
8. Sertakan: komentar objek, index/FK/check yang relevan, trigger `updated_at` bila ada kolom audit,
   serta `comment on column` untuk kolom baru yang penting.
9. Akhiri dengan:
   - daftar file yang diubah;
   - query verifikasi (struktur, policy, grant, menu);
   - matriks uji role (anon, student, teacher, pic, super_admin, service_role);
   - rollback SQL;
   - risiko/limitasi yang belum terverifikasi.
10. Jangan mengklaim migrasi sudah diuji/dijalankan bila belum. Sebutkan bahwa eksekusi dilakukan manual
    di staging oleh operator.

Keluarkan jawaban dalam format:
A. Ringkasan perubahan
B. File migrasi (kode SQL lengkap)
C. Verifikasi (SQL read-only)
D. Rollback
E. Checklist uji staging
```

## 2. Aturan proyek yang harus dipatuhi

| Area | Aturan |
|---|---|
| Transaksi | `begin;` … `commit;`; error apa pun membatalkan seluruh migrasi |
| Preflight | Cek dependency + objek target; jangan mengandalkan `IF NOT EXISTS` untuk validasi struktur |
| Tipe | `allowed_level_ids uuid[]`, `allowed_roles text[]`, `role` enum → cast `::text` |
| RLS | Wajib aktif untuk tabel baru; policy baca/tulis dipisah; uji tiap role |
| Function | `security definer` + `search_path = ''`; revoke dari `public/anon/service_role` |
| Grant | Minimal; per kolom untuk audit/PII; `service_role` hanya server-side |
| Menu | Upsert kategori + update/insert `app_menus`; route harus punya file `modules/<route>.js` |
| Data | Jangan hard-delete data produksi; gunakan soft delete/backup bila relevan |
| Rahasia | Tidak ada API secret/service-role key di client, repo, atau log |
| Eksekusi | Manual di staging; production hanya setelah review + backup |

## 3. Checklist review migrasi

- [ ] `begin/commit` seimbang dan tidak ada statement di luar transaksi.
- [ ] Preflight menghentikan migrasi bila objek sudah ada / dependency hilang.
- [ ] Semua cast array memakai tipe schema (`uuid[]`, `text[]`).
- [ ] RLS aktif; policy tulis tidak `using (true)`.
- [ ] Fungsi `security definer` memakai `search_path = ''` dan nama terkuallifikasi.
- [ ] Revoke/grant fungsi dan tabel sudah benar (termasuk `anon` & `service_role`).
- [ ] Grant per kolom untuk kolom audit/PII.
- [ ] Menu memakai `category_key` yang benar dan `allowed_roles/level_ids` sesuai tipe.
- [ ] Ada query verifikasi + rollback + matriks uji role.
- [ ] Tidak ada klaim “sudah dijalankan” tanpa bukti staging.

## 4. Kerangka migrasi minimal

```sql
-- ============================================================
-- {{Fitur}} — {{repo}} — status DRAFT (uji di staging)
-- ============================================================
begin;

do $preflight$
begin
  if to_regclass('public.user_profiles') is null then
    raise exception 'Migrasi dihentikan: public.user_profiles tidak ditemukan';
  end if;

  if to_regclass('public.{{tabel}}') is not null then
    raise exception 'Migrasi dihentikan: public.{{tabel}} sudah ada; periksa struktur/RLS';
  end if;
end;
$preflight$;

create table public.{{tabel}} (
  id boolean primary key default true check (id),
  -- kolom domain...
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create or replace function public.{{fitur}}_is_super_admin()
returns boolean language sql stable security definer set search_path = ''
as $fn$
  select exists (
    select 1 from public.user_profiles p
    where p.id = auth.uid()
      and p.role::text = 'super_admin'
      and p.is_active is true
  );
$fn$;

alter table public.{{tabel}} enable row level security;

create policy {{tabel}}_public_read on public.{{tabel}}
  for select to anon, authenticated using (true);

create policy {{tabel}}_admin_write on public.{{tabel}}
  for all to authenticated
  using (public.{{fitur}}_is_super_admin())
  with check (public.{{fitur}}_is_super_admin());

revoke all on table public.{{tabel}} from public, anon, authenticated;
grant select (/* kolom publik */) on table public.{{tabel}} to anon;
grant select (/* kolom publik + audit */) on table public.{{tabel}} to authenticated;
grant insert, update, delete on table public.{{tabel}} to authenticated;
grant select, insert, update, delete on table public.{{tabel}} to service_role;

revoke all on function public.{{fitur}}_is_super_admin() from public, anon, service_role;
grant execute on function public.{{fitur}}_is_super_admin() to authenticated;

-- menu Admin V2 (contoh)
insert into public.menu_categories (title, category_key, order_index, target_app, is_active)
values ('{{Kategori}}', '{{kategori_key}}', 90, 'admin_v2', true)
on conflict (category_key) do update
set title = excluded.title, order_index = excluded.order_index,
    target_app = excluded.target_app, is_active = true;

insert into public.app_menus
  (title, route, category, allowed_roles, allowed_level_ids, icon_class, order_index, is_active)
select '{{Judul}}', '{{route}}', c.id,
       array['super_admin']::text[], array[]::uuid[],
       'fa-solid fa-circle', 10, true
from public.menu_categories c
where c.category_key = '{{kategori_key}}'
  and not exists (select 1 from public.app_menus m where m.route = '{{route}}');

commit;
```

## 5. Verifikasi & rollback (contoh)

```sql
-- struktur
select column_name, data_type, udt_name
from information_schema.columns
where table_schema = 'public' and table_name = '{{tabel}}';

-- policy
select polname, polcmd, polroles::regrole[]
from pg_policy
where polrelid = 'public.{{tabel}}'::regclass;

-- menu
select title, route, allowed_roles, allowed_level_ids
from public.app_menus where route = '{{route}}';
```

```sql
begin;
drop table if exists public.{{tabel}};
drop function if exists public.{{fitur}}_touch();
drop function if exists public.{{fitur}}_is_super_admin();
delete from public.app_menus where route = '{{route}}';
commit;
```

## 6. Matriks uji role

| Role | Yang harus diuji |
|---|---|
| `anon` | Hanya bisa `select` kolom publik; tidak bisa insert/update/delete; tidak bisa `execute` helper |
| `student` | Tidak bisa menulis; hanya data yang diizinkan |
| `teacher` / `pic` | Tidak bisa menulis kecuali diizinkan policy; scope kelas/sekolah benar |
| `super_admin` | Bisa menulis sesuai policy; tidak bisa melewati constraint |
| `service_role` | Operasi server-side berhasil; tidak dipakai di browser |
| DB | Constraint, FK, trigger `updated_at`, dan rollback berjalan |

## 7. Catatan penerapan

- Simpan migrasi di `migrations/YYYY-MM-DD-nama.sql`; jangan mengedit migrasi yang sudah diterapkan tanpa
  catatan tindak lanjut `ALTER`/rollback.
- Jalankan preflight read-only lebih dulu (cek dependency & tipe kolom), lalu migrasi di staging.
- Setelah migrasi: deploy modul admin, Edge Function, dan klien website secara terpisah; migrasi hanya
  menyimpan skema/URL, bukan kode.
- Jika schema live berbeda dari snapshot, **hentikan** dan rekonsiliasi — jangan menebak tipe.


