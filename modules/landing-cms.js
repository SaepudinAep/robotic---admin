import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
import { supabaseUrl, supabaseKey } from '../assets/js/config.js';

const supabase = createClient(supabaseUrl, supabaseKey);

const resources = {
    programs: {
        label: 'Program',
        table: 'landing_programs',
        titleField: 'name',
        sortField: 'order_index',
        searchFields: ['name', 'age_range', 'description'],
        published: true,
        fields: [
            { key: 'name', label: 'Nama program', type: 'text', required: true },
            { key: 'level_id', label: 'Level', type: 'level', nullable: true },
            { key: 'age_range', label: 'Rentang usia', type: 'text', nullable: true },
            { key: 'description', label: 'Deskripsi', type: 'textarea', nullable: true },
            { key: 'highlights', label: 'Highlight (satu per baris)', type: 'array' },
            { key: 'emoji', label: 'Emoji', type: 'text', nullable: true },
            { key: 'order_index', label: 'Urutan', type: 'number', defaultValue: 0 },
            { key: 'is_published', label: 'Terbitkan', type: 'checkbox' },
        ],
        columns: [
            { key: 'name', label: 'Program' },
            { key: 'age_range', label: 'Usia' },
            { key: 'order_index', label: 'Urutan' },
            { key: 'is_published', label: 'Status', type: 'published' },
        ],
    },
    heroSlides: {
        label: 'Slideshow Hero',
        table: 'landing_hero_slides',
        titleField: 'caption',
        sortField: 'order_index',
        searchFields: ['alt_text', 'caption', 'image_url'],
        published: true,
        fields: [
            { key: 'image_url', label: 'Foto slideshow', type: 'image', required: true },
            { key: 'crop_x', label: 'Fokus horizontal', type: 'range', defaultValue: 50, min: 0, max: 100, suffix: '%', hint: '0% kiri · 100% kanan' },
            { key: 'crop_y', label: 'Fokus vertikal', type: 'range', defaultValue: 50, min: 0, max: 100, suffix: '%', hint: '0% atas · 100% bawah' },
            { key: 'crop_zoom', label: 'Zoom crop', type: 'range', defaultValue: 100, min: 100, max: 250, suffix: '%', wide: true, hint: 'Perbesar foto untuk mengatur area yang terlihat.' },
            { key: 'alt_text', label: 'Teks alternatif', type: 'text', required: true },
            { key: 'caption', label: 'Caption (opsional)', type: 'text', nullable: true },
            { key: 'order_index', label: 'Urutan', type: 'number', defaultValue: 0, min: 0 },
            { key: 'consent_obtained', label: 'Izin publikasi foto sudah diperoleh', type: 'checkbox' },
            { key: 'is_published', label: 'Terbitkan', type: 'checkbox' },
        ],
        columns: [
            { key: 'image_url', label: 'Foto', type: 'image' },
            { key: 'alt_text', label: 'Teks alternatif' },
            { key: 'caption', label: 'Caption' },
            { key: 'order_index', label: 'Urutan' },
            { key: 'is_published', label: 'Status', type: 'published' },
        ],
    },
    faqs: {
        label: 'FAQ',
        table: 'landing_faqs',
        titleField: 'question',
        sortField: 'order_index',
        searchFields: ['question', 'answer'],
        published: true,
        fields: [
            { key: 'question', label: 'Pertanyaan', type: 'text', required: true },
            { key: 'answer', label: 'Jawaban', type: 'textarea', required: true },
            { key: 'order_index', label: 'Urutan', type: 'number', defaultValue: 0 },
            { key: 'is_published', label: 'Terbitkan', type: 'checkbox' },
        ],
        columns: [
            { key: 'question', label: 'Pertanyaan' },
            { key: 'answer', label: 'Jawaban' },
            { key: 'order_index', label: 'Urutan' },
            { key: 'is_published', label: 'Status', type: 'published' },
        ],
    },
    testimonials: {
        label: 'Testimoni',
        table: 'landing_testimonials',
        titleField: 'author_name',
        sortField: 'order_index',
        searchFields: ['quote', 'author_name', 'author_role'],
        published: true,
        fields: [
            { key: 'quote', label: 'Testimoni', type: 'textarea', required: true },
            { key: 'author_name', label: 'Nama', type: 'text', required: true },
            { key: 'author_role', label: 'Keterangan', type: 'text', nullable: true },
            { key: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, max: 5, nullable: true },
            { key: 'avatar_url', label: 'Avatar (Upload / URL)', type: 'image', nullable: true },
            { key: 'is_minor', label: 'Penulis masih di bawah umur', type: 'checkbox' },
            { key: 'consent_obtained', label: 'Persetujuan publikasi sudah diperoleh', type: 'checkbox' },
            { key: 'order_index', label: 'Urutan', type: 'number', defaultValue: 0 },
            { key: 'is_published', label: 'Terbitkan', type: 'checkbox' },
        ],
        columns: [
            { key: 'author_name', label: 'Nama' },
            { key: 'author_role', label: 'Keterangan' },
            { key: 'rating', label: 'Rating' },
            { key: 'is_published', label: 'Status', type: 'published' },
        ],
    },
    partners: {
        label: 'Partner',
        table: 'landing_partners',
        titleField: 'name',
        sortField: 'order_index',
        searchFields: ['name', 'website_url'],
        published: true,
        fields: [
            { key: 'name', label: 'Nama partner', type: 'text', required: true },
            { key: 'logo_url', label: 'Logo (Upload / URL)', type: 'image', nullable: true },
            { key: 'website_url', label: 'URL website', type: 'url', nullable: true },
            { key: 'order_index', label: 'Urutan', type: 'number', defaultValue: 0 },
            { key: 'is_published', label: 'Terbitkan', type: 'checkbox' },
        ],
        columns: [
            { key: 'name', label: 'Partner' },
            { key: 'website_url', label: 'Website' },
            { key: 'order_index', label: 'Urutan' },
            { key: 'is_published', label: 'Status', type: 'published' },
        ],
    },
    settings: {
        label: 'Pengaturan',
        table: 'landing_settings',
        titleField: 'key',
        sortField: 'key',
        searchFields: ['key', 'value'],
        fields: [
            { key: 'key', label: 'Kunci', type: 'text', required: true },
            { key: 'value', label: 'Nilai', type: 'textarea', nullable: true },
            { key: 'is_public', label: 'Tampilkan ke publik', type: 'checkbox' },
        ],
        columns: [
            { key: 'key', label: 'Kunci' },
            { key: 'value', label: 'Nilai' },
            { key: 'is_public', label: 'Status', type: 'public' },
        ],
    },
};

let activeResource = 'programs';
let currentRows = [];
let levels = [];
let userProfile = null;
let cloudinaryAccount = null;
let cloudinaryAccountError = '';
let heroSourceItems = [];
let heroSourceRequestId = 0;

const heroSourceLabels = {
    schoolGallery: 'Galeri Sekolah',
    privateGallery: 'Galeri Private',
    roboticMaterials: 'Materi Robotic',
    privateMaterials: 'Materi Private',
};

export async function init(canvas, profile = null) {
    userProfile = profile;

    if (userProfile?.role !== 'super_admin') {
        canvas.innerHTML = '<section class="lcms-panel"><h2>Akses ditolak</h2><p>CMS landing page hanya dapat dikelola oleh super admin.</p></section>';
        return;
    }

    injectStyles();
    canvas.innerHTML = `
        <section class="lcms">
            <header class="lcms-header">
                <div class="lcms-title-wrap">
                    <div class="lcms-title-icon" aria-hidden="true">
                        <i class="fa-solid fa-laptop-code"></i>
                    </div>
                    <div>
                        <h1>CMS Landing Page</h1>
                        <p>Kelola konten website. Perubahan berstatus draft tidak tampil di landing page.</p>
                    </div>
                </div>
                <div class="lcms-header-actions">
                    <div class="lcms-source-actions" id="lcms-source-actions" hidden>
                        <button class="lcms-secondary" id="lcms-pick-photos" type="button">
                            <i class="fa-regular fa-images" aria-hidden="true"></i>
                            <span>Pilih foto</span>
                        </button>
                    </div>
                    <button class="lcms-primary" id="lcms-add" type="button">
                        <i class="fa-solid fa-plus" aria-hidden="true"></i>
                        <span id="lcms-add-label">Tambah konten</span>
                    </button>
                </div>
            </header>
            <nav class="lcms-tabs" id="lcms-tabs" aria-label="Jenis konten"></nav>
            <div class="lcms-toolbar">
                <label class="lcms-search">
                    <i class="fa-solid fa-magnifying-glass lcms-search-icon" aria-hidden="true"></i>
                    <span class="sr-only">Cari konten</span>
                    <input id="lcms-search" type="search" placeholder="Cari konten...">
                </label>
                <p id="lcms-message" class="lcms-message" role="status" aria-live="polite"></p>
            </div>
            <div id="lcms-content" class="lcms-content"></div>
        </section>
        <dialog id="lcms-dialog" class="lcms-dialog">
            <form id="lcms-form">
                <div class="lcms-dialog-header">
                    <h2 id="lcms-dialog-title"></h2>
                    <button id="lcms-close" class="lcms-icon-button" type="button" aria-label="Tutup">×</button>
                </div>
                <div id="lcms-fields" class="lcms-fields"></div>
                <p id="lcms-form-message" class="lcms-form-message" role="alert"></p>
                <div class="lcms-dialog-actions">
                    <button id="lcms-cancel" class="lcms-secondary" type="button">Batal</button>
                    <button id="lcms-save" class="lcms-primary" type="submit">Simpan</button>
                </div>
            </form>
        </dialog>
        <dialog id="lcms-source-dialog" class="lcms-dialog lcms-source-dialog">
            <section class="lcms-source-picker" aria-labelledby="lcms-source-title">
                <header class="lcms-dialog-header">
                    <div>
                        <h2 id="lcms-source-title">Pilih foto</h2>
                        <p id="lcms-source-help" class="lcms-source-help"></p>
                    </div>
                    <button id="lcms-source-close" class="lcms-icon-button" type="button" aria-label="Tutup">×</button>
                </header>
                <p class="lcms-source-privacy">
                    <i class="fa-solid fa-shield-heart" aria-hidden="true"></i>
                    <span>Foto Sekolah maupun Private hanya masuk sebagai draft. Pastikan izin penggunaan website tersedia sebelum menerbitkannya.</span>
                </p>
                <label class="lcms-source-select">
                    <span>Sumber foto</span>
                    <select id="lcms-source-select">
                        <optgroup label="Sekolah">
                            <option value="schoolGallery">Galeri Sekolah</option>
                            <option value="roboticMaterials">Materi Robotic</option>
                        </optgroup>
                        <optgroup label="Private">
                            <option value="privateGallery">Galeri Private</option>
                            <option value="privateMaterials">Materi Private</option>
                        </optgroup>
                    </select>
                </label>
                <label class="lcms-source-search">
                    <span class="sr-only">Cari foto</span>
                    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                    <input id="lcms-source-search-input" type="search" placeholder="Cari berdasarkan judul atau keterangan...">
                </label>
                <div class="lcms-source-status">
                    <p id="lcms-source-message" class="lcms-source-message" role="status" aria-live="polite"></p>
                    <span id="lcms-source-count" class="lcms-source-count"></span>
                </div>
                <div id="lcms-source-list" class="lcms-source-list"></div>
            </section>
        </dialog>
    `;

    renderTabs();
    document.getElementById('lcms-add').addEventListener('click', () => openForm());
    document.getElementById('lcms-pick-photos').addEventListener('click', () => openHeroSourcePicker());
    document.getElementById('lcms-source-select').addEventListener('change', event => {
        loadHeroSourceItems(event.currentTarget.value);
    });
    document.getElementById('lcms-search').addEventListener('input', renderRows);
    document.getElementById('lcms-source-search-input').addEventListener('input', renderHeroSourceItems);
    document.getElementById('lcms-close').addEventListener('click', closeForm);
    document.getElementById('lcms-cancel').addEventListener('click', closeForm);
    document.getElementById('lcms-source-close').addEventListener('click', closeHeroSourcePicker);
    document.getElementById('lcms-source-dialog').addEventListener('click', event => {
        if (event.target === event.currentTarget) closeHeroSourcePicker();
    });
    document.getElementById('lcms-dialog').addEventListener('click', event => {
        if (event.target === event.currentTarget) closeForm();
    });
    document.getElementById('lcms-form').addEventListener('submit', saveForm);

    const { data: levelRows, error } = await supabase
        .from('levels')
        .select('id, kode')
        .order('kode');
    if (error) {
        console.error('CMS level load failed:', error);
        showMessage(`Level tidak dapat dimuat: ${error.message}`, 'error');
    } else {
        levels = levelRows || [];
    }

    await loadCloudinaryAccount();
    await loadRows();
}

function injectStyles() {
    if (document.getElementById('landing-cms-styles')) return;
    const style = document.createElement('style');
    style.id = 'landing-cms-styles';
    style.textContent = `
        .lcms{max-width:1280px;margin:0 auto;padding:24px;color:#0f172a;font-family:inherit}
        .lcms-header,.lcms-toolbar,.lcms-dialog-header,.lcms-dialog-actions{display:flex;align-items:center;justify-content:space-between;gap:14px}
        .lcms-header{margin-bottom:20px;padding:18px 22px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 1px 3px #0f172a08}
        .lcms-title-wrap{display:flex;align-items:center;gap:14px}
        .lcms-title-icon{width:44px;height:44px;border-radius:12px;background:#eff6ff;color:#2563eb;display:grid;place-items:center;font-size:1.15rem;flex-shrink:0}
        .lcms-header h1{margin:0;font-size:1.35rem;letter-spacing:-.01em}.lcms-header p{margin:4px 0 0;color:#64748b;font-size:.9rem}
        .lcms-header-actions,.lcms-source-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
        .lcms-source-actions[hidden]{display:none}
        .lcms-header-actions button{display:inline-flex;align-items:center;justify-content:center;gap:8px}
        .lcms-tabs{display:flex;gap:6px;overflow-x:auto;padding:6px;background:#f1f5f9;border-radius:12px;margin-bottom:16px}
        .lcms-tab{border:0;border-radius:8px;background:transparent;padding:9px 14px;color:#475569;font:inherit;font-size:.9rem;font-weight:600;white-space:nowrap;cursor:pointer;transition:color .15s,background-color .15s,box-shadow .15s}
        .lcms-tab:hover{color:#0f172a;background:#ffffff80}
        .lcms-tab.active{color:#2563eb;background:#fff;box-shadow:0 1px 3px #0f172a14}
        .lcms-toolbar{margin-bottom:14px}.lcms-search{position:relative;flex:1;max-width:420px}
        .lcms-search-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#94a3b8;font-size:.9rem;pointer-events:none}
        .lcms-search input{width:100%;padding:10px 12px 10px 38px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;background:#fff;transition:border-color .15s,box-shadow .15s}
        .lcms-search input:focus,.lcms-field input:not([type=checkbox]):focus,.lcms-field textarea:focus,.lcms-field select:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px #dbeafe}
        .lcms-message{margin:0;color:#64748b;font-size:.9rem}.lcms-message.error,.lcms-form-message{color:#b91c1c}
        .lcms-content{overflow:auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;box-shadow:0 1px 3px #0f172a0a}
        .lcms-table{width:100%;border-collapse:collapse;min-width:680px}.lcms-table th,.lcms-table td{padding:12px 14px;text-align:left;border-bottom:1px solid #e2e8f0;vertical-align:middle}
        .lcms-table th{position:sticky;top:0;z-index:1;background:#f8fafc;color:#475569;font-size:.82rem;text-transform:uppercase;letter-spacing:.03em}
        .lcms-table tbody tr:hover td{background:#f8fafc}
        .lcms-table tbody tr:last-child td{border-bottom:0}
        .lcms-table td{max-width:360px;overflow-wrap:anywhere}
        .lcms-status{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:#f1f5f9;color:#475569;font-size:.78rem;font-weight:700}
        .lcms-status.live{background:#dcfce7;color:#166534}.lcms-row-actions{display:flex;gap:8px}
        .lcms-row-actions button,.lcms-secondary,.lcms-primary,.lcms-icon-button{border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;background:#fff;color:#334155;font:inherit;font-weight:600;cursor:pointer;transition:background-color .15s,border-color .15s,color .15s,opacity .15s}
        .lcms-row-actions button:hover,.lcms-secondary:hover,.lcms-icon-button:hover{background:#f8fafc;border-color:#94a3b8}
        .lcms-primary{border-color:#2563eb;background:#2563eb;color:#fff}.lcms-primary:hover{background:#1d4ed8;border-color:#1d4ed8}
        .lcms-primary:disabled,.lcms-secondary:disabled{opacity:.6;cursor:not-allowed}
        .lcms-row-actions .delete{color:#b91c1c}.lcms-row-actions .delete:hover{background:#fef2f2;border-color:#fecaca}
        .lcms-empty,.lcms-panel{padding:36px 28px;color:#64748b;text-align:center}.lcms-panel{margin:24px;background:#fff;border:1px solid #e2e8f0;border-radius:12px}
        .lcms-dialog{width:min(680px,calc(100vw - 28px));max-height:90vh;padding:0;border:0;border-radius:14px;box-shadow:0 24px 70px #0f172a40;overflow:hidden}
        .lcms-source-dialog{width:min(920px,calc(100vw - 28px))}
        .lcms-dialog::backdrop{background:#0f172a80;backdrop-filter:blur(2px)}
        .lcms-dialog form{display:flex;flex-direction:column;max-height:90vh;padding:22px}
        .lcms-source-picker{display:flex;height:82vh;max-height:90vh;flex-direction:column;padding:22px}
        .lcms-dialog-header{margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid #e2e8f0;flex-shrink:0}.lcms-dialog-header h2{margin:0;font-size:1.2rem}
        .lcms-source-help{margin:5px 0 0;color:#64748b;font-size:.84rem;font-weight:400;line-height:1.45}
        .lcms-source-privacy{display:flex;align-items:flex-start;gap:9px;margin:0 0 14px;padding:11px 13px;border:1px solid #bfdbfe;border-radius:9px;background:#eff6ff;color:#1e40af;font-size:.84rem;line-height:1.45}
        .lcms-source-privacy i{margin-top:2px;flex:0 0 auto}
        .lcms-source-select{display:flex;align-items:center;gap:12px;margin:0 0 12px;color:#334155;font-size:.86rem;font-weight:600}
        .lcms-source-select select{width:min(100%,360px);padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#0f172a;font:inherit}
        .lcms-source-select select:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px #dbeafe}
        .lcms-source-search{position:relative;display:block}
        .lcms-source-search i{position:absolute;top:50%;left:13px;transform:translateY(-50%);color:#94a3b8;pointer-events:none}
        .lcms-source-search input{width:100%;padding:10px 12px 10px 38px;border:1px solid #cbd5e1;border-radius:8px;font:inherit}
        .lcms-source-search input:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px #dbeafe}
        .lcms-source-status{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:34px}
        .lcms-source-message{margin:8px 0;color:#475569;font-size:.86rem}
        .lcms-source-message.error{color:#b91c1c}
        .lcms-source-count{color:#64748b;font-size:.78rem;white-space:nowrap}
        .lcms-source-list{display:grid;min-height:0;flex:1;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));align-content:start;gap:14px;overflow:auto;padding:2px}
        .lcms-source-card{display:flex;min-width:0;flex-direction:column;gap:9px;padding:11px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;box-shadow:0 1px 3px #0f172a0a;transition:border-color .15s,box-shadow .15s}
        .lcms-source-card:hover{border-color:#93c5fd;box-shadow:0 5px 16px #0f172a12}
        .lcms-source-card img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px;background:#f1f5f9}
        .lcms-source-card strong{display:-webkit-box;overflow:hidden;font-size:.86rem;line-height:1.35;-webkit-box-orient:vertical;-webkit-line-clamp:2}
        .lcms-source-card small{display:-webkit-box;min-height:2.4em;overflow:hidden;color:#64748b;font-size:.76rem;line-height:1.35;-webkit-box-orient:vertical;-webkit-line-clamp:2}
        .lcms-source-card button{justify-content:center;margin-top:auto}
        .lcms-source-card button i{margin-right:6px}
        .lcms-source-card .lcms-source-selected{border-color:#bbf7d0;background:#f0fdf4;color:#166534}
        .lcms button:focus-visible,.lcms-source-picker button:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}
        .lcms-icon-button{padding:2px 10px;font-size:1.5rem;line-height:1.2}.lcms-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;overflow-y:auto;padding-right:4px}
        .lcms-field{display:flex;flex-direction:column;gap:6px;color:#334155;font-size:.9rem;font-weight:600}.lcms-field.wide{grid-column:1/-1}
        .lcms-field input:not([type=checkbox]),.lcms-field textarea,.lcms-field select{box-sizing:border-box;width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;transition:border-color .15s,box-shadow .15s}
        .lcms-field input[type=range]{padding:0;border:0;background:transparent;accent-color:#2563eb}
        .lcms-range-output{color:#2563eb;font-size:.82rem;font-weight:700}
        .lcms-field textarea{min-height:96px;resize:vertical}.lcms-field.checkbox{flex-direction:row;align-items:center;gap:10px;padding:6px 0;cursor:pointer}.lcms-field.checkbox input{width:18px;height:18px;accent-color:#2563eb;cursor:pointer}
        .lcms-image-preview{width:min(100%,520px);max-height:240px;aspect-ratio:16/9;object-fit:cover;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
        .lcms-image-preview-frame{width:min(100%,520px);max-height:240px;aspect-ratio:2.5/1;overflow:hidden;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
        .lcms-image-preview-frame .lcms-image-preview{display:block;width:100%;height:100%;max-height:none;aspect-ratio:auto;border:0;border-radius:0;transition:object-position .12s,transform .12s}
        .lcms-field-hint{margin:0;color:#64748b;font-size:.8rem;font-weight:400}
        .lcms-form-message{min-height:1.3em;margin:12px 0 8px;flex-shrink:0}.lcms-dialog-actions{justify-content:flex-end;padding-top:12px;border-top:1px solid #e2e8f0;flex-shrink:0}
        .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        @media(max-width:640px){.lcms{padding:14px}.lcms-header{align-items:flex-start;flex-direction:column}.lcms-header-actions{width:100%;align-items:stretch;flex-direction:column}.lcms-source-actions{width:100%;align-items:stretch;flex-direction:column}.lcms-header-actions>button,.lcms-source-actions button{width:100%}.lcms-fields{grid-template-columns:1fr}.lcms-field.wide{grid-column:auto}.lcms-toolbar{align-items:flex-start;flex-direction:column}.lcms-source-picker{height:86vh;padding:16px}.lcms-source-select{align-items:stretch;flex-direction:column;gap:6px}.lcms-source-select select{width:100%;max-width:none}.lcms-source-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.lcms-source-card{padding:8px}.lcms-source-card button{padding:8px 6px;font-size:.78rem}}
        @media(max-width:640px){.lcms-image-preview-frame{aspect-ratio:1.13/1;max-height:none}}
        @media(max-width:360px){.lcms-source-list{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);
}

async function loadCloudinaryAccount() {
    try {
        const { data, error } = await supabase
            .from('cloudinary_accounts')
            .select('id, cloud_name')
            .eq('is_active', true)
            .maybeSingle();
        if (error) throw error;
        cloudinaryAccount = data || null;
        cloudinaryAccountError = '';
    } catch (error) {
        cloudinaryAccount = null;
        cloudinaryAccountError = error.message || 'Terjadi kesalahan jaringan.';
        console.error('CMS Cloudinary account load failed:', error);
    }
}

function renderTabs() {
    const tabs = document.getElementById('lcms-tabs');
    tabs.replaceChildren();
    Object.entries(resources).forEach(([key, resource]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `lcms-tab${key === activeResource ? ' active' : ''}`;
        button.textContent = resource.label;
        button.setAttribute('aria-pressed', String(key === activeResource));
        button.addEventListener('click', async () => {
            activeResource = key;
            renderTabs();
            await loadRows();
        });
        tabs.appendChild(button);
    });
    updateHeroSourceActions();
}

function updateHeroSourceActions() {
    const actions = document.getElementById('lcms-source-actions');
    if (actions) actions.hidden = activeResource !== 'heroSlides';
    const addLabel = document.getElementById('lcms-add-label');
    if (addLabel) addLabel.textContent = activeResource === 'heroSlides' ? 'Unggah foto baru' : 'Tambah konten';
}

async function loadRows() {
    const resource = resources[activeResource];
    const content = document.getElementById('lcms-content');
    content.textContent = 'Memuat data...';
    showMessage('');

    try {
        const { data, error } = await supabase
            .from(resource.table)
            .select('*')
            .order(resource.sortField, { ascending: true });
        if (error) throw error;

        currentRows = data || [];
        renderRows();
    } catch (error) {
        currentRows = [];
        const message = error.message || 'Terjadi kesalahan jaringan.';
        content.textContent = `Gagal memuat ${resource.label}: ${message}`;
        showMessage(`Gagal memuat data: ${message}`, 'error');
    }
}

function openHeroSourcePicker(sourceType = 'schoolGallery') {
    const dialog = document.getElementById('lcms-source-dialog');
    const search = document.getElementById('lcms-source-search-input');
    const count = document.getElementById('lcms-source-count');
    const list = document.getElementById('lcms-source-list');

    document.getElementById('lcms-source-select').value = sourceType;
    document.getElementById('lcms-source-title').textContent = 'Pilih foto untuk slideshow';
    document.getElementById('lcms-source-help').textContent =
        'Pilih sumber Sekolah atau Private. Foto yang dipilih masuk ke slideshow sebagai draft.';
    search.value = '';
    count.textContent = '';
    list.replaceChildren();
    dialog.showModal();
    window.setTimeout(() => search.focus(), 0);

    loadHeroSourceItems(sourceType);
}

async function loadHeroSourceItems(sourceType) {
    const requestId = ++heroSourceRequestId;
    const search = document.getElementById('lcms-source-search-input');
    const count = document.getElementById('lcms-source-count');
    const list = document.getElementById('lcms-source-list');
    const sourceLabel = heroSourceLabels[sourceType];

    heroSourceItems = [];
    search.value = '';
    count.textContent = '';
    list.replaceChildren();
    setHeroSourceMessage('Memuat foto...');

    try {
        let rows;
        if (sourceType === 'schoolGallery' || sourceType === 'privateGallery') {
            let query = supabase
                .from('gallery_contents')
                .select('id, title, file_url, caption, description, category, media_type, is_deleted, created_at, pertemuan_id, pertemuan_private_id')
                .eq('media_type', 'image')
                .eq('is_deleted', false)
                .order('created_at', { ascending: false })
                .limit(1000);
            query = sourceType === 'privateGallery'
                ? query.not('pertemuan_private_id', 'is', null).is('pertemuan_id', null)
                : query.not('pertemuan_id', 'is', null).is('pertemuan_private_id', null);
            const { data, error } = await query;
            if (error) throw error;
            const isPrivate = sourceType === 'privateGallery';
            rows = (data || [])
                .filter(row => isCloudinaryUrl(row.file_url))
                .map(row => ({
                    id: row.id,
                    url: row.file_url,
                    title: row.title || row.caption || `Dokumentasi ${isPrivate ? 'private' : 'sekolah'}`,
                    detail: row.description || row.category || sourceLabel,
                    altText: `Dokumentasi kegiatan ${isPrivate ? 'private' : 'sekolah'} Robopanda`,
                }));
        } else if (sourceType === 'roboticMaterials') {
            const roboticLevelIds = levels
                .filter(level => /robotic|robotik/i.test(level.kode || ''))
                .map(level => level.id);
            if (!roboticLevelIds.length) {
                throw new Error('Level dengan nama Robotic/Robotik tidak ditemukan.');
            }

            const { data, error } = await supabase
                .from('materi')
                .select('id, title, description, image_url, created_at')
                .in('level_id', roboticLevelIds)
                .not('image_url', 'is', null)
                .order('created_at', { ascending: false })
                .limit(1000);
            if (error) throw error;
            rows = (data || [])
                .filter(row => isCloudinaryUrl(row.image_url))
                .map(row => ({
                    id: row.id,
                    url: row.image_url,
                    title: row.title || 'Materi Robotic',
                    detail: row.description || '',
                    altText: `Materi Robotic: ${row.title || 'foto project'}`,
                }));
        } else if (sourceType === 'privateMaterials') {
            const { data, error } = await supabase
                .from('materi_private')
                .select('id, judul, deskripsi, level, image_url, created_at')
                .not('image_url', 'is', null)
                .order('created_at', { ascending: false })
                .limit(1000);
            if (error) throw error;
            rows = (data || [])
                .filter(row => isCloudinaryUrl(row.image_url))
                .map(row => ({
                    id: row.id,
                    url: row.image_url,
                    title: row.judul || 'Materi Private',
                    detail: row.level || row.deskripsi || 'Materi Private',
                    altText: `Materi Private: ${row.judul || 'foto materi'}`,
                }));
        } else {
            throw new Error('Sumber foto tidak dikenal.');
        }

        if (requestId !== heroSourceRequestId) return;
        heroSourceItems = rows;
        setHeroSourceMessage(rows.length
            ? `${rows.length} foto dari ${sourceLabel} tersedia. Pilih foto untuk menambahkannya sebagai draft.`
            : `Belum ada foto dari ${sourceLabel} yang dapat dipilih.`);
        renderHeroSourceItems();
    } catch (error) {
        if (requestId !== heroSourceRequestId) return;
        console.error('CMS hero source load failed:', error);
        setHeroSourceMessage(`Gagal memuat ${sourceLabel || 'sumber foto'}: ${error.message || 'Terjadi kesalahan jaringan.'}`, 'error');
    }
}

function renderHeroSourceItems() {
    const list = document.getElementById('lcms-source-list');
    if (!list) return;
    list.replaceChildren();

    const query = document.getElementById('lcms-source-search-input').value.trim().toLocaleLowerCase();
    const filtered = heroSourceItems.filter(item =>
        !query || `${item.title} ${item.detail}`.toLocaleLowerCase().includes(query)
    );
    const count = document.getElementById('lcms-source-count');
    count.textContent = filtered.length === heroSourceItems.length
        ? `${filtered.length} foto`
        : `${filtered.length} dari ${heroSourceItems.length} foto`;

    if (!filtered.length) {
        const empty = document.createElement('p');
        empty.className = 'lcms-empty';
        empty.textContent = heroSourceItems.length ? 'Tidak ada foto yang cocok.' : 'Tidak ada foto untuk sumber ini.';
        list.appendChild(empty);
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('article');
        card.className = 'lcms-source-card';

        const image = document.createElement('img');
        image.src = optimizedImageUrl(item.url, 320);
        image.alt = '';
        image.loading = 'lazy';

        const title = document.createElement('strong');
        title.textContent = item.title;

        const detail = document.createElement('small');
        detail.textContent = item.detail || ' ';

        const button = document.createElement('button');
        button.type = 'button';
        const alreadyAdded = currentRows.some(row => row.image_url === item.url);
        button.className = alreadyAdded
            ? 'lcms-secondary lcms-source-selected'
            : 'lcms-secondary';
        button.textContent = alreadyAdded ? 'Sudah dipilih' : 'Tambah sebagai draft';
        button.disabled = alreadyAdded;
        button.setAttribute('aria-label', `${alreadyAdded ? 'Sudah dipilih' : 'Tambahkan sebagai draft'}: ${item.title}`);
        button.addEventListener('click', () => addHeroSlideFromSource(item, button));

        card.append(image, title, detail, button);
        list.appendChild(card);
    });
}

async function addHeroSlideFromSource(item, button) {
    if (userProfile?.role !== 'super_admin') {
        setHeroSourceMessage('Hanya super admin yang dapat memilih foto carousel.', 'error');
        return;
    }
    if (!isCloudinaryUrl(item.url)) {
        setHeroSourceMessage('Foto harus menggunakan URL HTTPS Cloudinary.', 'error');
        return;
    }
    if (!item.altText || item.altText.length > 250) {
        setHeroSourceMessage('Teks alternatif foto tidak valid.', 'error');
        return;
    }
    if (currentRows.some(row => row.image_url === item.url)) {
        button.disabled = true;
        button.textContent = 'Sudah dipilih';
        button.classList.add('lcms-source-selected');
        setHeroSourceMessage('Foto ini sudah ada di daftar slideshow.');
        return;
    }

    const orderIndex = currentRows.reduce((max, row) => {
        const value = Number(row.order_index);
        return Number.isFinite(value) ? Math.max(max, value) : max;
    }, -1) + 1;
    button.disabled = true;
    setHeroSourceMessage('Menyimpan foto sebagai draft...');

    try {
        const { error } = await supabase.from('landing_hero_slides').insert({
            image_url: item.url,
            alt_text: item.altText,
            caption: null,
            order_index: orderIndex,
            consent_obtained: false,
            is_published: false,
            updated_by: userProfile.id,
        });
        if (error) throw error;

        button.textContent = 'Sudah dipilih';
        button.classList.add('lcms-source-selected');
        button.setAttribute('aria-label', `Sudah dipilih: ${item.title}`);
        setHeroSourceMessage('Foto ditambahkan sebagai draft. Pastikan izin penggunaan sebelum menerbitkannya.');
        await loadRows();
    } catch (error) {
        button.disabled = false;
        button.textContent = 'Coba lagi';
        button.setAttribute('aria-label', `Coba lagi menambahkan: ${item.title}`);
        setHeroSourceMessage(`Gagal menambahkan foto: ${error.message || 'Terjadi kesalahan jaringan.'}`, 'error');
    }
}

function setHeroSourceMessage(message, type = '') {
    const element = document.getElementById('lcms-source-message');
    if (!element) return;
    element.textContent = message;
    element.className = `lcms-source-message${type ? ` ${type}` : ''}`;
}

function closeHeroSourcePicker() {
    heroSourceRequestId += 1;
    document.getElementById('lcms-source-dialog').close();
}

function renderRows() {
    const resource = resources[activeResource];
    const content = document.getElementById('lcms-content');
    const term = document.getElementById('lcms-search').value.trim().toLocaleLowerCase();
    const rows = currentRows.filter(row => !term || resource.searchFields.some(key =>
        String(row[key] ?? '').toLocaleLowerCase().includes(term)));

    content.replaceChildren();
    if (!rows.length) {
        const empty = document.createElement('p');
        empty.className = 'lcms-empty';
        empty.textContent = currentRows.length
            ? 'Tidak ada data yang cocok.'
            : activeResource === 'heroSlides'
                ? 'Belum ada foto slideshow. Unggah foto atau pilih dari Galeri Sekolah/Private maupun Materi Robotic/Private.'
                : 'Belum ada konten. Gunakan “Tambah konten” untuk membuat data pertama.';
        content.appendChild(empty);
        return;
    }

    const table = document.createElement('table');
    table.className = 'lcms-table';
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    [...resource.columns.map(column => column.label), 'Aksi'].forEach(label => {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = label;
        headerRow.appendChild(cell);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    rows.forEach(row => {
        const tr = document.createElement('tr');
        resource.columns.forEach(column => {
            const cell = document.createElement('td');
            if (column.type === 'published' || column.type === 'public') {
                const badge = document.createElement('span');
                const visible = Boolean(row[column.key]);
                badge.className = `lcms-status${visible ? ' live' : ''}`;
                badge.textContent = column.type === 'public'
                    ? (visible ? 'Publik' : 'Privat')
                    : (visible ? 'Terbit' : 'Draft');
                cell.appendChild(badge);
            } else {
                const value = row[column.key];
                if (column.type === 'image' && value) {
                    const image = document.createElement('img');
                    image.className = 'lcms-image-preview';
                    image.src = optimizedImageUrl(value, 240);
                    image.alt = row.alt_text || '';
                    image.loading = 'lazy';
                    cell.appendChild(image);
                } else {
                    cell.textContent = Array.isArray(value) ? value.join(', ') : (value == null || value === '' ? '—' : String(value));
                }
            }
            tr.appendChild(cell);
        });

        const actions = document.createElement('td');
        const actionGroup = document.createElement('div');
        actionGroup.className = 'lcms-row-actions';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.textContent = 'Edit';
        edit.addEventListener('click', () => openForm(row));
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'delete';
        remove.textContent = 'Hapus';
        remove.addEventListener('click', () => deleteRow(row));
        actionGroup.append(edit, remove);
        actions.appendChild(actionGroup);
        tr.appendChild(actions);
        tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    content.appendChild(table);
}

function openForm(row = null) {
    const resource = resources[activeResource];
    const fields = document.getElementById('lcms-fields');
    fields.replaceChildren();
    document.getElementById('lcms-form').dataset.rowId = row?.id || '';
    document.getElementById('lcms-dialog-title').textContent = `${row ? 'Edit' : 'Tambah'} ${resource.label}`;
    document.getElementById('lcms-form-message').textContent = '';
    let cropPreview = null;

    resource.fields.forEach(field => {
        if (field.type === 'image') {
            const container = document.createElement('div');
            container.className = 'lcms-field wide';
            const value = row?.[field.key] || '';
            const urlInput = document.createElement('input');
            urlInput.type = 'url';
            urlInput.name = field.key;
            urlInput.id = 'lcms-image-url';
            urlInput.dataset.field = field.key;
            urlInput.required = Boolean(field.required);
            urlInput.value = value;
            urlInput.placeholder = 'https://res.cloudinary.com/...';

            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/jpeg,image/png,image/webp';
            fileInput.disabled = !cloudinaryAccount;
            fileInput.setAttribute('aria-label', 'Pilih foto landscape untuk diunggah');
            const urlLabel = document.createElement('label');
            urlLabel.htmlFor = urlInput.id;
            urlLabel.textContent = 'URL foto Cloudinary';

            const preview = document.createElement('img');
            preview.className = 'lcms-image-preview';
            preview.alt = 'Pratinjau foto slideshow';
            if (value) preview.src = optimizedImageUrl(value, 720);
            let previewContainer = preview;
            if (resource.table === 'landing_hero_slides') {
                const previewFrame = document.createElement('div');
                previewFrame.className = 'lcms-image-preview-frame';
                previewFrame.hidden = !value;
                previewFrame.appendChild(preview);
                previewContainer = previewFrame;
                cropPreview = preview;
            } else {
                preview.hidden = !value;
            }

            const hint = document.createElement('small');
            hint.className = 'lcms-field-hint';
            hint.textContent = cloudinaryAccount
                ? 'Gunakan foto landscape minimal 1200 × 675 px, maksimal 8 MB. Upload memakai Cloudinary.'
                : cloudinaryAccountError
                    ? `Akun Cloudinary gagal dimuat: ${cloudinaryAccountError} Anda masih dapat memasukkan URL Cloudinary secara manual.`
                    : 'Belum ada akun Cloudinary aktif. Anda dapat memasukkan URL Cloudinary secara manual.';

            urlInput.addEventListener('input', () => {
                const url = urlInput.value.trim();
                previewContainer.hidden = !isCloudinaryUrl(url);
                if (!previewContainer.hidden) {
                    preview.src = optimizedImageUrl(url, 720);
                    if (cropPreview) updateHeroCropPreview(preview, fields);
                }
            });
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                if (file) uploadHeroSlideImage(file, urlInput, preview, fileInput);
            });

            container.append(fieldLabel(field.label), fileInput, urlLabel, urlInput, previewContainer, hint);
            fields.appendChild(container);
            return;
        }

        const label = document.createElement('label');
        label.className = `lcms-field${field.wide || ['textarea', 'array'].includes(field.type) ? ' wide' : ''}${field.type === 'checkbox' ? ' checkbox' : ''}`;
        const control = field.type === 'textarea' || field.type === 'array'
            ? document.createElement('textarea')
            : document.createElement('input');
        if (field.type === 'checkbox') control.type = 'checkbox';
        if (['text', 'number', 'range', 'url'].includes(field.type)) control.type = field.type;
        control.name = field.key;
        control.dataset.field = field.key;
        control.required = Boolean(field.required);
        if (field.min != null) control.min = String(field.min);
        if (field.max != null) control.max = String(field.max);
        if (field.step != null) control.step = String(field.step);

        const value = row?.[field.key] ?? field.defaultValue ?? (field.type === 'checkbox' ? false : '');
        if (field.type === 'checkbox') {
            control.checked = Boolean(value);
        } else if (field.type === 'array') {
            control.value = Array.isArray(value) ? value.join('\n') : '';
        } else {
            control.value = value == null ? '' : String(value);
        }

        if (field.type === 'level') {
            const select = document.createElement('select');
            select.name = field.key;
            select.dataset.field = field.key;
            const empty = document.createElement('option');
            empty.value = '';
            empty.textContent = 'Tanpa level';
            select.appendChild(empty);
            levels.forEach(level => {
                const option = document.createElement('option');
                option.value = level.id;
                option.textContent = level.kode;
                select.appendChild(option);
            });
            if (row?.[field.key] && !levels.some(level => level.id === row[field.key])) {
                const savedLevel = document.createElement('option');
                savedLevel.value = row[field.key];
                savedLevel.textContent = `Level tersimpan (${row[field.key]})`;
                select.appendChild(savedLevel);
            }
            select.value = row?.[field.key] || '';
            label.append(fieldLabel(field.label), select);
        } else if (field.type === 'range') {
            const output = document.createElement('output');
            output.className = 'lcms-range-output';
            control.id = `lcms-${field.key}`;
            output.htmlFor = control.id;
            output.value = `${control.value}${field.suffix || ''}`;
            output.textContent = output.value;
            control.addEventListener('input', () => {
                output.value = `${control.value}${field.suffix || ''}`;
                output.textContent = output.value;
                if (cropPreview) updateHeroCropPreview(cropPreview, fields);
            });
            label.append(fieldLabel(field.label), control, output);
            if (field.hint) {
                const hint = document.createElement('small');
                hint.className = 'lcms-field-hint';
                hint.textContent = field.hint;
                label.appendChild(hint);
            }
        } else {
            label.append(fieldLabel(field.label), control);
        }
        fields.appendChild(label);
    });

    if (cropPreview) updateHeroCropPreview(cropPreview, fields);
    document.getElementById('lcms-dialog').showModal();
}

function updateHeroCropPreview(preview, fields) {
    applyHeroCrop(preview, {
        crop_x: fields.querySelector('[data-field="crop_x"]')?.value,
        crop_y: fields.querySelector('[data-field="crop_y"]')?.value,
        crop_zoom: fields.querySelector('[data-field="crop_zoom"]')?.value,
    });
}

function applyHeroCrop(image, crop) {
    const cropX = clampCropValue(crop.crop_x, 50, 0, 100);
    const cropY = clampCropValue(crop.crop_y, 50, 0, 100);
    const cropZoom = clampCropValue(crop.crop_zoom, 100, 100, 250);
    image.style.objectPosition = `${cropX}% ${cropY}%`;
    image.style.transformOrigin = `${cropX}% ${cropY}%`;
    image.style.transform = `scale(${cropZoom / 100})`;
}

function clampCropValue(value, fallback, min, max) {
    const number = Number(value);
    if (value == null || !Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, number));
}

function fieldLabel(text) {
    const span = document.createElement('span');
    span.textContent = text;
    return span;
}

function closeForm() {
    document.getElementById('lcms-dialog').close();
}

async function uploadHeroSlideImage(file, urlInput, preview, fileInput) {
    const formMessage = document.getElementById('lcms-form-message');
    const saveButton = document.getElementById('lcms-save');

    try {
        if (!cloudinaryAccount) throw new Error('Tidak ada akun Cloudinary aktif.');
        validateHeroSlideImage(file);
        const dimensions = await readImageDimensions(file);
        const minDims = {
            heroSlides: { w: 1200, h: 675 },
            partners: { w: 100, h: 40 },
            testimonials: { w: 80, h: 80 },
        }[activeResource] || { w: 100, h: 100 };

        if (dimensions.width < minDims.w || dimensions.height < minDims.h) {
            throw new Error(`Resolusi gambar terlalu kecil. Minimal ${minDims.w} × ${minDims.h} px.`);
        }

        fileInput.disabled = true;
        saveButton.disabled = true;
        formMessage.textContent = 'Mengunggah foto ke Cloudinary...';
        const url = await uploadToCloudinary(file);
        urlInput.value = url;
        preview.src = optimizedImageUrl(url, 720);
        preview.hidden = false;
        if (preview.parentElement?.classList.contains('lcms-image-preview-frame')) {
            preview.parentElement.hidden = false;
        }
        formMessage.textContent = 'Foto berhasil diunggah. Simpan form untuk menambahkan slide.';
    } catch (error) {
        console.error('CMS hero-slide upload failed:', error);
        formMessage.textContent = `Upload gagal: ${error.message || 'Terjadi kesalahan jaringan.'}`;
    } finally {
        fileInput.disabled = !cloudinaryAccount;
        saveButton.disabled = false;
    }
}

function validateHeroSlideImage(file) {
    const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!acceptedTypes.includes(file.type)) {
        throw new Error('Format foto harus JPG, PNG, atau WebP.');
    }
    if (file.size > 8 * 1024 * 1024) {
        throw new Error('Ukuran foto maksimal 8 MB.');
    }
}

function readImageDimensions(file) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve({ width: image.naturalWidth, height: image.naturalHeight });
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('File foto tidak dapat dibaca.'));
        };
        image.src = objectUrl;
    });
}

async function uploadToCloudinary(file) {
    const folderMap = {
        heroSlides: 'landing/hero-slides',
        partners: 'landing/partners',
        testimonials: 'landing/testimonials',
    };
    const folder = folderMap[activeResource] || 'landing/general';
    const { data, error } = await supabase.functions.invoke('cloudinary-sign', {
        body: {
            account_id: cloudinaryAccount.id,
            action: 'get_signature',
            params: { folder },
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
    formData.append('folder', folder);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${data.cloud_name}/image/upload`, {
        method: 'POST',
        body: formData,
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload?.error) {
        throw new Error(payload?.error?.message || `Upload gagal (HTTP ${response.status}).`);
    }
    if (!payload.secure_url) throw new Error('Cloudinary tidak mengembalikan secure_url.');
    return payload.secure_url;
}

async function functionErrorMessage(error) {
    try {
        const body = await error?.context?.json();
        if (body?.error) return body.error;
    } catch (ignored) {
        // Respons fungsi bukan JSON atau sudah dibaca.
    }
    return error?.message || 'Fungsi cloudinary-sign gagal.';
}

async function saveForm(event) {
    event.preventDefault();
    const resource = resources[activeResource];
    const form = event.currentTarget;
    const rowId = form.dataset.rowId || null;
    const existing = rowId ? currentRows.find(row => row.id === rowId) : null;
    const payload = {};

    for (const field of resource.fields) {
        const control = form.querySelector(`[data-field="${field.key}"]`);
        if (field.type === 'checkbox') {
            payload[field.key] = control.checked;
        } else if (field.type === 'array') {
            payload[field.key] = control.value.split('\n').map(value => value.trim()).filter(Boolean);
        } else if (field.type === 'number' || field.type === 'range') {
            payload[field.key] = control.value === '' ? null : Number(control.value);
        } else {
            const value = control.value.trim();
            payload[field.key] = value === '' && field.nullable ? null : value;
        }
    }

    const formMessage = document.getElementById('lcms-form-message');
    if (resource.table === 'landing_hero_slides') {
        if (!isCloudinaryUrl(payload.image_url)) {
            formMessage.textContent = 'Foto harus menggunakan URL HTTPS dari Cloudinary.';
            return;
        }
        if (!payload.alt_text || payload.alt_text.length > 250) {
            formMessage.textContent = 'Teks alternatif wajib diisi (maksimal 250 karakter).';
            return;
        }
        if (payload.caption && payload.caption.length > 160) {
            formMessage.textContent = 'Caption maksimal 160 karakter.';
            return;
        }
        if (!Number.isInteger(payload.crop_x) || payload.crop_x < 0 || payload.crop_x > 100
            || !Number.isInteger(payload.crop_y) || payload.crop_y < 0 || payload.crop_y > 100
            || !Number.isInteger(payload.crop_zoom) || payload.crop_zoom < 100 || payload.crop_zoom > 250) {
            formMessage.textContent = 'Pengaturan crop tidak valid. Sesuaikan fokus 0–100% dan zoom 100–250%.';
            return;
        }
        if (payload.is_published && !payload.consent_obtained) {
            formMessage.textContent = 'Foto harus memiliki izin publikasi sebelum diterbitkan.';
            return;
        }
    }

    if (resource.table === 'landing_testimonials' && payload.is_published && !payload.consent_obtained) {
        formMessage.textContent = 'Testimoni harus memiliki persetujuan sebelum diterbitkan.';
        return;
    }

    payload.updated_by = userProfile.id;
    if (resource.published && payload.is_published !== Boolean(existing?.is_published)) {
        payload.published_at = payload.is_published ? new Date().toISOString() : null;
        payload.published_by = payload.is_published ? userProfile.id : null;
    }

    const saveButton = document.getElementById('lcms-save');
    saveButton.disabled = true;
    formMessage.textContent = '';
    let result;
    try {
        result = existing
            ? await supabase.from(resource.table).update(payload).eq('id', existing.id)
            : await supabase.from(resource.table).insert(payload);
    } catch (error) {
        formMessage.textContent = `Gagal menyimpan: ${error.message || 'Terjadi kesalahan jaringan.'}`;
        return;
    } finally {
        saveButton.disabled = false;
    }

    if (result.error) {
        formMessage.textContent = `Gagal menyimpan: ${result.error.message}`;
        return;
    }

    form.dataset.rowId = '';
    closeForm();
    showMessage('Perubahan berhasil disimpan.');
    await loadRows();
}

async function deleteRow(row) {
    const resource = resources[activeResource];
    const title = String(row[resource.titleField] || resource.label);
    if (!window.confirm(`Hapus ${resource.label.toLowerCase()} "${title}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    try {
        const { error } = await supabase.from(resource.table).delete().eq('id', row.id);
        if (error) throw error;
    } catch (error) {
        showMessage(`Gagal menghapus: ${error.message || 'Terjadi kesalahan jaringan.'}`, 'error');
        return;
    }
    showMessage('Konten berhasil dihapus.');
    await loadRows();
}

function showMessage(message, type = '') {
    const element = document.getElementById('lcms-message');
    if (!element) return;
    element.textContent = message;
    element.className = `lcms-message${type ? ` ${type}` : ''}`;
}

function optimizedImageUrl(url, width) {
    return String(url).replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
}

function isCloudinaryUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com' && url.pathname.length > 1;
    } catch {
        return false;
    }
}
