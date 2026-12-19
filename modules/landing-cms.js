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
                        <button class="lcms-secondary" id="lcms-pick-gallery" type="button">Pilih dari Galeri</button>
                        <button class="lcms-secondary" id="lcms-pick-materials" type="button">Pilih cover materi Robotic</button>
                    </div>
                    <button class="lcms-primary" id="lcms-add" type="button">
                        <i class="fa-solid fa-plus" aria-hidden="true"></i>
                        <span>Tambah konten</span>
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
                <label class="lcms-source-search">
                    <span class="sr-only">Cari foto</span>
                    <input id="lcms-source-search-input" type="search" placeholder="Cari foto...">
                </label>
                <p id="lcms-source-message" class="lcms-source-message" role="status" aria-live="polite"></p>
                <div id="lcms-source-list" class="lcms-source-list"></div>
            </section>
        </dialog>
    `;

    renderTabs();
    document.getElementById('lcms-add').addEventListener('click', () => openForm());
    document.getElementById('lcms-pick-gallery').addEventListener('click', () => openHeroSourcePicker('gallery'));
    document.getElementById('lcms-pick-materials').addEventListener('click', () => openHeroSourcePicker('materials'));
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
        .lcms-dialog::backdrop{background:#0f172a80;backdrop-filter:blur(2px)}
        .lcms-dialog form{display:flex;flex-direction:column;max-height:90vh;padding:22px}
        .lcms-source-picker{display:flex;flex-direction:column;max-height:90vh;padding:22px}
        .lcms-dialog-header{margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid #e2e8f0;flex-shrink:0}.lcms-dialog-header h2{margin:0;font-size:1.2rem}
        .lcms-source-help{margin:5px 0 0;color:#64748b;font-size:.84rem;font-weight:400;line-height:1.45}
        .lcms-source-search input{width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font:inherit}
        .lcms-source-message{min-height:1.3em;margin:10px 0;color:#64748b;font-size:.88rem}
        .lcms-source-message.error{color:#b91c1c}
        .lcms-source-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;overflow:auto;min-height:100px;padding:2px}
        .lcms-source-card{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid #e2e8f0;border-radius:10px;background:#fff}
        .lcms-source-card img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:7px;background:#f1f5f9}
        .lcms-source-card strong{font-size:.84rem;line-height:1.35}
        .lcms-source-card small{color:#64748b;font-size:.75rem}
        .lcms-source-card button{margin-top:auto}
        .lcms-icon-button{padding:2px 10px;font-size:1.5rem;line-height:1.2}.lcms-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;overflow-y:auto;padding-right:4px}
        .lcms-field{display:flex;flex-direction:column;gap:6px;color:#334155;font-size:.9rem;font-weight:600}.lcms-field.wide{grid-column:1/-1}
        .lcms-field input:not([type=checkbox]),.lcms-field textarea,.lcms-field select{width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;transition:border-color .15s,box-shadow .15s}
        .lcms-field textarea{min-height:96px;resize:vertical}.lcms-field.checkbox{flex-direction:row;align-items:center;gap:10px;padding:6px 0;cursor:pointer}.lcms-field.checkbox input{width:18px;height:18px;accent-color:#2563eb;cursor:pointer}
        .lcms-image-preview{width:min(100%,520px);max-height:240px;aspect-ratio:16/9;object-fit:cover;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
        .lcms-field-hint{margin:0;color:#64748b;font-size:.8rem;font-weight:400}
        .lcms-form-message{min-height:1.3em;margin:12px 0 8px;flex-shrink:0}.lcms-dialog-actions{justify-content:flex-end;padding-top:12px;border-top:1px solid #e2e8f0;flex-shrink:0}
        .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        @media(max-width:640px){.lcms{padding:14px}.lcms-header{align-items:flex-start;flex-direction:column}.lcms-header-actions{width:100%}.lcms-source-actions{width:100%}.lcms-header-actions>button{flex:1}.lcms-source-actions button{flex:1}.lcms-fields{grid-template-columns:1fr}.lcms-field.wide{grid-column:auto}.lcms-toolbar{align-items:flex-start;flex-direction:column}}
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

async function openHeroSourcePicker(sourceType) {
    heroSourceItems = [];
    const dialog = document.getElementById('lcms-source-dialog');
    const title = document.getElementById('lcms-source-title');
    const help = document.getElementById('lcms-source-help');
    const search = document.getElementById('lcms-source-search-input');
    const list = document.getElementById('lcms-source-list');

    title.textContent = sourceType === 'gallery' ? 'Pilih dari Galeri Kegiatan' : 'Pilih Cover Materi Robotic';
    help.textContent = 'Foto pilihan akan disimpan sebagai draft. Foto belum tampil di website sampai izin penggunaan dikonfirmasi dan admin menerbitkannya.';
    search.value = '';
    list.replaceChildren();
    setHeroSourceMessage('Memuat foto...');
    dialog.showModal();

    try {
        let rows;
        if (sourceType === 'gallery') {
            const { data, error } = await supabase
                .from('gallery_contents')
                .select('id, file_url, caption, description, media_type, is_deleted, created_at')
                .eq('media_type', 'image')
                .eq('is_deleted', false)
                .order('created_at', { ascending: false })
                .limit(1000);
            if (error) throw error;
            rows = (data || [])
                .filter(row => isCloudinaryUrl(row.file_url))
                .map(row => ({
                    id: row.id,
                    url: row.file_url,
                    title: 'Dokumentasi galeri',
                    detail: row.description || row.caption || '',
                    altText: 'Dokumentasi kegiatan belajar Robopanda',
                }));
        } else {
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
        }

        heroSourceItems = rows;
        setHeroSourceMessage(rows.length ? `${rows.length} foto tersedia. Pilih foto untuk menambahkannya sebagai draft.` : 'Belum ada foto yang dapat dipilih.');
        renderHeroSourceItems();
    } catch (error) {
        console.error('CMS hero source load failed:', error);
        setHeroSourceMessage(`Gagal memuat foto: ${error.message || 'Terjadi kesalahan jaringan.'}`, 'error');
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
        button.className = 'lcms-secondary';
        const alreadyAdded = currentRows.some(row => row.image_url === item.url);
        button.textContent = alreadyAdded ? 'Sudah dipilih' : 'Tambah sebagai draft';
        button.disabled = alreadyAdded;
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
        setHeroSourceMessage('Foto ditambahkan sebagai draft. Pastikan izin penggunaan sebelum menerbitkannya.');
        await loadRows();
    } catch (error) {
        button.disabled = false;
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
        empty.textContent = currentRows.length ? 'Tidak ada data yang cocok.' : 'Belum ada konten. Gunakan “Tambah konten” untuk membuat data pertama.';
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
            preview.hidden = !value;
            if (value) preview.src = optimizedImageUrl(value, 720);

            const hint = document.createElement('small');
            hint.className = 'lcms-field-hint';
            hint.textContent = cloudinaryAccount
                ? 'Gunakan foto landscape minimal 1200 × 675 px, maksimal 8 MB. Upload memakai Cloudinary.'
                : cloudinaryAccountError
                    ? `Akun Cloudinary gagal dimuat: ${cloudinaryAccountError} Anda masih dapat memasukkan URL Cloudinary secara manual.`
                    : 'Belum ada akun Cloudinary aktif. Anda dapat memasukkan URL Cloudinary secara manual.';

            urlInput.addEventListener('input', () => {
                const url = urlInput.value.trim();
                preview.hidden = !isCloudinaryUrl(url);
                if (!preview.hidden) preview.src = optimizedImageUrl(url, 720);
            });
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                if (file) uploadHeroSlideImage(file, urlInput, preview, fileInput);
            });

            container.append(fieldLabel(field.label), fileInput, urlLabel, urlInput, preview, hint);
            fields.appendChild(container);
            return;
        }

        const label = document.createElement('label');
        label.className = `lcms-field${['textarea', 'array'].includes(field.type) ? ' wide' : ''}${field.type === 'checkbox' ? ' checkbox' : ''}`;
        const control = field.type === 'textarea' || field.type === 'array'
            ? document.createElement('textarea')
            : document.createElement('input');
        if (field.type === 'checkbox') control.type = 'checkbox';
        if (['text', 'number', 'url'].includes(field.type)) control.type = field.type;
        control.name = field.key;
        control.dataset.field = field.key;
        control.required = Boolean(field.required);
        if (field.min != null) control.min = String(field.min);
        if (field.max != null) control.max = String(field.max);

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
        } else {
            label.append(fieldLabel(field.label), control);
        }
        fields.appendChild(label);
    });

    document.getElementById('lcms-dialog').showModal();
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
        } else if (field.type === 'number') {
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
