import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
import { supabaseUrl, supabaseKey } from '../assets/js/config.js';

const supabase = createClient(supabaseUrl, supabaseKey);

// ==========================================
// KONFIGURASI ASET
// ==========================================
const ASSETS = [
    {
        key: 'logo_url',
        label: 'Logo Utama',
        hint: 'Dipakai di header aplikasi & landing page. PNG/SVG/WebP, minimal 200×64 px, maks 2 MB.',
        folder: 'branding/logo',
        accept: 'image/png,image/jpeg,image/webp,image/svg+xml',
        maxMB: 2,
        minW: 200,
        minH: 64,
    },
    {
        key: 'logo_dark_url',
        label: 'Logo Alternatif (opsional)',
        hint: 'Versi terang/gelap untuk latar berwarna. Boleh dikosongkan.',
        folder: 'branding/logo-dark',
        accept: 'image/png,image/jpeg,image/webp,image/svg+xml',
        maxMB: 2,
        minW: 200,
        minH: 64,
    },
    {
        key: 'favicon_url',
        label: 'Favicon',
        hint: 'Ikon tab browser. PNG/SVG 32×32 atau 64×64, maks 512 KB.',
        folder: 'branding/favicon',
        accept: 'image/png,image/svg+xml,image/webp',
        maxMB: 0.5,
        minW: 32,
        minH: 32,
    },
    {
        key: 'apple_touch_icon_url',
        label: 'Apple Touch Icon',
        hint: 'Ikon saat situs disimpan di home screen iOS. PNG 180×180, maks 1 MB.',
        folder: 'branding/apple-touch',
        accept: 'image/png,image/webp',
        maxMB: 1,
        minW: 180,
        minH: 180,
    },
    {
        key: 'og_image_url',
        label: 'OG Image (Preview Share)',
        hint: 'Gambar saat tautan dibagikan (WhatsApp/media sosial). JPG/PNG 1200×630, maks 2 MB.',
        folder: 'branding/og',
        accept: 'image/jpeg,image/png,image/webp',
        maxMB: 2,
        minW: 1200,
        minH: 630,
    },
    {
        key: 'watermark_url',
        label: 'Watermark Galeri',
        hint: 'Logo transparan untuk foto galeri. PNG lebar minimal 200 px, maks 1 MB.',
        folder: 'branding/watermark',
        accept: 'image/png,image/webp,image/svg+xml',
        maxMB: 1,
        minW: 200,
        minH: 40,
    },
];

// ==========================================
// STATE
// ==========================================
let userProfile = null;
let activeAccount = null;
let state = {};
let originalState = {};
let busyKey = null;
let isSaving = false;

export async function init(canvas, profileFromIndex) {
    userProfile = profileFromIndex || null;
    injectStyles();

    if (!userProfile || userProfile.role !== 'super_admin') {
        canvas.innerHTML = `
            <section class="bs-wrap">
                <div class="bs-alert error" role="alert">
                    <b>Akses ditolak.</b> Pengaturan branding hanya dapat diubah oleh <code>super_admin</code>.
                </div>
            </section>`;
        return;
    }

    canvas.innerHTML = renderShell();
    bindEvents(canvas);

    await Promise.all([loadBranding(), loadCloudinaryAccount()]);
    renderState();
}

// ==========================================
// STYLES
// ==========================================
function injectStyles() {
    if (document.getElementById('branding-settings-styles')) return;

    const style = document.createElement('style');
    style.id = 'branding-settings-styles';
    style.textContent = `
        .bs-wrap{max-width:1180px;margin:0 auto;padding:24px;color:#0f172a;font-family:inherit}
        .bs-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;margin-bottom:18px}
        .bs-head h1{margin:0;font-size:1.55rem;display:flex;align-items:center;gap:10px}
        .bs-head h1 i{color:#2563eb}
        .bs-head p{margin:6px 0 0;color:#64748b;max-width:74ch;line-height:1.5}
        .bs-meta-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 14px;font-size:.78rem;color:#475569;white-space:nowrap}
        .bs-alert{border-radius:10px;padding:11px 14px;margin-bottom:14px;font-size:.88rem;line-height:1.5}
        .bs-alert.info{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}
        .bs-alert.error{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
        .bs-alert.success{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0}
        .bs-alert[hidden]{display:none}
        .bs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px}
        .bs-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 6px 20px rgba(15,23,42,.05);display:flex;flex-direction:column;overflow:hidden}
        .bs-preview{height:150px;display:flex;align-items:center;justify-content:center;padding:14px;border-bottom:1px solid #e2e8f0;background:repeating-conic-gradient(#f1f5f9 0% 25%,#fff 0% 50%) 50%/18px 18px}
        .bs-preview img{max-width:100%;max-height:100%;object-fit:contain;background:#fff;border-radius:6px}
        .bs-preview img[hidden]{display:none}
        .bs-empty{color:#94a3b8;font-size:.82rem;text-align:center}
        .bs-body{padding:16px;display:flex;flex-direction:column;gap:10px;flex:1}
        .bs-body h2{margin:0;font-size:1rem}
        .bs-body p.hint{margin:0;color:#64748b;font-size:.8rem;line-height:1.45}
        .bs-url{display:flex;flex-direction:column;gap:4px;font-size:.75rem;color:#475569;font-weight:700}
        .bs-url input{width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;font-weight:400;font-size:.8rem}
        .bs-url input:focus{outline:2px solid #bfdbfe;border-color:#2563eb}
        .bs-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
        .bs-btn{border:1px solid #cbd5e1;background:#fff;color:#334155;padding:8px 12px;border-radius:8px;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:.15s}
        .bs-btn:hover{background:#f8fafc}
        .bs-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff}
        .bs-btn.primary:hover{background:#1d4ed8}
        .bs-btn.danger{color:#b91c1c;border-color:#fecaca;background:#fff5f5}
        .bs-btn:disabled{opacity:.55;cursor:not-allowed}
        .bs-meta{font-size:.7rem;color:#94a3b8;min-height:1em}
        .bs-footer{position:sticky;bottom:0;margin-top:20px;background:#fffffff2;backdrop-filter:blur(6px);border-top:1px solid #e2e8f0;padding:14px 0;display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;align-items:flex-end}
        .bs-alt{max-width:460px;display:flex;flex-direction:column;gap:4px;font-size:.75rem;color:#475569;font-weight:700;margin-right:auto;flex:1}
        .bs-alt input{width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;font-weight:400;font-size:.82rem}
        .bs-code{background:#f1f5f9;padding:2px 5px;border-radius:4px;font-size:.85em}
        @media(max-width:640px){.bs-wrap{padding:14px}.bs-head{flex-direction:column}.bs-meta-box{white-space:normal}.bs-footer{justify-content:stretch}.bs-footer .bs-btn{flex:1;justify-content:center}}
    `;
    document.head.appendChild(style);
}

