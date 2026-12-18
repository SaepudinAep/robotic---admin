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

    await loadBranding();
    await loadCloudinaryAccount();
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

// ==========================================
// RENDER
// ==========================================
function renderShell() {
    return `
        <section class="bs-wrap">
            <header class="bs-head">
                <div>
                    <h1><i class="fa-solid fa-image"></i> Branding &amp; Logo</h1>
                    <p>Kelola aset branding global (logo utama, favicon, ikon, OG image, watermark).
                       File diunggah ke Cloudinary melalui signed upload; perubahan baru tampil di website setelah disimpan.</p>
                </div>
                <div class="bs-meta-box" id="bs-updated">Memuat status...</div>
            </header>

            <div id="bs-alert" class="bs-alert" role="status" aria-live="polite" hidden></div>

            <div class="bs-grid" id="bs-grid">
                ${ASSETS.map(cardHTML).join('')}
            </div>

            <footer class="bs-footer">
                <label class="bs-alt">Teks alternatif logo (alt)
                    <input id="bs-alt" type="text" maxlength="120" placeholder="Robopanda" autocomplete="off">
                </label>
                <button class="bs-btn" id="bs-reload" type="button">
                    <i class="fa-solid fa-rotate-right"></i> Muat Ulang
                </button>
                <button class="bs-btn primary" id="bs-save" type="button">
                    <i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan
                </button>
            </footer>
        </section>`;
}

function cardHTML(asset) {
    return `
        <article class="bs-card" data-key="${asset.key}">
            <div class="bs-preview">
                <img data-preview alt="" hidden>
                <span class="bs-empty" data-empty>Belum ada</span>
            </div>
            <div class="bs-body">
                <h2>${asset.label}</h2>
                <p class="hint">${asset.hint}</p>
                <label class="bs-url">URL publik
                    <input data-url type="url" inputmode="url" placeholder="https://..." autocomplete="off">
                </label>
                <div class="bs-actions">
                    <button class="bs-btn" type="button" data-action="pick">
                        <i class="fa-solid fa-upload"></i> Upload
                    </button>
                    <button class="bs-btn" type="button" data-action="copy">
                        <i class="fa-solid fa-copy"></i> Salin
                    </button>
                    <button class="bs-btn danger" type="button" data-action="clear">
                        <i class="fa-solid fa-trash"></i> Hapus
                    </button>
                </div>
                <p class="bs-meta" data-meta></p>
                <input type="file" accept="${asset.accept}" data-file hidden>
            </div>
        </article>`;
}

function renderState() {
    ASSETS.forEach(asset => {
        const card = document.querySelector(`.bs-card[data-key="${asset.key}"]`);
        if (!card) return;

        const url = String(state[asset.key] || '').trim();
        const img = card.querySelector('[data-preview]');
        const empty = card.querySelector('[data-empty]');
        const input = card.querySelector('[data-url]');
        const meta = card.querySelector('[data-meta]');

        if (img) {
            if (url) {
                img.src = url;
                img.hidden = false;
            } else {
                img.removeAttribute('src');
                img.hidden = true;
            }
        }
        if (empty) empty.hidden = Boolean(url);
        if (input) input.value = url;
        if (meta) {
            meta.textContent = busyKey === asset.key
                ? 'Mengunggah...'
                : (url ? 'Tersimpan sebagai URL publik.' : 'Belum ada file.');
        }

        card.querySelectorAll('button').forEach(btn => {
            btn.disabled = isSaving || (busyKey === asset.key);
        });
        const fileInput = card.querySelector('[data-file]');
        if (fileInput) fileInput.disabled = isSaving || !activeAccount;
    });

    const altInput = document.getElementById('bs-alt');
    if (altInput) altInput.value = state.logo_alt || 'Robopanda';

    const metaBox = document.getElementById('bs-updated');
    if (metaBox) {
        const accountLabel = activeAccount
            ? `Akun upload: ${activeAccount.display_name} (${activeAccount.cloud_name})`
            : 'Akun upload: tidak ada akun Cloudinary aktif';
        const updatedLabel = state.updated_at
            ? `Terakhir disimpan: ${formatDate(state.updated_at)}`
            : 'Belum pernah disimpan';
        metaBox.textContent = `${updatedLabel} · ${accountLabel}`;
    }

    const saveBtn = document.getElementById('bs-save');
    if (saveBtn) {
        saveBtn.disabled = isSaving || !tableReady || !isDirty();
        saveBtn.title = tableReady ? '' : 'Jalankan migrasi site_branding terlebih dahulu.';
    }
    const reloadBtn = document.getElementById('bs-reload');
    if (reloadBtn) reloadBtn.disabled = isSaving;
}

let tableReady = false;

// ==========================================
// DATA
// ==========================================
function normalizeRow(row) {
    const base = {
        logo_url: '',
        logo_dark_url: '',
        favicon_url: '',
        apple_touch_icon_url: '',
        og_image_url: '',
        watermark_url: '',
        logo_alt: 'Robopanda',
        updated_at: null,
    };
    const merged = { ...base, ...(row || {}) };
    Object.keys(base).forEach(key => {
        if (key !== 'updated_at' && merged[key] == null) merged[key] = '';
    });
    merged.logo_alt = String(merged.logo_alt || '').trim() || 'Robopanda';
    return merged;
}

async function loadBranding() {
    try {
        const { data, error } = await supabase
            .from('site_branding')
            .select('logo_url, logo_dark_url, favicon_url, apple_touch_icon_url, og_image_url, watermark_url, logo_alt, updated_at')
            .eq('id', true)
            .maybeSingle();
        if (error) throw error;

        state = normalizeRow(data);
        originalState = normalizeRow(data);
        tableReady = true;
        clearAlert();
    } catch (error) {
        tableReady = false;
        state = normalizeRow(null);
        originalState = normalizeRow(null);
        showAlert('error',
            'Tabel site_branding belum tersedia atau tidak dapat dibaca. Jalankan migrasi ' +
            'migrations/2026-12-18-site-branding.sql di staging, lalu muat ulang. Detail: ' + (error?.message || error));
    }
}

async function loadCloudinaryAccount() {
    try {
        const { data, error } = await supabase
            .from('cloudinary_accounts')
            .select('id, display_name, cloud_name')
            .eq('is_active', true)
            .maybeSingle();
        if (error) throw error;
        activeAccount = data || null;
        if (!activeAccount && tableReady) {
            showAlert('info',
                'Belum ada akun Cloudinary aktif. Upload dinonaktifkan, tetapi Anda masih bisa mengisi URL manual dan menyimpannya.');
        }
    } catch (error) {
        activeAccount = null;
        if (tableReady) {
            showAlert('info',
                'Akun Cloudinary tidak dapat dimuat. Upload dinonaktifkan; isi URL manual bila perlu. Detail: ' +
                (error?.message || error));
        }
    }
}

// ==========================================
// UTIL
// ==========================================
function getPublicState() {
    return {
        logo_url: state.logo_url || null,
        logo_dark_url: state.logo_dark_url || null,
        favicon_url: state.favicon_url || null,
        apple_touch_icon_url: state.apple_touch_icon_url || null,
        og_image_url: state.og_image_url || null,
        watermark_url: state.watermark_url || null,
        logo_alt: (state.logo_alt || '').trim() || 'Robopanda',
    };
}

function isDirty() {
    const current = getPublicState();
    const original = {
        logo_url: originalState.logo_url || null,
        logo_dark_url: originalState.logo_dark_url || null,
        favicon_url: originalState.favicon_url || null,
        apple_touch_icon_url: originalState.apple_touch_icon_url || null,
        og_image_url: originalState.og_image_url || null,
        watermark_url: originalState.watermark_url || null,
        logo_alt: (originalState.logo_alt || '').trim() || 'Robopanda',
    };
    return JSON.stringify(current) !== JSON.stringify(original);
}

function showAlert(type, message) {
    const box = document.getElementById('bs-alert');
    if (!box) return;
    box.className = `bs-alert ${type}`;
    box.textContent = message;
    box.hidden = false;
}

function clearAlert() {
    const box = document.getElementById('bs-alert');
    if (!box) return;
    box.hidden = true;
    box.textContent = '';
}

function formatDate(value) {
    try {
        return new Date(value).toLocaleString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
        });
    } catch (error) {
        return String(value);
    }
}

function setBusy(key, busy) {
    busyKey = busy ? key : null;
    renderState();
}

// ==========================================
// EVENTS
// ==========================================
function bindEvents(canvas) {
    const grid = canvas.querySelector('#bs-grid');
    if (!grid) return;

    grid.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const card = button.closest('.bs-card');
        const key = card?.dataset.key;
        if (!key) return;

        if (button.dataset.action === 'pick') {
            card.querySelector('[data-file]')?.click();
        } else if (button.dataset.action === 'copy') {
            copyUrl(card);
        } else if (button.dataset.action === 'clear') {
            clearAsset(key);
        }
    });

    grid.addEventListener('change', (event) => {
        const input = event.target.closest('input[type="file"][data-file]');
        if (!input) return;

        const card = input.closest('.bs-card');
        const key = card?.dataset.key;
        const file = input.files?.[0];
        input.value = '';

        if (key && file) handleFile(key, file);
    });

    grid.addEventListener('input', (event) => {
        const input = event.target.closest('input[data-url]');
        if (!input) return;

        const key = input.closest('.bs-card')?.dataset.key;
        if (!key) return;

        state[key] = input.value.trim();
        updatePreview(key);
        syncSaveButton();
    });

    const altInput = document.getElementById('bs-alt');
    if (altInput) {
        altInput.addEventListener('input', (event) => {
            state.logo_alt = event.target.value;
            syncSaveButton();
        });
    }

    document.getElementById('bs-save')?.addEventListener('click', saveBranding);
    document.getElementById('bs-reload')?.addEventListener('click', reloadAll);
}

async function handleFile(key, file) {
    const asset = ASSETS.find(item => item.key === key);
    if (!asset) return;

    if (!activeAccount) {
        showAlert('error', 'Upload membutuhkan akun Cloudinary aktif. Aktifkan akun di menu Cloudinary Manager atau isi URL manual.');
        return;
    }

    try {
        validateFile(asset, file);

        const dims = await readImageDimensions(file).catch(() => null);
        if (dims && dims.width && dims.height) {
            if (dims.width < asset.minW || dims.height < asset.minH) {
                throw new Error(
                    `Dimensi ${dims.width}×${dims.height} terlalu kecil. Minimal ${asset.minW}×${asset.minH} px untuk ${asset.label}.`
                );
            }
        }

        setBusy(key, true);
        showAlert('info', `Mengunggah ${asset.label} ke Cloudinary...`);

        const url = await uploadToCloudinary(asset, file);

        state[key] = url;
        setBusy(key, false);
        updatePreview(key);
        syncSaveButton();
        showAlert('success', `${asset.label} berhasil diunggah. Klik "Simpan Perubahan" untuk menerapkan.`);
    } catch (error) {
        setBusy(key, false);
        showAlert('error', error?.message || String(error));
    }
}

function validateFile(asset, file) {
    if (!file.type || !file.type.startsWith('image/')) {
        throw new Error('File harus berupa gambar (PNG/JPG/WebP/SVG).');
    }

    const allowed = asset.accept.split(',').map(value => value.trim()).filter(Boolean);
    if (allowed.length && !allowed.includes(file.type)) {
        throw new Error(`Tipe file ${file.type} tidak diizinkan untuk ${asset.label}.`);
    }

    const maxBytes = asset.maxMB * 1024 * 1024;
    if (file.size > maxBytes) {
        throw new Error(
            `Ukuran ${(file.size / 1024 / 1024).toFixed(2)} MB melebihi batas ${asset.maxMB} MB.`
        );
    }
}

function readImageDimensions(file) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            const dimensions = { width: image.naturalWidth, height: image.naturalHeight };
            URL.revokeObjectURL(objectUrl);
            resolve(dimensions);
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Gambar tidak dapat dibaca.'));
        };
        image.src = objectUrl;
    });
}

// ==========================================
// UPLOAD & SIMPAN
// ==========================================
async function uploadToCloudinary(asset, file) {
    const { data, error } = await supabase.functions.invoke('cloudinary-sign', {
        body: {
            account_id: activeAccount.id,
            action: 'get_signature',
            params: { folder: asset.folder },
        },
    });

    if (error) throw new Error(await functionErrorMessage(error));
    if (!data?.signature || !data?.api_key || !data?.timestamp || !data?.cloud_name) {
        throw new Error('Respons tanda tangan Cloudinary tidak lengkap.');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', data.api_key);
    formData.append('timestamp', data.timestamp);
    formData.append('signature', data.signature);
    formData.append('folder', asset.folder);

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${data.cloud_name}/image/upload`,
        { method: 'POST', body: formData }
    );

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload?.error) {
        throw new Error(payload?.error?.message || `Upload gagal (HTTP ${response.status}).`);
    }
    if (!payload.secure_url) {
        throw new Error('Cloudinary tidak mengembalikan secure_url.');
    }

    return payload.secure_url;
}

async function functionErrorMessage(error) {
    try {
        const body = await error?.context?.json();
        if (body?.error) return body.error;
    } catch (ignored) {
        // context bukan JSON / sudah terpakai
    }
    return error?.message || 'Fungsi cloudinary-sign gagal.';
}

function assertValidUrl(value, label) {
    if (!value) return;
    try {
        const parsed = new URL(value);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('protocol');
    } catch (error) {
        throw new Error(`URL ${label} tidak valid (harus http/https).`);
    }
}

async function saveBranding() {
    if (!tableReady) {
        showAlert('error', 'Tabel site_branding belum tersedia. Jalankan migrasi migrations/2026-12-18-site-branding.sql di staging.');
        return;
    }
    if (isSaving) return;

    try {
        const payload = getPublicState();
        ASSETS.forEach(asset => assertValidUrl(payload[asset.key], asset.label));

        isSaving = true;
        renderState();
        showAlert('info', 'Menyimpan pengaturan branding...');

        const { data, error } = await supabase
            .from('site_branding')
            .update(payload)
            .eq('id', true)
            .select('logo_url, logo_dark_url, favicon_url, apple_touch_icon_url, og_image_url, watermark_url, logo_alt, updated_at')
            .maybeSingle();

        if (error) throw error;
        if (!data) {
            throw new Error('Baris site_branding belum ada. Jalankan seed pada migrasi 2026-12-18-site-branding.sql.');
        }

        state = normalizeRow(data);
        originalState = normalizeRow(data);
        showAlert('success', 'Pengaturan branding berhasil disimpan.');
    } catch (error) {
        const code = error?.code || '';
        const hint = (code === '42P01' || code === 'PGRST205')
            ? ' Tabel site_branding belum ada — jalankan migrasi staging terlebih dahulu.'
            : '';
        showAlert('error', 'Gagal menyimpan: ' + (error?.message || String(error)) + hint);
    } finally {
        isSaving = false;
        renderState();
    }
}

async function reloadAll() {
    showAlert('info', 'Memuat ulang data...');
    await Promise.all([loadBranding(), loadCloudinaryAccount()]);
    renderState();

    if (tableReady) {
        showAlert('success', 'Data branding dimuat ulang.');
    }
}

function clearAsset(key) {
    const asset = ASSETS.find(item => item.key === key);
    if (!asset) return;

    if (!window.confirm(`Hapus ${asset.label}? Perubahan baru berlaku setelah "Simpan Perubahan".`)) return;

    state[key] = '';
    updatePreview(key);
    syncSaveButton();
    showAlert('info', `${asset.label} dikosongkan. Klik "Simpan Perubahan" untuk menerapkan.`);
}

async function copyUrl(card) {
    const value = card?.querySelector('[data-url]')?.value?.trim();
    if (!value) {
        showAlert('info', 'URL masih kosong.');
        return;
    }

    try {
        await navigator.clipboard.writeText(value);
        showAlert('success', 'URL disalin ke clipboard.');
    } catch (error) {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            showAlert('success', 'URL disalin ke clipboard.');
        } catch (copyError) {
            showAlert('error', 'Gagal menyalin URL. Salin manual dari kolom input.');
        } finally {
            textarea.remove();
        }
    }
}

function updatePreview(key) {
    const card = document.querySelector(`.bs-card[data-key="${key}"]`);
    if (!card) return;

    const url = String(state[key] || '').trim();
    const image = card.querySelector('[data-preview]');
    const empty = card.querySelector('[data-empty]');
    const meta = card.querySelector('[data-meta]');

    if (image) {
        if (url) {
            image.src = url;
            image.hidden = false;
        } else {
            image.removeAttribute('src');
            image.hidden = true;
        }
    }
    if (empty) empty.hidden = Boolean(url);
    if (meta) {
        meta.textContent = url
            ? 'Perubahan belum disimpan (klik "Simpan Perubahan").'
            : 'Belum ada file.';
    }
}

function syncSaveButton() {
    const saveBtn = document.getElementById('bs-save');
    if (!saveBtn) return;
    saveBtn.disabled = isSaving || !tableReady || !isDirty();
    saveBtn.title = tableReady ? '' : 'Jalankan migrasi site_branding terlebih dahulu.';
}






