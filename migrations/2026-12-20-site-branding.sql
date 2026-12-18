-- ============================================================
-- Site Branding (logo utama, favicon, ikon, OG image, watermark)
-- Repo  : SaepudinAep/robotic---admin
-- Modul : modules/branding-settings.js
-- Status: DRAFT — uji di project staging, jangan langsung production.
--
-- Prasyarat: public.user_profiles (id uuid, role, is_active) tersedia.
-- Storage : Cloudinary (signed upload via Edge Function `cloudinary-sign`).
-- Verifikasi setelah migrasi:
--   select * from public.site_branding;
--   select title, route, allowed_roles from public.app_menus
--    where route = 'branding-settings';
-- ============================================================

begin;

do $preflight$
begin
  if to_regclass('public.user_profiles') is null then
    raise exception 'Branding migration stopped: public.user_profiles tidak ditemukan';
  end if;

  if to_regclass('public.site_branding') is not null then
    raise exception 'Branding migration stopped: public.site_branding sudah ada. Periksa struktur/RLS yang ada; jangan jalankan ulang migrasi ini.';
  end if;

  if to_regclass('public.app_menus') is null
     or to_regclass('public.menu_categories') is null then
    raise exception 'Branding migration stopped: tabel menu (app_menus/menu_categories) tidak ditemukan';
  end if;
end;
$preflight$;

-- 1) Tabel single-row untuk aset branding (preflight memastikan belum ada)
create table public.site_branding (
  id                   boolean primary key default true check (id),
  logo_url             text,
  logo_dark_url        text,
  favicon_url          text,
  apple_touch_icon_url text,
  og_image_url         text,
  watermark_url        text,
  logo_alt             text not null default 'Robopanda',
  updated_at           timestamptz not null default now(),
  updated_by           uuid references auth.users(id)
);

comment on table public.site_branding is
  'Aset branding global (logo, favicon, OG image). Hanya satu baris: id = true.';
comment on column public.site_branding.logo_alt is
  'Teks alternatif logo untuk aksesibilitas/SEO.';

-- 2) Helper role (SECURITY DEFINER agar policy tidak bergantung RLS user_profiles)
create or replace function public.branding_is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.user_profiles p
    where p.id = auth.uid()
      and p.role::text = 'super_admin'
      and p.is_active is true
  );
$function$;

-- 3) Trigger updated_at
create or replace function public.site_branding_touch()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  NEW.updated_at := pg_catalog.now();
  return NEW;
end;
$function$;

drop trigger if exists trg_site_branding_touch on public.site_branding;
create trigger trg_site_branding_touch
  before update on public.site_branding
  for each row execute function public.site_branding_touch();

-- 4) RLS: publik baca, super_admin tulis
alter table public.site_branding enable row level security;

drop policy if exists site_branding_public_read on public.site_branding;
create policy site_branding_public_read
  on public.site_branding for select
  to anon, authenticated
  using (true);

drop policy if exists site_branding_admin_write on public.site_branding;
create policy site_branding_admin_write
  on public.site_branding for all
  to authenticated
  using (public.branding_is_super_admin())
  with check (public.branding_is_super_admin());

-- 5) Grants minimal (kolom publik dipisah dari kolom audit)
revoke all on table public.site_branding from public, anon, authenticated;
grant select (
  id, logo_url, logo_dark_url, favicon_url, apple_touch_icon_url,
  og_image_url, watermark_url, logo_alt
) on table public.site_branding to anon;
grant select (
  id, logo_url, logo_dark_url, favicon_url, apple_touch_icon_url,
  og_image_url, watermark_url, logo_alt, updated_at, updated_by
) on table public.site_branding to authenticated;
grant insert, update, delete on table public.site_branding to authenticated;
grant select, insert, update, delete on table public.site_branding to service_role;

revoke all on function public.branding_is_super_admin()
  from public, anon, service_role;
grant execute on function public.branding_is_super_admin() to authenticated;

-- 6) Baris awal (idempotent)
insert into public.site_branding (id, logo_alt)
values (true, 'Robopanda')
on conflict (id) do nothing;

-- 7) Menu Admin V2: kategori "Pengaturan" + menu "Branding & Logo"
insert into public.menu_categories (title, category_key, order_index, target_app, is_active)
values ('Pengaturan', 'pengaturan', 90, 'admin_v2', true)
on conflict (category_key) do update
set title = excluded.title,
    order_index = excluded.order_index,
    target_app = excluded.target_app,
    is_active = true;

update public.app_menus as menu
set title = 'Branding & Logo',
    category = category_row.id,
    allowed_roles = array['super_admin']::text[],
    allowed_level_ids = array[]::uuid[],
    icon_class = 'fa-solid fa-image',
    order_index = 20,
    is_active = true
from public.menu_categories as category_row
where category_row.category_key = 'pengaturan'
  and menu.route = 'branding-settings';

insert into public.app_menus
  (title, route, category, allowed_roles, allowed_level_ids,
   icon_class, order_index, is_active)
select
  'Branding & Logo',
  'branding-settings',
  category_row.id,
  array['super_admin']::text[],
  array[]::uuid[],
  'fa-solid fa-image',
  20,
  true
from public.menu_categories as category_row
where category_row.category_key = 'pengaturan'
  and not exists (
    select 1 from public.app_menus as menu
    where menu.route = 'branding-settings'
  );

commit;
