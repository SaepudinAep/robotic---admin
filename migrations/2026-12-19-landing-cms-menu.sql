-- Register the landing-page CMS in the Admin V2 dynamic sidebar.
-- Deploy modules/landing-cms.js before applying this migration.

BEGIN;

INSERT INTO public.menu_categories
    (title, category_key, order_index, target_app, is_active)
VALUES
    ('Konten Website', 'landing_cms', 55, 'admin_v2', true)
ON CONFLICT (category_key) DO UPDATE
SET title = EXCLUDED.title,
    order_index = EXCLUDED.order_index,
    target_app = EXCLUDED.target_app,
    is_active = true;

UPDATE public.app_menus AS menu
SET title = 'CMS Landing Page',
    category = category_row.id,
    allowed_roles = ARRAY['super_admin']::text[],
    allowed_level_ids = ARRAY[]::text[],
    icon_class = 'fa-solid fa-laptop-code',
    order_index = 10,
    is_active = true
FROM public.menu_categories AS category_row
WHERE category_row.category_key = 'landing_cms'
  AND menu.route = 'landing-cms';

INSERT INTO public.app_menus
    (title, route, category, allowed_roles, allowed_level_ids,
     icon_class, order_index, is_active)
SELECT
    'CMS Landing Page',
    'landing-cms',
    category_row.id,
    ARRAY['super_admin']::text[],
    ARRAY[]::text[],
    'fa-solid fa-laptop-code',
    10,
    true
FROM public.menu_categories AS category_row
WHERE category_row.category_key = 'landing_cms'
  AND NOT EXISTS (
      SELECT 1
      FROM public.app_menus AS menu
      WHERE menu.route = 'landing-cms'
  );

COMMIT;
