-- migrations/2026-12-18-site-branding.sql
-- Staging only. Operator menjalankan secara manual setelah review.
-- Tujuan: Site Branding dan menu Admin V2 branding-settings.

BEGIN;

DO $preflight$
DECLARE
  v_role_data_type text;
  v_role_udt_schema text;
  v_role_udt_name text;
  v_required record;
BEGIN
  -- Dependency tables.
  IF to_regclass('public.user_profiles') IS NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.user_profiles tidak ditemukan';
  END IF;

  IF to_regclass('auth.users') IS NULL THEN
    RAISE EXCEPTION 'Preflight gagal: auth.users tidak ditemukan';
  END IF;

  IF to_regclass('public.menu_categories') IS NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.menu_categories tidak ditemukan';
  END IF;

  IF to_regclass('public.app_menus') IS NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.app_menus tidak ditemukan';
  END IF;

  -- Target baru harus belum ada; migrasi sengaja tidak menimpa objek target.
  IF to_regclass('public.site_branding') IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.site_branding sudah ada';
  END IF;

  IF to_regclass('public.site_branding_menu_rollback_snapshot') IS NOT NULL THEN
    RAISE EXCEPTION
      'Preflight gagal: public.site_branding_menu_rollback_snapshot sudah ada';
  END IF;

  IF to_regprocedure('public.branding_is_super_admin()') IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.branding_is_super_admin() sudah ada';
  END IF;

  IF to_regprocedure('public.site_branding_touch()') IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.site_branding_touch() sudah ada';
  END IF;

  IF to_regclass('public.site_branding_updated_by_idx') IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight gagal: index site_branding_updated_by_idx sudah ada';
  END IF;

  -- Cek tipe dependency yang wajib.
  FOR v_required IN
    SELECT *
    FROM (VALUES
      ('public', 'user_profiles',   'id',                'uuid'),
      ('public', 'user_profiles',   'is_active',         'bool'),
      ('auth',   'users',           'id',                'uuid'),
      ('public', 'menu_categories', 'id',                'uuid'),
      ('public', 'menu_categories', 'title',             'text'),
      ('public', 'menu_categories', 'category_key',      'text'),
      ('public', 'menu_categories', 'order_index',       'int4'),
      ('public', 'menu_categories', 'target_app',        'text'),
      ('public', 'menu_categories', 'is_active',         'bool'),
      ('public', 'app_menus',       'id',                'uuid'),
      ('public', 'app_menus',       'title',             'text'),
      ('public', 'app_menus',       'route',             'text'),
      ('public', 'app_menus',       'category',          'uuid'),
      ('public', 'app_menus',       'allowed_roles',     '_text'),
      ('public', 'app_menus',       'allowed_level_ids', '_uuid'),
      ('public', 'app_menus',       'icon_class',        'text'),
      ('public', 'app_menus',       'order_index',       'int4'),
      ('public', 'app_menus',       'is_active',         'bool')
    ) AS required_columns(schema_name, table_name, column_name, expected_udt)
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM information_schema.columns c
      WHERE c.table_schema = v_required.schema_name
        AND c.table_name = v_required.table_name
        AND c.column_name = v_required.column_name
        AND c.udt_name = v_required.expected_udt
    ) THEN
      RAISE EXCEPTION
        'Preflight gagal: %.%.% tidak ditemukan atau tipenya bukan %',
        v_required.schema_name,
        v_required.table_name,
        v_required.column_name,
        v_required.expected_udt;
    END IF;
  END LOOP;

  -- Role boleh text atau enum; fungsi di bawah membandingkannya sebagai text.
  SELECT c.data_type, c.udt_schema, c.udt_name
  INTO v_role_data_type, v_role_udt_schema, v_role_udt_name
  FROM information_schema.columns c
  WHERE c.table_schema = 'public'
    AND c.table_name = 'user_profiles'
    AND c.column_name = 'role';

  IF v_role_data_type IS NULL THEN
    RAISE EXCEPTION 'Preflight gagal: public.user_profiles.role tidak ditemukan';
  END IF;

  IF v_role_data_type NOT IN ('text', 'USER-DEFINED') THEN
    RAISE EXCEPTION
      'Preflight gagal: user_profiles.role harus text atau enum; tipe aktual=%',
      v_role_data_type;
  END IF;

  IF v_role_data_type = 'USER-DEFINED'
     AND NOT EXISTS (
       SELECT 1
       FROM pg_catalog.pg_type t
       JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
       WHERE n.nspname = v_role_udt_schema
         AND t.typname = v_role_udt_name
         AND t.typtype = 'e'
     )
  THEN
    RAISE EXCEPTION
      'Preflight gagal: user_profiles.role bertipe USER-DEFINED tetapi bukan enum';
  END IF;

  -- ON CONFLICT (category_key) memerlukan unique constraint satu kolom.
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON kcu.constraint_catalog = tc.constraint_catalog
     AND kcu.constraint_schema = tc.constraint_schema
     AND kcu.constraint_name = tc.constraint_name
     AND kcu.table_schema = tc.table_schema
     AND kcu.table_name = tc.table_name
    WHERE tc.table_schema = 'public'
      AND tc.table_name = 'menu_categories'
      AND tc.constraint_type = 'UNIQUE'
    GROUP BY tc.constraint_name
    HAVING count(*) = 1
       AND bool_and(kcu.column_name = 'category_key')
  ) THEN
    RAISE EXCEPTION
      'Preflight gagal: menu_categories.category_key tidak memiliki UNIQUE constraint satu kolom';
  END IF;

  -- Hindari update ambigu jika route branding-settings sudah terduplikasi.
  IF (
    SELECT count(*)
    FROM public.app_menus
    WHERE route = 'branding-settings'
  ) > 1 THEN
    RAISE EXCEPTION
      'Preflight gagal: route branding-settings terduplikasi di public.app_menus';
  END IF;
END;
$preflight$;

-- Snapshot hanya untuk mengembalikan nilai kategori/menu yang mungkin diubah.
-- Tabel ini tidak diberi akses ke role API dan perlu dipertahankan sampai
-- masa rollback staging berakhir.
CREATE TABLE public.site_branding_menu_rollback_snapshot (
  id                         boolean PRIMARY KEY DEFAULT true CHECK (id),
  category_existed           boolean NOT NULL,
  category_title             text,
  category_order_index       integer,
  category_target_app        text,
  category_is_active         boolean,
  menu_existed               boolean NOT NULL,
  menu_title                 text,
  menu_category              uuid,
  menu_allowed_roles         text[],
  menu_allowed_level_ids     uuid[],
  menu_icon_class            text,
  menu_order_index           integer,
  menu_is_active             boolean
);

COMMENT ON TABLE public.site_branding_menu_rollback_snapshot IS
  'Snapshot internal menu sebelum migrasi Site Branding; jangan ekspos melalui API.';

ALTER TABLE public.site_branding_menu_rollback_snapshot
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.site_branding_menu_rollback_snapshot
  FROM PUBLIC, anon, authenticated, service_role;

INSERT INTO public.site_branding_menu_rollback_snapshot (
  id,
  category_existed,
  category_title,
  category_order_index,
  category_target_app,
  category_is_active,
  menu_existed,
  menu_title,
  menu_category,
  menu_allowed_roles,
  menu_allowed_level_ids,
  menu_icon_class,
  menu_order_index,
  menu_is_active
)
SELECT
  true,
  EXISTS (
    SELECT 1 FROM public.menu_categories
    WHERE category_key = 'pengaturan'
  ),
  (
    SELECT title FROM public.menu_categories
    WHERE category_key = 'pengaturan'
    LIMIT 1
  ),
  (
    SELECT order_index FROM public.menu_categories
    WHERE category_key = 'pengaturan'
    LIMIT 1
  ),
  (
    SELECT target_app FROM public.menu_categories
    WHERE category_key = 'pengaturan'
    LIMIT 1
  ),
  (
    SELECT is_active FROM public.menu_categories
    WHERE category_key = 'pengaturan'
    LIMIT 1
  ),
  EXISTS (
    SELECT 1 FROM public.app_menus
    WHERE route = 'branding-settings'
  ),
  (
    SELECT title FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  ),
  (
    SELECT category FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  ),
  (
    SELECT allowed_roles FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  ),
  (
    SELECT allowed_level_ids FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  ),
  (
    SELECT icon_class FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  ),
  (
    SELECT order_index FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  ),
  (
    SELECT is_active FROM public.app_menus
    WHERE route = 'branding-settings'
    LIMIT 1
  );

-- Tabel satu baris: id hanya boleh TRUE.
CREATE TABLE public.site_branding (
  id                   boolean PRIMARY KEY DEFAULT true CHECK (id),
  logo_url             text,
  logo_dark_url        text,
  favicon_url          text,
  apple_touch_icon_url text,
  og_image_url         text,
  watermark_url        text,
  logo_alt             text NOT NULL DEFAULT 'Robopanda',
  updated_at           timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_by           uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

COMMENT ON TABLE public.site_branding IS
  'Aset branding global situs; satu baris dengan id=true.';

COMMENT ON COLUMN public.site_branding.id IS
  'Kunci baris tunggal; check constraint hanya mengizinkan TRUE.';
COMMENT ON COLUMN public.site_branding.logo_url IS
  'URL logo utama.';
COMMENT ON COLUMN public.site_branding.logo_dark_url IS
  'URL logo untuk latar gelap.';
COMMENT ON COLUMN public.site_branding.favicon_url IS
  'URL favicon situs.';
COMMENT ON COLUMN public.site_branding.apple_touch_icon_url IS
  'URL Apple touch icon.';
COMMENT ON COLUMN public.site_branding.og_image_url IS
  'URL gambar Open Graph.';
COMMENT ON COLUMN public.site_branding.watermark_url IS
  'URL watermark.';
COMMENT ON COLUMN public.site_branding.logo_alt IS
  'Teks alternatif logo untuk aksesibilitas.';
COMMENT ON COLUMN public.site_branding.updated_at IS
  'Waktu perubahan terakhir; diisi trigger database.';
COMMENT ON COLUMN public.site_branding.updated_by IS
  'Pengguna Auth yang terakhir mengubah data; diisi trigger saat ada auth.uid().';

CREATE INDEX site_branding_updated_by_idx
  ON public.site_branding (updated_by)
  WHERE updated_by IS NOT NULL;

-- Helper role. role::text mendukung kolom text maupun enum.
CREATE FUNCTION public.branding_is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_profiles AS p
    WHERE p.id = (SELECT auth.uid())
      AND p.role::text = 'super_admin'
      AND p.is_active IS TRUE
  );
$function$;

COMMENT ON FUNCTION public.branding_is_super_admin() IS
  'Memeriksa apakah pengguna Auth saat ini adalah super_admin aktif.';

REVOKE ALL ON FUNCTION public.branding_is_super_admin()
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.branding_is_super_admin()
  TO authenticated;

-- Trigger timestamp dan audit. Klien tidak diberi hak menulis kolom audit.
CREATE FUNCTION public.site_branding_touch()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := pg_catalog.now();
  NEW.updated_by := COALESCE((SELECT auth.uid()), NEW.updated_by);
  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.site_branding_touch() IS
  'Mengisi updated_at dan, bila tersedia, updated_by pada insert/update.';

REVOKE ALL ON FUNCTION public.site_branding_touch()
  FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER trg_site_branding_touch
  BEFORE INSERT OR UPDATE ON public.site_branding
  FOR EACH ROW
  EXECUTE FUNCTION public.site_branding_touch();

COMMENT ON TRIGGER trg_site_branding_touch ON public.site_branding IS
  'Mengisi kolom audit pada perubahan data branding.';

ALTER TABLE public.site_branding ENABLE ROW LEVEL SECURITY;

-- Baca publik hanya untuk kolom aset/teks branding; updated_by tidak dibuka.
CREATE POLICY site_branding_public_read
  ON public.site_branding
  FOR SELECT
  TO anon, authenticated
  USING (true);

COMMENT ON POLICY site_branding_public_read ON public.site_branding IS
  'Branding situs memang ditujukan untuk dibaca publik.';

-- Policy tulis dipisah dan hanya berlaku untuk super_admin aktif.
CREATE POLICY site_branding_admin_insert
  ON public.site_branding
  FOR INSERT
  TO authenticated
  WITH CHECK (public.branding_is_super_admin());

CREATE POLICY site_branding_admin_update
  ON public.site_branding
  FOR UPDATE
  TO authenticated
  USING (public.branding_is_super_admin())
  WITH CHECK (public.branding_is_super_admin());

COMMENT ON POLICY site_branding_admin_insert ON public.site_branding IS
  'Hanya super_admin aktif yang boleh menambah baris branding.';
COMMENT ON POLICY site_branding_admin_update ON public.site_branding IS
  'Hanya super_admin aktif yang boleh mengubah branding.';

-- Batasi akses API, lalu berikan kolom minimum.
REVOKE ALL ON TABLE public.site_branding
  FROM PUBLIC, anon, authenticated, service_role;

GRANT ALL ON TABLE public.site_branding
  TO service_role;

GRANT SELECT (
  id,
  logo_url,
  logo_dark_url,
  favicon_url,
  apple_touch_icon_url,
  og_image_url,
  watermark_url,
  logo_alt
)
ON TABLE public.site_branding
TO anon;

-- Form admin menampilkan waktu simpan terakhir; updated_by tetap tidak dibuka.
GRANT SELECT (
  id,
  logo_url,
  logo_dark_url,
  favicon_url,
  apple_touch_icon_url,
  og_image_url,
  watermark_url,
  logo_alt,
  updated_at
)
ON TABLE public.site_branding
TO authenticated;

GRANT INSERT (
  id,
  logo_url,
  logo_dark_url,
  favicon_url,
  apple_touch_icon_url,
  og_image_url,
  watermark_url,
  logo_alt
)
ON TABLE public.site_branding
TO authenticated;

GRANT UPDATE (
  logo_url,
  logo_dark_url,
  favicon_url,
  apple_touch_icon_url,
  og_image_url,
  watermark_url,
  logo_alt
)
ON TABLE public.site_branding
TO authenticated;

-- Seed satu baris. Aman diulang pada level data.
INSERT INTO public.site_branding (id, logo_alt)
VALUES (true, 'Robopanda')
ON CONFLICT (id) DO NOTHING;

-- Menu Admin V2. Snapshot di atas memungkinkan rollback nilai sebelumnya.
INSERT INTO public.menu_categories
  (title, category_key, order_index, target_app, is_active)
VALUES
  ('Pengaturan', 'pengaturan', 90, 'admin_v2', true)
ON CONFLICT (category_key) DO UPDATE
SET title = EXCLUDED.title,
    order_index = EXCLUDED.order_index,
    target_app = EXCLUDED.target_app,
    is_active = true;

UPDATE public.app_menus AS menu
SET title = 'Branding & Logo',
    category = category_row.id,
    allowed_roles = ARRAY['super_admin']::text[],
    allowed_level_ids = ARRAY[]::uuid[],
    icon_class = 'fa-solid fa-image',
    order_index = 20,
    is_active = true
FROM public.menu_categories AS category_row
WHERE category_row.category_key = 'pengaturan'
  AND menu.route = 'branding-settings';

INSERT INTO public.app_menus
  (title, route, category, allowed_roles, allowed_level_ids,
   icon_class, order_index, is_active)
SELECT
  'Branding & Logo',
  'branding-settings',
  category_row.id,
  ARRAY['super_admin']::text[],
  ARRAY[]::uuid[],
  'fa-solid fa-image',
  20,
  true
FROM public.menu_categories AS category_row
WHERE category_row.category_key = 'pengaturan'
  AND NOT EXISTS (
    SELECT 1
    FROM public.app_menus AS menu
    WHERE menu.route = 'branding-settings'
  );

COMMIT;



