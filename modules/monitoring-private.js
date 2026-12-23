/**
 * Project: Monitoring Private Module (STABLE EDITION)
 * Fixes: Ghost Icons, Rehydration Crash, Case-Insensitive Logic
 * Filename: modules/monitoring-private.js
 */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
import { supabaseUrl, supabaseKey } from '../assets/js/config.js';

const supabase = createClient(supabaseUrl, supabaseKey);

// --- STATE MODULE ---
let classId = null;
let levelId = null;
let subLevelId = null;
let subLevelName = "";
let currentSessionId = null;
let sessionTargets = []; 
let studentList = [];
let attendanceMap = {}; 
let achievementScoreMap = {}; 
const dirtyStudentIds = new Set();
let billingStatusRequestId = 0;
let billingStatusDetails = null;

// --- STATE RIWAYAT (paginasi card in fondo) ---
const HISTORY_PER_PAGE = 8;   // card per pagina
let historyAll = [];          // cache semua sesi kelas (urut tanggal DESC)
let historyPage = 1;          // pagina attiva (1-based) 

// --- SMART INPUT STATE ---
let debounceTimer = null;

// ==========================================
// 1. INITIALIZATION
// ==========================================

export async function init(canvas) {
    try {
        classId = localStorage.getItem("activePrivateClassId");
        levelId = localStorage.getItem("activeLevelId");
        subLevelId = localStorage.getItem("activeSubLevelId");
        subLevelName = localStorage.getItem("activeSubLevelName") || "";
        billingStatusRequestId++;
        billingStatusDetails = null;
        currentSessionId = null;
        dirtyStudentIds.clear();
        sessionTargets = [];
        studentList = [];
        attendanceMap = {};
        achievementScoreMap = {};
        const levelKode = localStorage.getItem("activeLevelKode") || "-";
        const className = localStorage.getItem("activePrivateClassName") || "Kelas Private";

        if (!classId) {
            showPrivateToast("Pilih kelas private terlebih dahulu.", "error");
            if(window.dispatchModuleLoad) window.dispatchModuleLoad('absensi-private', 'Absensi Private', 'List');
            return;
        }

        injectStyles();

        canvas.innerHTML = `
            <div class="mp-container fade-in">
                
                <div class="mp-header shadow-soft">
                    <button id="btn-back" class="btn-icon-text">
                        <i class="fas fa-arrow-left"></i> Kembali
                    </button>
                    <div style="text-align:center; flex:1;">
                        <h3 class="page-title">${className}</h3>
                        <div style="display:flex; gap:6px; justify-content:center; align-items:center; margin-top:4px;">
                            <span class="level-badge">${levelKode}</span>
                            <span id="sub-level-badge-container">
                                ${subLevelName ? `<span class="level-badge" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd;">${subLevelName}</span>` : ''}
                            </span>
                        </div>
                    </div>
                    <div id="session-status" class="status-badge">BARU</div>
                </div>

                <button id="billing-period-trigger" type="button" class="billing-period-trigger checking" aria-haspopup="dialog" aria-controls="billing-period-modal" aria-expanded="false">
                    <i class="fas fa-circle-notch fa-spin"></i>
                    <span>Memeriksa periode pembayaran...</span>
                </button>

                <div class="card-section shadow-soft">
                    <div class="section-header accordion-trigger" id="head-setup">
                        <h4><i class="fas fa-calendar-day" style="color:#4d97ff;"></i> Setup Sesi</h4>
                        <div style="display:flex; gap:10px; align-items:center;">
                            <button id="btn-reset-mode" class="btn-action-small" style="display:none;">
                                <i class="fas fa-plus"></i> Baru
                            </button>
                            <i id="icon-setup" class="fas fa-chevron-down accordion-icon rotate-icon"></i>
                        </div>
                    </div>

                    <div id="setup-form" style="display:block;">
                        <div class="form-grid">
                            <div class="form-group">
                                <label>📅 Tanggal</label>
                                <input type="date" id="tglPertemuan" class="input-modern">
                            </div>
                            <div class="form-group">
                                <label>👨‍🏫 Guru</label>
                                <select id="pilihGuru" class="input-modern"><option>Loading...</option></select>
                            </div>
                            <div class="form-group">
                                <label>📦 Sub-Level / Kit Alat</label>
                                <select id="pilihSubLevel" class="input-modern"><option value="">Loading Sub-Level...</option></select>
                            </div>
                            <div class="form-group">
                                <label>🔢 Jumlah Sesi</label>
                                <select id="jumlahSesi" class="input-modern" title="Berapa sesi yang tercatat untuk pertemuan ini (dipakai perhitungan billing)">
                                    <option value="1" selected>1 Sesi</option>
                                    <option value="2">2 Sesi</option>
                                </select>
                            </div>
                            <div class="form-group full" style="position:relative;">
                                <label>📚 Materi (Topik)</label>
                                <input type="text" id="materiUtama" class="input-modern" placeholder="Cari/Ketik materi..." autocomplete="off">
                                <div id="materiSuggestionBox" class="materi-suggestion-box" style="display:none;"></div>
                                <div id="materiStatusBadge" class="materi-status hidden"></div>
                            </div>
                        </div>
                        <div class="form-actions" style="margin-top:15px;">
                            <button id="btnSimpanSesi" class="btn-primary full">
                                <i class="fas fa-play"></i> MULAI SESI
                            </button>
                            <!-- ADMIN-ONLY ACTIONS (hidden by default, shown on edit mode) -->
                            <div id="adminActionsPanel" style="display:none; margin-top:10px; border-top:1px dashed #f0f0f0; padding-top:10px; display:none;">
                                <div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.5px; color:#aaa; margin-bottom:8px; display:flex; align-items:center; gap:5px;">
                                    <i class="fas fa-shield-halved" style="color:#f59e0b;"></i> Aksi Admin
                                </div>
                                <div style="display:flex; gap:8px;">
                                    <button id="btnMergeMateri" class="btn-admin-action btn-merge" title="Ganti materi ini ke materi lain di semua pertemuan kelas ini">
                                        <i class="fas fa-code-merge"></i> Ganti & Merge Materi
                                    </button>
                                    <button id="btnHapusSesi" class="btn-admin-action btn-danger-soft" title="Hapus pertemuan ini beserta semua nilai dan target">
                                        <i class="fas fa-trash-can"></i> Hapus Sesi
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card-section shadow-soft" id="section-target">
                    <div class="section-header accordion-trigger" id="head-target">
                        <h4><i class="fas fa-bullseye" style="color:#ffab19;"></i> Target Capaian</h4>
                        <i id="icon-target" class="fas fa-chevron-down accordion-icon"></i>
                    </div>

                    <div id="target-container" style="display:none;">
                        <div id="input-target-area">
                            <div class="form-group full" style="position:relative;">
                                <label>🔍 Cari / Input Topik</label>
                                <input type="text" id="mainAchSearch" class="input-modern" placeholder="Ketik minimal 2 huruf..." autocomplete="off">
                                <div id="achSuggestionBox" class="suggestion-box shadow-soft" style="display:none;"></div>
                            </div>
                            
                            <div id="subAchContainer" style="display:none; background:#f9f9f9; padding:10px; border-radius:8px; margin-bottom:10px;">
                                <label style="font-size:0.8rem; color:#666;">Detail Target:</label>
                                <select id="subAchSelect" class="input-modern" style="margin-bottom:5px;"></select>
                                <input type="text" id="subAchManual" class="input-modern" placeholder="Ketik detail manual..." style="display:none;">
                                <div style="text-align:right;">
                                    <small id="btnToggleManual" style="color:#4d97ff; cursor:pointer; font-weight:bold;">
                                        <i class="fas fa-pen"></i> Input Manual?
                                    </small>
                                </div>
                            </div>

                            <button id="btnAddAch" class="btn-secondary full">
                                <i class="fas fa-plus-circle"></i> Tambahkan ke List
                            </button>
                        </div>

                        <div id="targetList" class="preview-box shadow-soft">
                            <div style="text-align:center; color:#999; font-style:italic;">Belum ada target.</div>
                        </div>

                        <button id="btnSimpanTarget" class="btn-primary full margin-top" style="display:none; background:linear-gradient(135deg, #ffab19, #f59e0b);">
                            <i class="fas fa-save"></i> SIMPAN TARGET
                        </button>
                        
                        <button id="btnTambahLagi" class="btn-secondary full margin-top" style="display:none;">
                            <i class="fas fa-plus"></i> Tambah Target Lain
                        </button>
                    </div>
                </div>

                <div id="monitoringSection" style="margin-top:20px; display:none;">
                    <div class="assessment-heading">
                        <h4>
                            <i class="fas fa-users-viewfinder" style="color:#2ecc71;"></i> Penilaian Siswa
                        </h4>
                        <div id="dirty-save-status" class="save-status clean" role="status" aria-live="polite">
                            <i class="fas fa-circle-check"></i> Tidak ada perubahan baru
                        </div>
                    </div>
                    <div id="studentContainer" class="student-grid-wide"></div>
                </div>

                <div style="margin-top:40px;">
                    <h4 style="margin-bottom:15px; color:#555; border-left:4px solid #4d97ff; padding-left:10px;">
                        Riwayat Kelas Ini
                    </h4>
                    <div id="historyGrid" class="history-grid-wide">
                        <div style="text-align:center; color:#ccc; grid-column:1/-1;">Memuat riwayat...</div>
                    </div>
                    <div id="historyPagination" class="history-pagination" style="display:none;"></div>
                </div>

            </div>
            <div id="mp-toast-container" class="mp-toast-container"></div>
            <div id="billing-period-modal" class="billing-period-modal" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="billing-modal-title">
                <div class="billing-modal-card">
                    <div class="billing-modal-header">
                        <div>
                            <h3 id="billing-modal-title">Monitoring Periode Billing</h3>
                            <p>Ringkasan sesi periode berjalan atau periode terakhir.</p>
                        </div>
                        <button id="billing-modal-close" type="button" class="billing-modal-close" aria-label="Tutup">&times;</button>
                    </div>
                    <div id="billing-modal-summary" class="billing-modal-summary"></div>
                    <div id="billing-modal-period" class="billing-modal-period"></div>
                    <div class="billing-modal-table-wrap">
                        <table class="billing-modal-table">
                            <thead>
                                <tr><th>Tanggal</th><th>Kelas</th><th>Materi</th><th>Sesi</th><th>Status</th></tr>
                            </thead>
                            <tbody id="billing-modal-rows"></tbody>
                        </table>
                    </div>
                    <div class="billing-modal-legend"><span class="billing-legend-current"></span> Periode berjalan <span class="billing-legend-over"></span> Periode selesai / sesi di luar kuota</div>
                </div>
            </div>
        `;

        await setupLogic();
    } catch (err) {
        console.error("Init Error in monitoring-private:", err);
        canvas.innerHTML = `
            <div style="padding:40px; text-align:center; color:#ef4444; background:white; border-radius:12px; margin:20px; border:1px solid #fecaca;">
                <h3><i class="fas fa-triangle-exclamation"></i> Gagal Memuat Modul Monitoring</h3>
                <p style="font-family:monospace; background:#fee2e2; padding:12px; border-radius:8px; margin:15px 0;">${err.message}</p>
                <button onclick="window.dispatchModuleLoad('absensi-private', 'Absensi Private', 'List')" style="background:#2563eb; color:white; border:none; padding:10px 20px; border-radius:8px; cursor:pointer; font-weight:bold;">
                    <i class="fas fa-arrow-left"></i> Kembali ke Daftar Kelas Private
                </button>
            </div>
        `;
    }
}

// ==========================================
// 2. CSS STYLING
// ==========================================
function injectStyles() {
    const style = document.getElementById('monitoring-private-css') || document.createElement('style');
    style.id = 'monitoring-private-css';
    style.textContent = `
        /* Main Layout */
        .mp-container { max-width: 900px; margin: 0 auto; padding-bottom: 120px; font-family: 'Roboto', sans-serif; }
        .mp-header { display: flex; align-items: center; margin-bottom: 20px; background: white; padding: 12px 15px; border-radius: 12px; }
        .page-title { margin: 0; color: #333; font-family: 'Fredoka One', cursive; font-size: 1.3rem; }
        .level-badge { background:#e0f2fe; color:#0284c7; padding:2px 8px; border-radius:6px; font-size:0.75rem; font-weight:bold; }
        .status-badge { font-weight:bold; font-size:0.8rem; color:#aaa; border:1px solid #ddd; padding:4px 8px; border-radius:6px; }
        
        .btn-icon-text { background:none; border:none; color:#555; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px; padding:5px 10px; border-radius:8px; transition:0.2s; }
        .btn-icon-text:hover { background:#f0f7ff; color:#4d97ff; }

        /* Sections */
        .card-section { background: white; padding: 20px; border-radius: 16px; margin-bottom: 20px; border: 1px solid #f0f0f0; transition:0.2s; }
        .shadow-soft { box-shadow: 0 4px 20px rgba(0,0,0,0.03); border: 1px solid #f1f5f9; }
        
        .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; cursor: pointer; user-select: none; padding: 10px; border-radius: 8px; transition: 0.2s; background: #fafafa; border: 1px solid #eee; }
        .section-header:hover { background-color: #f0f7ff; border-color: #4d97ff; }
        .section-header h4 { margin: 0; font-size: 1rem; color: #333; font-weight: 700; display:flex; align-items:center; gap:10px; }
        
        .accordion-icon { transition: transform 0.3s ease; color: #999; }
        .rotate-icon { transform: rotate(180deg); color: #4d97ff; }

        /* Inputs & Buttons */
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        .form-group.full { grid-column: span 2; }
        .form-group label { display: block; font-size: 0.75rem; font-weight: 700; color: #888; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.5px; }
        .input-modern { width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 0.95rem; background: #fdfdfd; transition: 0.2s; }
        .input-modern:focus { border-color: #4d97ff; background: white; outline: none; box-shadow: 0 0 0 3px rgba(77,151,255,0.1); }

        .btn-primary { background: linear-gradient(135deg, #4d97ff, #2563eb); color: white; border: none; padding: 12px; border-radius: 10px; font-weight: bold; cursor: pointer; transition: 0.2s; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(77,151,255,0.3); }
        .btn-secondary { background: white; border: 2px solid #eee; color: #555; padding: 10px; border-radius: 10px; font-weight: bold; cursor: pointer; transition:0.2s; }
        .btn-secondary:hover { border-color:#4d97ff; color:#4d97ff; }
        .btn-action-small { background: #e0f2fe; color: #0284c7; border: none; padding: 6px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: bold; cursor: pointer; }

        /* Student Cards */
        .student-grid-wide { display: grid; gap: 20px; grid-template-columns: 1fr; }
        .std-card { border-radius: 16px; padding: 25px; color: white; box-shadow: 0 4px 10px rgba(0,0,0,0.1); position: relative; overflow: hidden; transition: transform 0.2s; }
        .assessment-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:15px; }
        .assessment-heading h4 { margin:0; color:#555; display:flex; align-items:center; gap:8px; }
        .save-status { min-height:36px; display:flex; align-items:center; gap:7px; border-radius:20px; padding:6px 12px; font-size:0.78rem; font-weight:800; }
        .save-status.clean { background:#dcfce7; color:#166534; border:1px solid #bbf7d0; }
        .save-status.dirty { background:#fee2e2; color:#991b1b; border:1px solid #fecaca; animation:pulseStatus 2s infinite; }
        @keyframes pulseStatus { 50% { box-shadow:0 0 0 5px rgba(239,68,68,0.08); } }
        .mp-toast-container { position:fixed; bottom:20px; left:50%; transform:translateX(-50%); z-index:10000; width:90%; max-width:390px; display:flex; flex-direction:column; gap:8px; }
        .mp-toast { background:#1e293b; color:white; border-radius:12px; padding:12px 16px; text-align:center; font-size:0.88rem; box-shadow:0 10px 30px rgba(15,23,42,0.25); animation:fadeIn 0.2s ease-out; }
        .mp-toast.error { background:#dc2626; }
        .mp-toast.success { background:#15803d; }
        .billing-period-trigger { min-height:44px; display:inline-flex; align-items:center; gap:9px; margin-bottom:18px; padding:9px 14px; border:1px solid #bfdbfe; border-radius:11px; background:#eff6ff; color:#1d4ed8; font-weight:800; cursor:pointer; }
        .billing-period-trigger:hover { background:#dbeafe; }
        .billing-period-trigger:focus-visible, .billing-modal-close:focus-visible { outline:3px solid #60a5fa; outline-offset:2px; }
        .billing-period-trigger.partial, .billing-period-trigger.outside, .billing-period-trigger.before, .billing-period-trigger.warning { border-color:#fecaca; background:#fef2f2; color:#b91c1c; }
        .billing-period-trigger.checking { border-color:#e2e8f0; background:#f8fafc; color:#64748b; }
        .billing-period-modal { position:fixed; inset:0; z-index:9900; display:flex; align-items:center; justify-content:center; padding:18px; background:rgba(15,23,42,.58); }
        .billing-modal-card { width:min(900px,96vw); max-height:88vh; overflow:hidden; display:flex; flex-direction:column; background:white; border-radius:16px; box-shadow:0 24px 70px rgba(15,23,42,.3); }
        .billing-modal-header { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; padding:18px 20px; border-bottom:1px solid #e2e8f0; }
        .billing-modal-header h3 { margin:0; color:#1e293b; font-size:1.1rem; }
        .billing-modal-header p { margin:4px 0 0; color:#64748b; font-size:.82rem; }
        .billing-modal-close { width:44px; height:44px; flex:0 0 auto; border:0; border-radius:10px; background:#f1f5f9; color:#475569; font-size:1.6rem; cursor:pointer; }
        .billing-modal-summary { margin:16px 20px 10px; padding:12px 14px; border:1px solid #bfdbfe; border-radius:10px; background:#eff6ff; color:#1e40af; font-size:.87rem; line-height:1.5; }
        .billing-modal-summary.warning { border-color:#fecaca; background:#fef2f2; color:#991b1b; }
        .billing-modal-period { padding:2px 20px 10px; color:#334155; font-size:.86rem; font-weight:800; }
        .billing-modal-table-wrap { flex:1 1 auto; min-height:100px; max-height:48vh; overflow:auto; margin:0 20px; border:1px solid #e2e8f0; border-radius:10px; }
        .billing-modal-table { width:100%; min-width:680px; table-layout:fixed; border-collapse:collapse; }
        .billing-modal-table th, .billing-modal-table td { padding:11px 12px; border-bottom:1px solid #e2e8f0; text-align:left; vertical-align:top; font-size:.82rem; line-height:1.45; overflow-wrap:anywhere; }
        .billing-modal-table th:nth-child(1), .billing-modal-table td:nth-child(1) { width:15%; white-space:nowrap; }
        .billing-modal-table th:nth-child(2), .billing-modal-table td:nth-child(2) { width:16%; }
        .billing-modal-table th:nth-child(3), .billing-modal-table td:nth-child(3) { width:30%; }
        .billing-modal-table th:nth-child(4), .billing-modal-table td:nth-child(4) { width:11%; white-space:nowrap; }
        .billing-modal-table th:nth-child(5), .billing-modal-table td:nth-child(5) { width:28%; }
        .billing-modal-table th { position:sticky; top:0; z-index:1; background:#f1f5f9; color:#475569; }
        .billing-modal-table tr:last-child td { border-bottom:0; }
        .billing-modal-table tr.outside-row td { background:#fef2f2; color:#991b1b; }
        .billing-modal-table tr.selected-row td { box-shadow:inset 0 0 0 1px #60a5fa; }
        .billing-period-pill { display:inline-block; max-width:100%; padding:4px 8px; border-radius:10px; background:#dcfce7; color:#166534; font-size:.72rem; font-weight:800; line-height:1.35; text-align:center; white-space:normal; }
        .outside-row .billing-period-pill { background:#fee2e2; color:#991b1b; }
        .billing-modal-legend { display:flex; align-items:center; gap:7px; flex-wrap:wrap; padding:12px 20px 16px; color:#64748b; font-size:.75rem; }
        .billing-legend-current, .billing-legend-over { width:12px; height:12px; border-radius:3px; background:#dcfce7; border:1px solid #86efac; }
        .billing-legend-over { margin-left:10px; background:#fee2e2; border-color:#fca5a5; }
        
        .variant-0 { background: linear-gradient(135deg, #4d97ff, #2563eb); }
        .variant-1 { background: linear-gradient(135deg, #ffab19, #f59e0b); }
        .variant-2 { background: linear-gradient(135deg, #00b894, #00a884); }
        .variant-3 { background: linear-gradient(135deg, #a55eea, #8854d0); }

        .std-header { display: flex; align-items: center; gap: 15px; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 15px; }
        .std-name { font-family: 'Fredoka One', cursive; font-size: 1.4rem; letter-spacing: 0.5px; }
        .unrated-badge, .rated-badge { display:inline-flex; margin-top:5px; padding:3px 8px; border-radius:20px; font-size:0.62rem; font-weight:800; letter-spacing:0.4px; }
        .unrated-badge { background:#fef3c7; color:#92400e; }
        .rated-badge { background:rgba(255,255,255,0.22); color:white; }
        
        .std-body select { width: 100%; padding: 12px; border-radius: 10px; border: none; background: rgba(255,255,255,0.95); color: #333; font-weight: bold; font-size: 0.9rem; margin-bottom: 5px; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
        
        .trophy-row { background: rgba(0,0,0,0.2); padding: 10px 15px; border-radius: 10px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .trophy-icon { font-size: 1.6rem; cursor: pointer; transition: 0.2s; color: rgba(255,255,255,0.4); }
        .trophy-icon.bronze { color: #cd7f32; opacity:1; filter: drop-shadow(0 0 2px rgba(0,0,0,0.5)); }
        .trophy-icon.silver { color: #e0e0e0; opacity:1; filter: drop-shadow(0 0 2px rgba(0,0,0,0.5)); }
        .trophy-icon.gold   { color: #ffd700; opacity:1; filter: drop-shadow(0 0 5px orange); transform: scale(1.1); }

        .std-note { width: 100%; padding: 12px; border-radius: 10px; border: none; background: rgba(255,255,255,0.95); margin-top: 15px; font-family: inherit; resize: vertical; }
        .btn-save-std { width: 100%; margin-top: 15px; padding: 12px; border-radius: 10px; border: none; background: rgba(0,0,0,0.25); color: white; font-weight: bold; cursor: pointer; font-size: 1rem; border: 1px solid rgba(255,255,255,0.3); transition: 0.2s; }
        .btn-save-std:hover { background: rgba(0,0,0,0.4); }
        .btn-save-std.unsaved { background: #ef4444 !important; animation: pulse 2s infinite; border-color: #ff8a80; }

        @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }

        /* History */
        .history-grid-wide { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px; }
        .history-card-color { padding: 20px; border-radius: 16px; color: white; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.1); transition: transform 0.2s; }
        .history-card-color:hover { transform: translateY(-5px); }

        /* Paginasi Riwayat (card in fondo) */
        .history-pagination { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; margin-top: 18px; }
        .history-page-btn { min-width: 36px; height: 34px; padding: 0 10px; border: 1px solid #e2e8f0; background: #fff; color: #475569; border-radius: 8px; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: 0.15s; }
        .history-page-btn:hover:not(:disabled) { background: #f0f7ff; color: #4d97ff; }
        .history-page-btn.active { background: #2563eb; color: #fff; border-color: #2563eb; box-shadow: 0 2px 6px rgba(37,99,235,0.3); }
        .history-page-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .history-page-info { font-size: 0.78rem; color: #64748b; margin-left: 4px; white-space: nowrap; }
        
        .full { width: 100%; } .margin-top { margin-top: 15px; }
        .fade-in { animation: fadeIn 0.3s ease-out; } @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        .suggestion-box { position: absolute; width: 100%; background: white; border: 1px solid #eee; border-radius: 0 0 8px 8px; max-height: 200px; overflow-y: auto; z-index: 50; box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
        .suggestion-item { padding: 12px; cursor: pointer; font-size: 0.95rem; border-bottom: 1px solid #f9f9f9; }
        .suggestion-item:hover { background: #f0f7ff; color: #4d97ff; }
        .preview-box { background: #f8fafc; border: 1px dashed #cbd5e1; padding: 15px; border-radius: 10px; margin-top: 15px; min-height: 40px; }
        .target-item-row { display: flex; justify-content: space-between; align-items: center; background: white; padding: 10px; margin-bottom: 8px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); font-size: 0.95rem; }

        @media (max-width: 600px) {
            .form-grid { grid-template-columns: 1fr; }
            .form-group.full { grid-column: span 1; }
            .mp-header { gap:6px; }
            .btn-icon-text { min-height:44px; }
            .assessment-heading { align-items:flex-start; flex-direction:column; }
            .save-status { min-height:44px; width:100%; justify-content:center; box-sizing:border-box; }
            .std-card { padding:18px; }
            .trophy-icon { min-width:44px; min-height:44px; display:inline-flex; align-items:center; justify-content:center; }
            .btn-save-std { min-height:44px; }
            .billing-period-trigger { width:100%; justify-content:center; }
            .billing-period-modal { padding:10px; }
            .billing-modal-card { width:100%; max-height:92vh; border-radius:14px; }
            .billing-modal-header { padding:14px; }
            .billing-modal-summary { margin:12px 14px 8px; }
            .billing-modal-period { padding:2px 14px 8px; }
            .billing-modal-table-wrap { margin:0 14px; }
            .billing-modal-legend { padding:10px 14px 14px; }
        }

        /* --- SUGGESTION MATERI (mirip absensi-harian) --- */
        .materi-suggestion-box {
            position: absolute; top: 100%; left: 0; right: 0; z-index: 60;
            background: white; border: 1px solid #e2e8f0; border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.12); overflow: hidden; margin-top: 4px;
        }
        .materi-sugg-header { padding: 7px 12px; font-size: 0.68rem; color:#64748b; background:#f8fafc; border-bottom:1px solid #eef2f7; text-transform:uppercase; letter-spacing:0.4px; }
        .materi-sugg-item { display:flex; justify-content:space-between; align-items:center; gap:8px; padding:11px 12px; border-bottom:1px solid #f1f5f9; cursor:pointer; transition:background 0.15s; font-size:0.85rem; }
        .materi-sugg-item:last-child { border-bottom:none; }
        .materi-sugg-item:hover, .materi-sugg-item:active { background:#eff6ff; }
        .materi-sugg-title { color:#1e293b; font-weight:500; flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .materi-sugg-badge { font-size:0.62rem; font-weight:700; color:#2563eb; background:#dbeafe; padding:3px 8px; border-radius:20px; white-space:nowrap; flex-shrink:0; }
        .materi-sugg-hint { padding:10px 12px; font-size:0.75rem; color:#94a3b8; }

        /* Badge Status Materi (BARU / TERDAFTAR) */
        .materi-status { display:inline-flex; align-items:center; gap:6px; margin-top:6px; padding:5px 12px; border-radius:20px; font-size:0.68rem; font-weight:700; letter-spacing:0.4px; text-transform:uppercase; }
        .materi-status.is-new { background:#fef3c7; color:#b45309; border:1px solid #fde68a; }
        .materi-status.is-existing { background:#dcfce7; color:#15803d; border:1px solid #bbf7d0; }
        .materi-status.hidden { display:none !important; }

        /* --- ADMIN ACTION BUTTONS --- */
        #adminActionsPanel { display:none; margin-top:10px; border-top:1px dashed #f0f0f0; padding-top:10px; }
        .btn-admin-action { flex:1; padding:9px 10px; border-radius:9px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none; display:flex; align-items:center; justify-content:center; gap:6px; transition:0.2s; }
        .btn-merge { background:#fff7ed; color:#c2410c; border:1px solid #fed7aa; }
        .btn-merge:hover { background:#ffedd5; border-color:#fb923c; }
        .btn-danger-soft { background:#fff1f2; color:#be123c; border:1px solid #fecdd3; }
        .btn-danger-soft:hover { background:#ffe4e6; border-color:#fb7185; }

        /* --- MODAL OVERLAY (ADMIN) --- */
        .admin-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.6); z-index:9800; display:flex; align-items:center; justify-content:center; padding:20px; animation:fadeInMP 0.2s ease-out; }
        .admin-modal-card { background:white; border-radius:16px; max-width:420px; width:100%; padding:24px; box-shadow:0 25px 60px rgba(0,0,0,0.3); animation:popInMP 0.2s cubic-bezier(0.34,1.56,0.64,1); }
        @keyframes fadeInMP { from { opacity:0; } to { opacity:1; } }
        @keyframes popInMP { from { transform:scale(0.85); opacity:0; } to { transform:scale(1); opacity:1; } }
        .admin-modal-icon { width:52px; height:52px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:1.3rem; margin:0 auto 14px; }
        .icon-danger { background:#fee2e2; color:#dc2626; }
        .icon-merge { background:#fff7ed; color:#ea580c; }
        .admin-modal-title { font-size:1.05rem; font-weight:800; color:#1e293b; margin-bottom:6px; text-align:center; }
        .admin-modal-body { font-size:0.88rem; color:#475569; line-height:1.55; margin-bottom:18px; text-align:center; }
        .admin-modal-body strong { color:#1e293b; }
        .admin-modal-body .warn-box { background:#fef2f2; border:1px solid #fecaca; border-radius:8px; padding:10px 14px; margin:10px 0; text-align:left; font-size:0.82rem; color:#991b1b; }
        .admin-modal-body .info-box { background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:10px 14px; margin:10px 0; text-align:left; font-size:0.82rem; color:#1e40af; }
        .admin-modal-actions { display:flex; gap:10px; }
        .btn-modal-cancel { flex:1; padding:11px; border-radius:10px; border:1px solid #e2e8f0; background:#f8fafc; color:#475569; font-weight:600; cursor:pointer; }
        .btn-modal-danger { flex:1; padding:11px; border-radius:10px; border:none; background:linear-gradient(135deg,#ef4444,#dc2626); color:white; font-weight:700; cursor:pointer; }
        .btn-modal-merge { flex:1; padding:11px; border-radius:10px; border:none; background:linear-gradient(135deg,#fb923c,#ea580c); color:white; font-weight:700; cursor:pointer; }

        /* Merge modal - search input */
        .merge-search-wrap { position:relative; margin:12px 0; }
        .merge-search-wrap input { width:100%; padding:11px 12px; border:1px solid #e2e8f0; border-radius:10px; font-size:0.9rem; box-sizing:border-box; }
        .merge-search-wrap input:focus { border-color:#f97316; outline:none; box-shadow:0 0 0 3px rgba(249,115,22,0.1); }
        .merge-suggestion-box { position:absolute; top:100%; left:0; right:0; z-index:100; background:white; border:1px solid #e2e8f0; border-radius:10px; box-shadow:0 10px 25px rgba(0,0,0,0.12); overflow:hidden; margin-top:3px; }
        .merge-sugg-item { padding:10px 12px; cursor:pointer; font-size:0.85rem; border-bottom:1px solid #f1f5f9; display:flex; justify-content:space-between; align-items:center; }
        .merge-sugg-item:last-child { border-bottom:none; }
        .merge-sugg-item:hover { background:#fff7ed; }
        .merge-preview { background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:10px 12px; font-size:0.8rem; color:#15803d; margin-top:8px; display:none; }

    `;
    if (!style.parentNode) document.head.appendChild(style);
}

// ==========================================
// 3. LOGIC CORE
// ==========================================

async function setupLogic() {
    document.getElementById('tglPertemuan').valueAsDate = new Date();
    
    await Promise.all([ fetchTeachers(), fetchStudents(), fetchSubLevels() ]);
    await loadHistory();
    await loadLastSession();

    setupEventListeners();
    document.getElementById('tglPertemuan').addEventListener('change', refreshBillingPeriodStatus);
    document.getElementById('jumlahSesi').addEventListener('change', refreshBillingPeriodStatus);
    await refreshBillingPeriodStatus();
}

function setupEventListeners() {
    const billingTrigger = document.getElementById('billing-period-trigger');
    const billingModal = document.getElementById('billing-period-modal');
    const billingClose = document.getElementById('billing-modal-close');
    billingTrigger.onclick = () => {
        renderBillingModal();
        billingModal.style.display = 'flex';
        billingTrigger.setAttribute('aria-expanded', 'true');
        billingClose.focus();
    };
    billingClose.onclick = closeBillingModal;
    billingModal.onclick = (event) => {
        if (event.target === billingModal) closeBillingModal();
    };
    billingModal.onkeydown = (event) => {
        if (event.key === 'Escape') closeBillingModal();
    };

    // Tombol Back Konsisten
    document.getElementById('btn-back').onclick = async () => {
        if (dirtyStudentIds.size > 0) {
            const confirmed = await showAdminConfirm({
                icon: 'danger',
                title: 'Keluar Sebelum Menyimpan?',
                body: `${dirtyStudentIds.size} siswa memiliki perubahan yang belum disimpan.`,
                confirmLabel: 'Keluar',
                confirmClass: 'btn-modal-danger'
            });
            if (!confirmed) return;
        }
        if(window.dispatchModuleLoad) window.dispatchModuleLoad('absensi-private', 'Absensi Private', 'List');
        else window.history.back();
    };
    
    // Accordion Logic
    document.getElementById("head-setup").onclick = () => toggleAccordion("setup-form", "icon-setup");
    document.getElementById("head-target").onclick = () => toggleAccordion("target-container", "icon-target");

    document.getElementById("btn-reset-mode").onclick = async () => {
        if (dirtyStudentIds.size > 0) {
            const confirmed = await showAdminConfirm({
                icon: 'danger',
                title: 'Mulai Sesi Baru?',
                body: `${dirtyStudentIds.size} siswa memiliki perubahan yang belum disimpan.`,
                confirmLabel: 'Buang & Lanjutkan',
                confirmClass: 'btn-modal-danger'
            });
            if (!confirmed) return;
        }
        resetToNewMode();
        await refreshBillingPeriodStatus();
    };
    document.getElementById("btnSimpanSesi").onclick = savePertemuan;
    
    // Target Logic
    setupMainAchSearch();
    document.getElementById("btnAddAch").onclick = addAchievementToTarget;
    document.getElementById("btnSimpanTarget").onclick = saveTargetAch;
    
    document.getElementById("btnTambahLagi").onclick = () => {
        document.getElementById("input-target-area").style.display = 'block';
        document.getElementById("btnSimpanTarget").style.display = 'block';
        document.getElementById("btnTambahLagi").style.display = 'none';
        resetSmartInput();
    };
    
    document.getElementById("btnToggleManual").onclick = toggleManualSub;

    // --- MATERI SEARCH / AUTOCOMPLETE ---
    setupMateriSearch();

    // --- ADMIN ACTIONS (Hapus Sesi & Merge Materi) ---
    document.getElementById('btnHapusSesi').onclick = () => confirmHapusSesi();
    document.getElementById('btnMergeMateri').onclick = () => openMergeModal();
}

/** Tampilkan/sembunyikan admin actions panel berdasarkan role dan mode */
function updateAdminPanel() {
    const isAdmin = localStorage.getItem('user_role') === 'super_admin';
    const panel = document.getElementById('adminActionsPanel');
    if (!panel) return;
    // Tampil hanya jika admin DAN ada sesi aktif (mode EDIT)
    panel.style.display = (isAdmin && currentSessionId) ? 'block' : 'none';
}

function setupMateriSearch() {
    const materiInput = document.getElementById('materiUtama');
    const suggBox = document.getElementById('materiSuggestionBox');
    if (!materiInput || !suggBox) return;

    // Debounce input: query ke DB setelah 300ms berhenti ketik
    materiInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const kw = e.target.value.trim();
            loadMateriPrivateSuggestions(kw);
            checkMateriPrivateStatus(kw);
        }, 300);
    });

    // Tutup suggestion box saat klik di luar area input/box
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#materiUtama') && !e.target.closest('#materiSuggestionBox')) {
            suggBox.style.display = 'none';
        }
    });

    // Delegasi klik item suggestion (aman untuk judul dengan tanda kutip)
    suggBox.addEventListener('click', (e) => {
        const item = e.target.closest('.materi-sugg-item[data-title]');
        if (!item) return;
        materiInput.value = item.dataset.title;
        suggBox.style.display = 'none';
        checkMateriPrivateStatus(item.dataset.title);
        materiInput.focus();
    });
}


// ==========================================
// 4. DATABASE FUNCTIONS
// ==========================================

async function fetchTeachers() {
    const { data } = await supabase.from('teachers').select('id, name').order('name');
    const sel = document.getElementById('pilihGuru');
    sel.innerHTML = '<option value="">-- Pilih Guru --</option>' + 
        (data || []).map(t => `<option value="${t.id}">${t.name}</option>`).join('');
}

async function fetchSubLevels() {
    const sel = document.getElementById('pilihSubLevel');
    if (!sel) return;

    let query = supabase.from('sub_levels').select('id, name').order('name');
    if (levelId) query = query.eq('level_id', levelId);
    
    const { data } = await query;
    const list = data || [];
    
    sel.innerHTML = '<option value="">-- Tanpa Sub-Level --</option>' +
        list.map(s => `<option value="${s.id}">${s.name}</option>`).join('');

    if (subLevelId) {
        sel.value = subLevelId;
    }

    sel.onchange = () => {
        subLevelId = sel.value || null;
        const opt = sel.options[sel.selectedIndex];
        subLevelName = sel.value ? (opt ? opt.text : '') : '';

        if (subLevelId) {
            localStorage.setItem("activeSubLevelId", subLevelId);
            localStorage.setItem("activeSubLevelName", subLevelName);
        } else {
            localStorage.removeItem("activeSubLevelId");
            localStorage.removeItem("activeSubLevelName");
        }

        const badgeContainer = document.getElementById('sub-level-badge-container');
        if (badgeContainer) {
            badgeContainer.innerHTML = subLevelName ? `<span class="level-badge" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd;">${subLevelName}</span>` : '';
        }

        // Refresh suggestion materi jika ada keyword yang sudah diketik
        const kw = document.getElementById('materiUtama')?.value?.trim() || '';
        if (kw.length >= 2) {
            loadMateriPrivateSuggestions(kw);
            checkMateriPrivateStatus(kw);
        }
    };
}

async function fetchStudents() {
    const { data } = await supabase.from('students_private').select('id, name').eq('class_id', classId).order('name');
    studentList = data || [];
}

async function refreshBillingPeriodStatus() {
    const trigger = document.getElementById('billing-period-trigger');
    if (!trigger) return;
    const requestId = ++billingStatusRequestId;
    billingStatusDetails = null;

    const date = document.getElementById('tglPertemuan')?.value || '';
    const sessionCount = Number(document.getElementById('jumlahSesi')?.value) || 1;
    if (!date) {
        renderBillingPeriodStatus('warning', 'Tanggal sesi belum diisi.', 'Pilih tanggal untuk memeriksa cakupan periode pembayaran.');
        return;
    }

    trigger.className = 'billing-period-trigger checking';
    trigger.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i><span>Memeriksa periode pembayaran...</span>';
    if (document.getElementById('billing-period-modal')?.style.display === 'flex') renderBillingModal();

    try {
        const { data: classData, error: classError } = await supabase
            .from('class_private')
            .select('group_id')
            .eq('id', classId)
            .single();
        if (requestId !== billingStatusRequestId) return;
        if (classError) throw classError;
        if (!classData?.group_id) {
            renderBillingPeriodStatus('warning', 'Group billing belum terhubung.', 'Periode pembayaran tidak dapat dipastikan untuk kelas ini.');
            return;
        }

        const groupId = classData.group_id;
        const [
            { data: classes, error: classesError },
            { data: periods, error: periodsError }
        ] = await Promise.all([
            supabase.from('class_private').select('id').eq('group_id', groupId),
            supabase.from('billing_periods')
                .select('id, periode_label, start_date, quota_sessions')
                .eq('group_id', groupId)
                .order('start_date', { ascending: true })
        ]);
        if (requestId !== billingStatusRequestId) return;
        if (classesError) throw classesError;
        if (periodsError) throw periodsError;

        if (!periods?.length) {
            renderBillingPeriodStatus('warning', 'Belum ada periode pembayaran.', 'Buat deklarasi periode billing untuk group ini agar cakupan sesi dapat dipastikan.');
            return;
        }

        const classIds = (classes || []).map(item => item.id);
        if (!classIds.length) {
            renderBillingPeriodStatus('warning', 'Kelas tidak ditemukan pada group billing.', 'Status periode pembayaran belum dapat dihitung.');
            return;
        }

        const { data: sessions, error: sessionsError } = await supabase
            .from('pertemuan_private')
            .select('id, class_id, tanggal, jumlah_sesi, class_private(name), materi_private(judul)')
            .in('class_id', classIds)
            .order('tanggal', { ascending: true });
        if (requestId !== billingStatusRequestId) return;
        if (sessionsError) throw sessionsError;

        const targetId = currentSessionId || '__pending_session__';
        const groupSessions = (sessions || []).map(item => ({ ...item }));
        const existing = groupSessions.find(item => item.id === currentSessionId);
        const targetSession = {
            id: targetId,
            class_id: classId,
            tanggal: date,
            jumlah_sesi: sessionCount,
            class_private: { name: localStorage.getItem('activePrivateClassName') || 'Kelas Private' },
            materi_private: { judul: document.getElementById('materiUtama')?.value.trim() || '—' }
        };
        if (existing) Object.assign(existing, targetSession);
        else groupSessions.push(targetSession);

        const allocation = allocateBillingSession(groupSessions, periods, targetId);
        const billingDetails = { allocation, periods, sessions: groupSessions, targetId, sessionCount };
        if (allocation.beforeFirstPeriod) {
            renderBillingPeriodStatus('before', 'Pertemuan sebelum periode pembayaran.', `Tanggal sesi ${formatBillingDate(date)} lebih awal dari periode pertama (${formatBillingDate(periods[0].start_date)}).`, billingDetails);
            return;
        }
        if (!allocation.coveredUnits) {
            renderBillingPeriodStatus('outside', 'Di luar periode pembayaran.', 'Kuota seluruh periode yang sudah dideklarasikan telah terpakai. Perlu deklarasi periode berikutnya.', billingDetails);
            return;
        }

        const segments = allocation.segments.map(segment => {
            const index = periods.findIndex(period => period.id === segment.periodId);
            const period = periods[index];
            const label = period.periode_label || `Siklus ${index + 1}`;
            const quota = Number(period.quota_sessions) || 4;
            return `${label} mulai ${formatBillingDate(period.start_date)}: ${segment.units} dari ${sessionCount} sesi (kuota ${segment.used}/${quota})`;
        });
        if (allocation.uncoveredUnits > 0) {
            renderBillingPeriodStatus(
                allocation.coveredUnits < sessionCount ? 'partial' : 'covered',
                'Sebagian pertemuan melewati kuota pembayaran.',
                `${segments.join(' · ')}. Sisa ${allocation.uncoveredUnits} sesi belum tercakup; deklarasikan periode berikutnya.`,
                billingDetails
            );
            return;
        }

        renderBillingPeriodStatus(
            'covered',
            'Pertemuan masih dalam periode pembayaran.',
            `${segments.join(' · ')}${allocation.segments.length > 1 ? ' (pertemuan terbagi ke beberapa periode).' : '.'}`,
            billingDetails
        );
    } catch (error) {
        if (requestId !== billingStatusRequestId) return;
        console.error('Gagal memeriksa periode billing private:', error);
        renderBillingPeriodStatus('warning', 'Status periode pembayaran gagal dimuat.', error.message || 'Periksa koneksi lalu coba lagi.');
    }
}

// Keep billing.js semantics: the first start date gates the initial cycle;
// later cycles consume group sessions chronologically by their declared quotas.
function allocateBillingSession(sessions, periods, targetId) {
    const orderedPeriods = [...periods].sort((a, b) => a.start_date.localeCompare(b.start_date));
    const orderedSessions = sessions
        .map((session, index) => ({ ...session, _order: index }))
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a._order - b._order);
    const firstStart = orderedPeriods[0].start_date;
    const target = orderedSessions.find(session => session.id === targetId);
    const periodSessions = new Map(orderedPeriods.map(period => [period.id, []]));
    const outsideSessions = [];
    if (!target) return { beforeFirstPeriod: true, coveredUnits: 0, uncoveredUnits: 0, segments: [], periodSessions, outsideSessions, activePeriodId: orderedPeriods[0].id };
    const beforeFirstPeriod = target.tanggal < firstStart;
    if (beforeFirstPeriod) outsideSessions.push({ session: target, units: Math.max(1, Number(target.jumlah_sesi) || 1) });

    const pending = orderedSessions.filter(session => session.tanggal >= firstStart);
    let periodIndex = 0;
    let used = 0;
    let coveredUnits = 0;
    let uncoveredUnits = beforeFirstPeriod ? Math.max(1, Number(target.jumlah_sesi) || 1) : 0;
    const segments = [];

    for (const session of pending) {
        let remaining = Math.max(1, Number(session.jumlah_sesi) || 1);
        while (remaining > 0 && periodIndex < orderedPeriods.length) {
            const quota = Math.max(1, Number(orderedPeriods[periodIndex].quota_sessions) || 4);
            const take = Math.min(remaining, quota - used);
            periodSessions.get(orderedPeriods[periodIndex].id).push({
                session,
                units: take,
                usedStart: used + 1,
                usedEnd: used + take
            });
            if (session.id === targetId && take > 0) {
                coveredUnits += take;
                const current = segments.find(segment => segment.periodId === orderedPeriods[periodIndex].id);
                if (current) current.units += take;
                else segments.push({ periodId: orderedPeriods[periodIndex].id, units: take, used: used + take });
            }
            remaining -= take;
            used += take;
            if (used >= quota) {
                periodIndex++;
                used = 0;
            }
        }
        if (remaining > 0) {
            outsideSessions.push({ session, units: remaining });
            if (session.id === targetId) uncoveredUnits = remaining;
        }
    }

    const activePeriodComplete = periodIndex >= orderedPeriods.length;
    const activePeriodIndex = Math.min(periodIndex, orderedPeriods.length - 1);
    return {
        beforeFirstPeriod,
        coveredUnits,
        uncoveredUnits,
        segments,
        periodSessions,
        outsideSessions,
        activePeriodId: orderedPeriods[activePeriodIndex].id,
        activePeriodComplete
    };
}

function renderBillingPeriodStatus(state, title, detail, details = null) {
    const trigger = document.getElementById('billing-period-trigger');
    if (!trigger) return;
    const icon = state === 'covered'
        ? 'fa-circle-check'
        : state === 'partial'
            ? 'fa-circle-exclamation'
            : state === 'outside' || state === 'before'
                ? 'fa-triangle-exclamation'
                : 'fa-circle-info';
    const previewNote = currentSessionId ? '' : ' Perhitungan ini masih pratinjau; sesi belum disimpan.';
    billingStatusDetails = { state, title, detail: detail + previewNote, ...(details || {}) };
    trigger.className = `billing-period-trigger ${state}`;
    trigger.innerHTML = `<i class="fas ${icon}"></i><span>${escapeHtml(title)}</span>`;
    trigger.setAttribute('aria-label', `${title} ${detail + previewNote} Buka detail billing.`);
    if (document.getElementById('billing-period-modal')?.style.display === 'flex') renderBillingModal();
}

function renderBillingModal() {
    const summary = document.getElementById('billing-modal-summary');
    const periodLabel = document.getElementById('billing-modal-period');
    const rows = document.getElementById('billing-modal-rows');
    if (!summary || !periodLabel || !rows) return;

    const details = billingStatusDetails;
    if (!details) {
        summary.className = 'billing-modal-summary warning';
        summary.textContent = 'Status billing belum tersedia. Periksa tanggal sesi dan koneksi data.';
        periodLabel.textContent = '';
        rows.innerHTML = '<tr><td colspan="5">Belum ada data periode untuk ditampilkan.</td></tr>';
        return;
    }

    summary.className = `billing-modal-summary${['outside', 'partial', 'before', 'warning'].includes(details.state) ? ' warning' : ''}`;
    summary.textContent = `${details.title} ${details.detail}`;
    const periods = details.periods || [];
    const allocation = details.allocation;
    if (!periods.length || !allocation?.activePeriodId) {
        periodLabel.textContent = 'Periode berjalan belum tersedia.';
        rows.innerHTML = '<tr><td colspan="5">Belum ada periode pembayaran yang dideklarasikan.</td></tr>';
        return;
    }

    const activeIndex = periods.findIndex(period => period.id === allocation.activePeriodId);
    const activePeriod = periods[activeIndex];
    const quota = Number(activePeriod.quota_sessions) || 4;
    const activeItems = allocation.periodSessions.get(activePeriod.id) || [];
    const outsideItems = (allocation.outsideSessions || [])
        .filter(item => item.session.id === details.targetId);
    const activeUsed = activeItems.reduce((sum, item) => sum + item.units, 0);
    const periodState = allocation.activePeriodComplete ? 'Selesai' : 'Berjalan';
    periodLabel.textContent = `${activePeriod.periode_label || `Siklus ${activeIndex + 1}`} · ${periodState} · mulai ${formatBillingDate(activePeriod.start_date)} · kuota ${activeUsed}/${quota} sesi`;

    const renderRow = (item, outside, periodComplete = false) => {
        const session = item.session;
        const className = session.class_private?.name || 'Kelas Private';
        const materi = session.materi_private?.judul || '—';
        const selected = session.id === details.targetId ? ' selected-row' : '';
        const needsRed = outside || periodComplete;
        const rowClass = `${needsRed ? 'outside-row' : ''}${selected}`;
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const statusText = outside
            ? (session.tanggal < today ? 'Lewat kuota' : 'Belum tercakup')
            : periodComplete
                ? `Periode selesai · ${item.usedStart}–${item.usedEnd}`
                : `Periode berjalan · ${item.usedStart}–${item.usedEnd}`;
        const rowDate = formatBillingDate(session.tanggal);
        return `<tr class="${rowClass}">
            <td>${rowDate}</td>
            <td>${escapeHtml(className)}</td>
            <td>${escapeHtml(materi)}</td>
            <td>${item.units} sesi</td>
            <td><span class="billing-period-pill">${escapeHtml(statusText)}</span></td>
        </tr>`;
    };

    const tableRows = [
        ...activeItems.map(item => renderRow(item, false, allocation.activePeriodComplete)),
        ...outsideItems.map(item => renderRow(item, true))
    ];
    rows.innerHTML = tableRows.length
        ? tableRows.join('')
        : '<tr><td colspan="5">Belum ada pertemuan pada periode berjalan.</td></tr>';
}

function closeBillingModal() {
    const modal = document.getElementById('billing-period-modal');
    if (modal) modal.style.display = 'none';
    document.getElementById('billing-period-trigger')?.setAttribute('aria-expanded', 'false');
    document.getElementById('billing-period-trigger')?.focus();
}

function formatBillingDate(value) {
    if (!value) return '—';
    return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

async function loadLastSession() {
    const { data } = await supabase.from('pertemuan_private')
        .select(`id, tanggal, teacher_id, materi_private (id, judul)`)
        .eq('class_id', classId)
        .order('tanggal', { ascending: false }).limit(1).maybeSingle();

    // [TABLE-FIRST] Jika kelas sudah punya sesi, langsung muat:
    // form terisi, nilai lama & KARTU NAMA SISWA langsung tampil.
    if (data && data.id) {
        await window.loadSessionForEdit(data.id);
    }
}

async function loadHistory() {
    // Cache semua sesi kelas sekali (urut tanggal DESC), poi slise per pagina
    const { data } = await supabase.from('pertemuan_private')
        .select(`id, tanggal, teacher_id, materi_private(judul)`)
        .eq('class_id', classId)
        .order('tanggal', { ascending: false });
    historyAll = data || [];

    // Reset pagina su refresh lista (dopo save/delete/merge)
    historyPage = 1;
    renderHistoryPage();
}

function renderHistoryPage() {
    const grid = document.getElementById('historyGrid');
    const pag = document.getElementById('historyPagination');
    const total = historyAll.length;

    if (!grid) return;
    if (!total) {
        grid.innerHTML = '<div style="color:#ccc; text-align:center; grid-column:1/-1;">Belum ada riwayat.</div>';
        if (pag) pag.style.display = 'none';
        return;
    }

    const totalPages = Math.max(1, Math.ceil(total / HISTORY_PER_PAGE));
    if (historyPage > totalPages) historyPage = totalPages;
    if (historyPage < 1) historyPage = 1;

    const start = (historyPage - 1) * HISTORY_PER_PAGE;
    const pageItems = historyAll.slice(start, start + HISTORY_PER_PAGE);

    grid.innerHTML = pageItems.map((item, i) => {
        const absIndex = start + i; // warna tetap konsisten fra pagina
        return `
        <div class="history-card-color variant-${absIndex % 4}" onclick="window.loadSessionForEdit('${item.id}')">
            <div style="font-weight:bold; font-size:1.1rem; opacity:0.9;">
                <i class="fas fa-calendar-alt"></i> ${new Date(item.tanggal).toLocaleDateString('id-ID', {day:'numeric', month:'short'})}
            </div>
            <div style="font-size:1.1rem; font-weight:700; margin-top:8px;">
                ${item.materi_private?.judul || 'Tanpa Judul'}
            </div>
            <div style="font-size:0.8rem; margin-top:15px; text-align:right; opacity:0.8;">
                Edit <i class="fas fa-arrow-right"></i>
            </div>
        </div>`;
    }).join('') + `\n<div class="history-page-info" style="display:block; text-align:right; color:#94a3b8; font-size:0.72rem; grid-column:1/-1; padding-top:4px;">
        Pagina ${historyPage} / ${totalPages} · ${total} sesi
    </div>`;

    // Render paginasi se più di 1 pagina
    if (totalPages > 1) {
        let btns = '';
        for (let p = 1; p <= totalPages; p++) {
            btns += `<button class="history-page-btn ${p === historyPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
        }
        pag.innerHTML = `
            <button class="history-page-btn" data-page="prev" ${historyPage === 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i></button>
            ${btns}
            <button class="history-page-btn" data-page="next" ${historyPage === totalPages ? 'disabled' : ''}><i class="fas fa-chevron-right"></i></button>
        `;
        pag.style.display = 'flex';
        pag.onclick = (e) => {
            const btn = e.target.closest('.history-page-btn');
            if (!btn || btn.disabled) return;
            const val = btn.dataset.page;
            if (val === 'prev') historyPage = Math.max(1, historyPage - 1);
            else if (val === 'next') historyPage = Math.min(totalPages, historyPage + 1);
            else historyPage = Number(val);
            renderHistoryPage();
        };
    } else if (pag) {
        pag.style.display = 'none';
    }
}
window.renderHistoryPage = renderHistoryPage;

// --- SAVE SESSION ---
async function savePertemuan() {
    const tgl = document.getElementById('tglPertemuan').value;
    const guru = document.getElementById('pilihGuru').value; 
    const materiText = document.getElementById('materiUtama').value.trim();
    const subSelVal = document.getElementById('pilihSubLevel')?.value;
    if (subSelVal !== undefined) subLevelId = subSelVal || null;

    if (!tgl || !materiText) return showPrivateToast("Isi tanggal dan materi terlebih dahulu.", "error");

    const btn = document.getElementById('btnSimpanSesi');
    btn.innerHTML = "<i class='fas fa-spinner fa-spin'></i> Menyimpan..."; 
    btn.disabled = true;

    try {
        let materiId = null;
        const materiPayload = { judul: materiText, level_id: levelId };
        if (subLevelId) materiPayload.sub_level_id = subLevelId;

        // Case-Insensitive Check untuk Materi
        let materiQuery = supabase.from('materi_private')
            .select('id')
            .eq('level_id', levelId)
            .ilike('judul', materiText);
        if (subLevelId) materiQuery = materiQuery.eq('sub_level_id', subLevelId);

        const { data: existM } = await materiQuery.maybeSingle();
        
        if (existM) {
            materiId = existM.id;
        } else {
            const { data: newM } = await supabase.from('materi_private')
                .insert(materiPayload).select('id').single();
            materiId = newM.id;
        }

        const payload = { 
            class_id: classId, 
            tanggal: tgl, 
            teacher_id: guru || null, 
            materi_id: materiId,
            jumlah_sesi: Number(document.getElementById('jumlahSesi')?.value) || 1
        };
        
        if (currentSessionId) {
            await supabase.from('pertemuan_private').update(payload).eq('id', currentSessionId);
        } else {
            const { data: newS } = await supabase.from('pertemuan_private').insert(payload).select('id').single();
            currentSessionId = newS.id;
        }

        updateSessionStatus("AKTIF", true);
        updateAdminPanel(); // Tampilkan tombol admin jika super_admin
        document.getElementById("btn-reset-mode").style.display = 'block';
        
        // Manual Toggle Accordion
        const setup = document.getElementById("setup-form");
        if(setup.style.display !== 'none') toggleAccordion("setup-form", "icon-setup");
        
        const target = document.getElementById("target-container");
        if(target.style.display === 'none') toggleAccordion("target-container", "icon-target");

        // [TABLE-FIRST] Kartu siswa langsung tampil tanpa menunggu target.
        // Target kosong sudah ditangani renderStudentCards ('Belum ada target').
        if(studentList.length > 0) {
            renderStudentCards();
            document.getElementById('monitoringSection').style.display = 'block';
        }
        
        loadHistory();
        await refreshBillingPeriodStatus();
        showPrivateToast("Sesi berhasil disimpan.", "success");

    } catch (e) { showPrivateToast("Gagal menyimpan sesi: " + e.message, "error"); }
    finally { 
        btn.innerHTML = '<i class="fas fa-check"></i> SESI AKTIF'; 
        btn.disabled = false; 
    }
}

// --- SAVE TARGETS ---
async function saveTargetAch() {
    if (!currentSessionId) return showPrivateToast("Simpan sesi terlebih dahulu.", "error");
    if (sessionTargets.length === 0) return showPrivateToast("Tambahkan minimal satu target.", "error");

    const btn = document.getElementById('btnSimpanTarget');
    btn.innerHTML = "<i class='fas fa-spinner fa-spin'></i> Menyimpan..."; 
    btn.disabled = true;

    try {
        for (let i = 0; i < sessionTargets.length; i++) {
            let t = sessionTargets[i];
            if (t.id) continue; 

            let achId = null;
            const achPayload = { main_achievement: t.main, sub_achievement: t.sub, level_id: levelId };
            if (subLevelId) achPayload.sub_level_id = subLevelId;

            let achQuery = supabase.from('achievement_private')
                .select('id')
                .eq('main_achievement', t.main)
                .eq('level_id', levelId);
            if (subLevelId) achQuery = achQuery.eq('sub_level_id', subLevelId);

            const { data: existParent } = await achQuery.maybeSingle();
            
            if (existParent) {
                achId = existParent.id;
            } else {
                const { data: newAch } = await supabase.from('achievement_private')
                    .insert(achPayload).select('id').single();
                achId = newAch.id;
            }

            // Link ke Pertemuan
            const { data: existLink } = await supabase.from('achievement_target')
                .select('id').eq('pertemuan_id', currentSessionId).eq('achievement_id', achId).eq('catatan', t.sub).maybeSingle();

            if (!existLink) {
                await supabase.from('achievement_target').insert({ pertemuan_id: currentSessionId, achievement_id: achId, catatan: t.sub });
            }
            sessionTargets[i].id = achId;
        }

        // Tutup input target, buka monitoring
        if(document.getElementById("target-container").style.display !== 'none') {
            toggleAccordion("target-container", "icon-target");
        }
        
        document.getElementById('input-target-area').style.display = 'none';
        document.getElementById('btnSimpanTarget').style.display = 'none';
        document.getElementById('btnTambahLagi').style.display = 'block';
        
        renderTargetListUI();
        renderStudentCards(); // Render kartu penilaian
        document.getElementById('monitoringSection').style.display = 'block';
        showPrivateToast("Target berhasil disimpan.", "success");

    } catch (e) { showPrivateToast("Gagal menyimpan target: " + e.message, "error"); }
    finally { 
        btn.innerHTML = '<i class="fas fa-save"></i> SIMPAN TARGET KE DATABASE'; 
        btn.disabled = false; 
    }
}

// --- SAVE INDIVIDUAL ---
window.saveMonitoringIndividual = async (studentId) => {
    if (!currentSessionId) return showPrivateToast("Sesi belum aktif. Simpan sesi terlebih dahulu.", "error");
    
    // Auto-save target jika ada yang belum tersimpan
    const unsaved = sessionTargets.some(t => !t.id);
    if(unsaved) await saveTargetAch();

    const btn = document.getElementById(`btn-save-${studentId}`);
    const oriText = btn.innerHTML;
    btn.innerHTML = "<i class='fas fa-spinner fa-spin'></i>";
    
    try {
        const sikap = document.getElementById(`sikap_${studentId}`).value;
        const fokus = document.getElementById(`fokus_${studentId}`).value;
        const cat = document.getElementById(`cat_${studentId}`).value;

        // Upsert Attendance
        const { data: exist } = await supabase.from('attendance_private').select('id')
            .eq('pertemuan_id', currentSessionId).eq('student_id', studentId).maybeSingle();
        
        const payload = {
            pertemuan_id: currentSessionId,
            student_id: studentId,
            sikap: sikap === '' ? null : parseInt(sikap),
            fokus: fokus === '' ? null : parseInt(fokus),
            catatan: cat
        };
        
        if (exist) await supabase.from('attendance_private').update(payload).eq('id', exist.id);
        else await supabase.from('attendance_private').insert(payload);
        attendanceMap[studentId] = payload;

        // Upsert Scores (Achievement)
        const container = document.getElementById(`starsContainer-${studentId}`);
        const rows = container.querySelectorAll('.trophy-row');
        
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const score = parseInt(row.getAttribute('data-score') || "0");
            const targetObj = sessionTargets[i];
            
            if (targetObj && targetObj.id) {
                // Simpan ke achievementScoreMap lokal agar sinkron
                achievementScoreMap[`${studentId}_${targetObj.id}`] = score;

                const { data: existScore } = await supabase.from('achievement_pertemuan')
                    .select('id').eq('pertemuan_id', currentSessionId).eq('student_id', studentId).eq('achievement_id', targetObj.id).maybeSingle();
                
                if (existScore) await supabase.from('achievement_pertemuan').update({ indikator: score }).eq('id', existScore.id);
                else await supabase.from('achievement_pertemuan').insert({ pertemuan_id: currentSessionId, student_id: studentId, achievement_id: targetObj.id, indikator: score });
            }
        }
        
        // Reset Button Style (Clean State)
        dirtyStudentIds.delete(studentId);
        updateDirtyStatus();
        btn.classList.remove('unsaved');
        btn.innerHTML = '<i class="fas fa-check"></i> TERSIMPAN';
        renderStudentCards();
        showPrivateToast("Nilai siswa berhasil disimpan.", "success");
        setTimeout(() => btn.innerHTML = '<i class="fas fa-save"></i> SIMPAN NILAI', 2000);

    } catch (e) { 
        showPrivateToast("Gagal menyimpan nilai: " + e.message, "error");
        btn.innerHTML = oriText;
    }
};

// ==========================================
// 5. UI RENDERERS (FIXED GHOSTING)
// ==========================================

function renderStudentCards() {
    const container = document.getElementById('studentContainer');
    container.innerHTML = "";
    if (studentList.length === 0) return container.innerHTML = "<div style='text-align:center; padding:20px; color:#999;'>Belum ada siswa di kelas ini.</div>";
    updateDirtyStatus();

    studentList.forEach((s, index) => {
        const savedData = attendanceMap[s.id] || {}; 
        const sikapVal = savedData.sikap != null ? String(savedData.sikap) : "";
        const fokusVal = savedData.fokus != null ? String(savedData.fokus) : "";
        const isUnrated = savedData.sikap == null || savedData.fokus == null;
        const studentName = escapeHtml(s.name || "Tanpa Nama");
        const variantClass = `variant-${index % 4}`;

        // BUILD TROPHY HTML DIRECTLY WITH CORRECT CLASS (No setTimeout needed)
        const trophyHTML = sessionTargets.length === 0 ? 
            `<div style="text-align:center; color:rgba(255,255,255,0.7); font-size:0.85rem;">Belum ada target</div>` :
            sessionTargets.map((target, idx) => {
                // Ambil nilai tersimpan
                const key = `${s.id}_${target.id}`;
                const score = achievementScoreMap[key] || 0;
                
                let iconClass = '';
                if(score == 1) iconClass = 'bronze';
                else if(score == 2) iconClass = 'silver';
                else if(score == 3) iconClass = 'gold';
                
                let text = "Belum";
                if(score == 1) text = "Cukup";
                else if(score == 2) text = "Baik";
                else if(score == 3) text = "Mahir";

                return `
                <div class="trophy-row" data-score="${score}" data-ach-id="${target.id || ''}">
                    <span style="flex:1; padding-right:10px; font-size:0.9rem;">${target.sub}</span>
                    <div style="display:flex; align-items:center; gap:5px;">
                        <span class="score-label" style="font-size:0.75rem; opacity:0.8;">${text}</span>
                        <i class="fas fa-trophy trophy-icon ${iconClass}" onclick="window.toggleTrophy(this, '${s.id}')"></i>
                    </div>
                </div>`;
            }).join('');

        container.innerHTML += `
            <div class="std-card ${variantClass}">
                <div class="std-header">
                    <i class="fas fa-user-astronaut" style="font-size:1.8rem;"></i>
                    <div>
                        <div class="std-name">${studentName}</div>
                        ${isUnrated ? '<span class="unrated-badge">BELUM DINILAI</span>' : '<span class="rated-badge">SUDAH DINILAI</span>'}
                    </div>
                </div>
                
                <div class="std-body">
                    <div style="display:flex; gap:15px; margin-bottom:15px;">
                        <div style="flex:1;">
                            <label style="font-size:0.75rem; opacity:0.9; color:white; display:block; margin-bottom:3px;">SIKAP</label>
                            <select id="sikap_${s.id}" onchange="window.markDirty('${s.id}')">
                                <option value="" ${sikapVal === "" ? "selected" : ""}>Belum dinilai</option>
                                <option value="5" ${sikapVal==="5"?"selected":""}>🤩 (5) Sangat Baik</option>
                                <option value="4" ${sikapVal==="4"?"selected":""}>👍 (4) Baik</option>
                                <option value="3" ${sikapVal==="3"?"selected":""}>🙂 (3) Cukup</option>
                                <option value="2" ${sikapVal==="2"?"selected":""}>🤐 (2) Kurang</option>
                                <option value="1" ${sikapVal==="1"?"selected":""}>❌ (1) Buruk</option>
                            </select>
                        </div>
                        <div style="flex:1;">
                            <label style="font-size:0.75rem; opacity:0.9; color:white; display:block; margin-bottom:3px;">FOKUS</label>
                            <select id="fokus_${s.id}" onchange="window.markDirty('${s.id}')">
                                <option value="" ${fokusVal === "" ? "selected" : ""}>Belum dinilai</option>
                                <option value="3" ${fokusVal==="3"?"selected":""}>🔥 (3) Penuh</option>
                                <option value="2" ${fokusVal==="2"?"selected":""}>🙂 (2) Biasa</option>
                                <option value="1" ${fokusVal==="1"?"selected":""}>😵 (1) Tidak Fokus</option>
                            </select>
                        </div>
                    </div>

                    <div id="starsContainer-${s.id}" style="margin-top:10px;">${trophyHTML}</div>
                    
                    <textarea id="cat_${s.id}" class="std-note" rows="2" placeholder="Catatan khusus..." oninput="window.markDirty('${s.id}')">${savedData.catatan || ""}</textarea>
                    
                    <button id="btn-save-${s.id}" onclick="saveMonitoringIndividual('${s.id}')" class="btn-save-std">
                        <i class="fas fa-save"></i> SIMPAN NILAI
                    </button>
                </div>
            </div>
        `;
    });
}

// --- TROPHY LOGIC ---
window.toggleTrophy = (el, studentId) => {
    const row = el.closest('.trophy-row');
    let score = parseInt(row.getAttribute('data-score') || "0");
    score = (score + 1) % 4; // Cycle 0-3
    row.setAttribute('data-score', score);
    
    // Update Visual Immediately
    const label = row.querySelector('.score-label');
    el.classList.remove('bronze', 'silver', 'gold');
    let text = "Belum";
    if (score === 1) { el.classList.add('bronze'); text = "Cukup"; }
    else if (score === 2) { el.classList.add('silver'); text = "Baik"; }
    else if (score === 3) { el.classList.add('gold'); text = "Mahir"; }
    if(label) label.innerText = text;

    // Mark Card as Dirty (Unsaved)
    window.markDirty(studentId);
};

window.markDirty = (studentId) => {
    dirtyStudentIds.add(studentId);
    const btn = document.getElementById(`btn-save-${studentId}`);
    if(btn) {
        btn.classList.add('unsaved');
        btn.innerHTML = '<i class="fas fa-exclamation-circle"></i> BELUM DISIMPAN';
    }
    updateDirtyStatus();
};

function updateDirtyStatus() {
    const status = document.getElementById('dirty-save-status');
    if (!status) return;
    if (dirtyStudentIds.size > 0) {
        status.className = 'save-status dirty';
        status.innerHTML = `<i class="fas fa-circle-exclamation"></i> ${dirtyStudentIds.size} siswa belum disimpan`;
    } else {
        status.className = 'save-status clean';
        status.innerHTML = '<i class="fas fa-circle-check"></i> Tidak ada perubahan baru';
    }
}

// ==========================================
// 6. HELPER & UTILS
// ==========================================

async function loadSessionForEdit(sessionId) {
    if (dirtyStudentIds.size > 0 && currentSessionId && currentSessionId !== sessionId) {
        const confirmed = await showAdminConfirm({
            icon: 'danger',
            title: 'Ada Nilai Belum Disimpan',
            body: `${dirtyStudentIds.size} siswa memiliki perubahan yang belum disimpan. Pindah sesi akan membuang perubahan tersebut.`,
            confirmLabel: 'Pindah Sesi',
            confirmClass: 'btn-modal-danger'
        });
        if (!confirmed) return;
    }
    
    currentSessionId = sessionId;
    dirtyStudentIds.clear();
    sessionTargets = [];
    attendanceMap = {};
    achievementScoreMap = {};

    try {
        const { data } = await supabase.from('pertemuan_private').select('*, materi_private(judul, sub_level_id)').eq('id', sessionId).single();
        if(data) {
            document.getElementById('tglPertemuan').value = data.tanggal;
            if(data.teacher_id) document.getElementById('pilihGuru').value = String(data.teacher_id);
            document.getElementById('materiUtama').value = data.materi_private?.judul || "";
            const jumlahSel = document.getElementById('jumlahSesi');
            if (jumlahSel) jumlahSel.value = String(data.jumlah_sesi || 1);

            if (data.materi_private?.sub_level_id) {
                const subSel = document.getElementById('pilihSubLevel');
                if (subSel) {
                    subSel.value = data.materi_private.sub_level_id;
                    subSel.dispatchEvent(new Event('change'));
                }
            }
            updateSessionStatus("EDIT MODE", true);
            updateAdminPanel(); // Tampilkan tombol admin jika super_admin
            document.getElementById("btn-reset-mode").style.display = 'block';
            
            // Accordion Logic: Setup Open
            const setup = document.getElementById("setup-form");
            const icon = document.getElementById("icon-setup");
            setup.style.display = 'block';
            icon.classList.add('rotate-icon');
        }

        const { data: targets } = await supabase.from('achievement_target').select(`achievement_id, catatan, achievement_private(main_achievement)`).eq('pertemuan_id', sessionId);
        if(targets) {
            sessionTargets = targets.map(t => ({
                id: t.achievement_id, main: t.achievement_private?.main_achievement, sub: t.catatan
            }));
        }

        const { data: att } = await supabase.from('attendance_private').select('*').eq('pertemuan_id', sessionId);
        if(att) att.forEach(r => attendanceMap[r.student_id] = r);

        const { data: sc } = await supabase.from('achievement_pertemuan').select('*').eq('pertemuan_id', sessionId);
        if(sc) sc.forEach(r => achievementScoreMap[`${r.student_id}_${r.achievement_id}`] = r.indikator);

        document.getElementById('input-target-area').style.display = 'none';
        document.getElementById('btnSimpanTarget').style.display = 'none';
        document.getElementById('btnTambahLagi').style.display = 'block';
        
        renderTargetListUI();
        renderStudentCards();
        document.getElementById('monitoringSection').style.display = 'block';
        await refreshBillingPeriodStatus();
        
        window.scrollTo({top:0, behavior:'smooth'});

    } catch(e) { console.error(e); }
}
window.loadSessionForEdit = loadSessionForEdit;

function resetToNewMode() {
    currentSessionId = null;
    dirtyStudentIds.clear();
    sessionTargets = [];
    attendanceMap = {};
    achievementScoreMap = {};
    
    document.getElementById('tglPertemuan').valueAsDate = new Date();
    document.getElementById('materiUtama').value = "";
    const jumlahSel = document.getElementById('jumlahSesi');
    if (jumlahSel) jumlahSel.value = '1';
    updateSessionStatus("BARU", false);
    updateAdminPanel(); // sembunyikan panel admin (tidak ada sesi)
    
    document.getElementById("btn-reset-mode").style.display = 'none';
    document.getElementById("monitoringSection").style.display = 'none';
    
    document.getElementById('input-target-area').style.display = 'block';
    document.getElementById('btnSimpanTarget').style.display = 'none';
    document.getElementById('btnTambahLagi').style.display = 'none';
    
    renderTargetListUI();

    // Reset suggestion & badge materi
    const suggBox = document.getElementById('materiSuggestionBox');
    if (suggBox) suggBox.style.display = 'none';
    const badge = document.getElementById('materiStatusBadge');
    if (badge) { badge.className = 'materi-status hidden'; badge.innerHTML = ''; }
}

function resetSmartInput() {
    const mainInput = document.getElementById('mainAchSearch');
    if (mainInput) mainInput.value = "";
    const subManual = document.getElementById('subAchManual');
    if (subManual) subManual.value = "";
    const subSel = document.getElementById('subAchSelect');
    if (subSel) subSel.value = "";
    const container = document.getElementById('subAchContainer');
    if (container) container.style.display = 'none';
}

// --- MATERI PRIVATE AUTOCOMPLETE FUNCTIONS ---

/**
 * Query tabel materi_private berdasarkan keyword, level_id, dan sub_level_id.
 * Menampilkan dropdown suggestion di bawah input #materiUtama.
 */
async function loadMateriPrivateSuggestions(kw) {
    const box = document.getElementById('materiSuggestionBox');
    if (!box) return;

    if (!levelId) {
        if (kw.length >= 2) {
            box.innerHTML = `<div class="materi-sugg-hint"><i class="fas fa-circle-info"></i> Level belum terdeteksi. Coba buka kembali kelas ini.</div>`;
            box.style.display = 'block';
        } else {
            box.style.display = 'none';
        }
        return;
    }
    if (kw.length < 2) { box.style.display = 'none'; return; }

    let query = supabase.from('materi_private')
        .select('judul, sub_levels(name)')
        .eq('level_id', levelId)
        .ilike('judul', `%${kw}%`)
        .limit(6);
    if (subLevelId) query = query.eq('sub_level_id', subLevelId);

    const { data } = await query;

    if (data && data.length) {
        box.innerHTML = `
            <div class="materi-sugg-header"><i class="fas fa-layer-group"></i> Saran Materi Private</div>
            ${data.map(m => `
                <div class="materi-sugg-item" data-title="${escapeHtml(m.judul)}">
                    <span class="materi-sugg-title">${escapeHtml(m.judul)}</span>
                    ${m.sub_levels?.name ? `<span class="materi-sugg-badge">${escapeHtml(m.sub_levels.name)}</span>` : ''}
                </div>
            `).join('')}
        `;
        box.style.display = 'block';
    } else {
        box.innerHTML = `<div class="materi-sugg-hint"><i class="fas fa-plus"></i> Tidak ada yang cocok — akan disimpan sebagai materi <b>BARU</b>.</div>`;
        box.style.display = 'block';
    }
}

/**
 * Cek apakah judul materi sudah ada di DB (exact match, case-insensitive).
 * Tampilkan badge BARU atau TERDAFTAR di bawah input.
 */
async function checkMateriPrivateStatus(kw) {
    const badge = document.getElementById('materiStatusBadge');
    if (!badge) return;
    if (!kw || kw.length < 2 || !levelId) {
        badge.className = 'materi-status hidden';
        badge.innerHTML = '';
        return;
    }
    let q = supabase.from('materi_private')
        .select('id')
        .eq('level_id', levelId)
        .ilike('judul', kw)
        .limit(1);
    if (subLevelId) q = q.eq('sub_level_id', subLevelId);

    const { data } = await q;
    if (data && data.length) {
        badge.className = 'materi-status is-existing';
        badge.innerHTML = `<i class="fas fa-circle-check"></i> Materi terdaftar`;
    } else {
        badge.className = 'materi-status is-new';
        badge.innerHTML = `<i class="fas fa-wand-magic-sparkles"></i> Materi Baru — akan dibuat saat disimpan`;
    }
}

/** Sanitasi teks sebelum disuntik ke HTML (cegah XSS). */
function escapeHtml(text) {
    const NAMES = { 38: 'amp', 60: 'lt', 62: 'gt', 34: 'quot', 39: '#39' };
    return String(text ?? '').replace(/[&<>"']/g, ch => '&' + NAMES[ch.charCodeAt(0)] + ';');
}

// ==========================================
// ADMIN ACTIONS
// ==========================================

/**
 * Konfirmasi & hapus sesi beserta semua data turunannya.
 * Cascade: achievement_pertemuan → achievement_target → attendance_private → pertemuan_private
 */
async function confirmHapusSesi() {
    if (!currentSessionId) return;

    // Hitung data yang akan terhapus untuk warning
    const [resAtt, resScore, resTarget] = await Promise.all([
        supabase.from('attendance_private').select('id', { count: 'exact', head: true }).eq('pertemuan_id', currentSessionId),
        supabase.from('achievement_pertemuan').select('id', { count: 'exact', head: true }).eq('pertemuan_id', currentSessionId),
        supabase.from('achievement_target').select('id', { count: 'exact', head: true }).eq('pertemuan_id', currentSessionId),
    ]);

    const nSiswa = resAtt.count || 0;
    const nScore = resScore.count || 0;
    const nTarget = resTarget.count || 0;

    const tgl = document.getElementById('tglPertemuan').value;
    const materi = document.getElementById('materiUtama').value || '(tanpa materi)';

    const confirmed = await showAdminConfirm({
        icon: 'danger',
        title: 'Hapus Sesi Ini?',
        body: `
            <strong>${new Date(tgl).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}</strong><br>
            Materi: <strong>${escapeHtml(materi)}</strong>
            <div class="warn-box">
                <i class="fas fa-triangle-exclamation"></i> Data yang akan ikut terhapus permanen:
                <ul style="margin:6px 0 0 16px; padding:0;">
                    <li>${nSiswa} catatan kehadiran siswa</li>
                    <li>${nTarget} target capaian sesi</li>
                    <li>${nScore} penilaian achievement siswa</li>
                </ul>
                Tindakan ini <strong>tidak dapat dibatalkan</strong>.
            </div>
        `,
        confirmLabel: 'Ya, Hapus Sesi',
        confirmClass: 'btn-modal-danger',
    });

    if (!confirmed) return;

    const btn = document.getElementById('btnHapusSesi');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    btn.disabled = true;

    try {
        // Cascade delete (urutan penting: anak dulu, baru parent)
        await supabase.from('achievement_pertemuan').delete().eq('pertemuan_id', currentSessionId);
        await supabase.from('achievement_target').delete().eq('pertemuan_id', currentSessionId);
        await supabase.from('attendance_private').delete().eq('pertemuan_id', currentSessionId);
        await supabase.from('pertemuan_private').delete().eq('id', currentSessionId);

        // Reset ke mode baru
        resetToNewMode();
        await loadHistory();
        showPrivateToast("Sesi berhasil dihapus.", "success");
    } catch (err) {
        showPrivateToast("Gagal menghapus sesi: " + err.message, "error");
    } finally {
        btn.innerHTML = '<i class="fas fa-trash-can"></i> Hapus Sesi';
        btn.disabled = false;
    }
}

/**
 * Buka modal Ganti & Merge Materi.
 * User mencari materi TARGET (yang benar), lalu semua pertemuan di kelas ini
 * yang pakai materi LAMA akan di-UPDATE ke materi baru.
 */
async function openMergeModal() {
    if (!currentSessionId) return;

    const materiLama = document.getElementById('materiUtama').value?.trim() || '?';

    // Ambil materi_id yang sedang aktif pada sesi ini
    const { data: sesiData } = await supabase.from('pertemuan_private')
        .select('materi_id').eq('id', currentSessionId).single();
    if (!sesiData?.materi_id) return showPrivateToast("Materi sesi ini belum tersimpan.", "error");

    const materiLamaId = sesiData.materi_id;

    // Hitung berapa pertemuan yang pakai materi lama di kelas ini
    const { count: jumlahPakai } = await supabase.from('pertemuan_private')
        .select('id', { count: 'exact', head: true })
        .eq('class_id', classId)
        .eq('materi_id', materiLamaId);

    let targetMateriId = null;
    let targetMateriJudul = '';

    // Buat elemen modal
    const ov = document.createElement('div');
    ov.className = 'admin-modal-overlay';
    ov.innerHTML = `
        <div class="admin-modal-card">
            <div class="admin-modal-icon icon-merge"><i class="fas fa-code-merge"></i></div>
            <div class="admin-modal-title">Ganti & Merge Materi</div>
            <div class="admin-modal-body">
                Materi saat ini: <strong>${escapeHtml(materiLama)}</strong>
                <div class="info-box">
                    <i class="fas fa-circle-info"></i> Dipakai di <strong>${jumlahPakai || 1} pertemuan</strong> kelas ini.
                    Semua pertemuan tersebut akan diganti ke materi baru yang Anda pilih.
                </div>
                <div class="merge-search-wrap">
                    <input type="text" id="mergeSearchInput" placeholder="Cari materi tujuan..." autocomplete="off">
                    <div id="mergeSuggBox" class="merge-suggestion-box" style="display:none;"></div>
                </div>
                <div id="mergePreview" class="merge-preview"></div>
            </div>
            <div class="admin-modal-actions">
                <button type="button" class="btn-modal-cancel" id="mergeCancelBtn">Batal</button>
                <button type="button" class="btn-modal-merge" id="mergeConfirmBtn" disabled>
                    <i class="fas fa-code-merge"></i> Merge Sekarang
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(ov);

    // Setup search
    let mergeDebounce = null;
    const searchInput = ov.querySelector('#mergeSearchInput');
    const suggBox = ov.querySelector('#mergeSuggBox');
    const preview = ov.querySelector('#mergePreview');
    const confirmBtn = ov.querySelector('#mergeConfirmBtn');

    searchInput.addEventListener('input', () => {
        clearTimeout(mergeDebounce);
        mergeDebounce = setTimeout(async () => {
            const kw = searchInput.value.trim();
            if (kw.length < 2) { suggBox.style.display = 'none'; return; }

            let q = supabase.from('materi_private')
                .select('id, judul, sub_levels(name)')
                .eq('level_id', levelId)
                .ilike('judul', `%${kw}%`)
                .neq('id', materiLamaId) // Jangan tampilkan materi yang sedang aktif
                .limit(8);
            if (subLevelId) q = q.eq('sub_level_id', subLevelId);

            const { data } = await q;
            if (!data?.length) {
                suggBox.innerHTML = `<div style="padding:10px 12px; font-size:0.8rem; color:#94a3b8;">Tidak ditemukan. Pastikan materi sudah terdaftar di level ini.</div>`;
            } else {
                suggBox.innerHTML = data.map(m => `
                    <div class="merge-sugg-item" data-id="${m.id}" data-judul="${escapeHtml(m.judul)}">
                        <span>${escapeHtml(m.judul)}</span>
                        ${m.sub_levels?.name ? `<span style="font-size:0.7rem; color:#2563eb; background:#dbeafe; padding:2px 7px; border-radius:12px;">${escapeHtml(m.sub_levels.name)}</span>` : ''}
                    </div>
                `).join('');
            }
            suggBox.style.display = 'block';
        }, 300);
    });

    // Klik item saran
    suggBox.addEventListener('click', (e) => {
        const item = e.target.closest('.merge-sugg-item');
        if (!item) return;
        targetMateriId = item.dataset.id;
        targetMateriJudul = item.dataset.judul;
        searchInput.value = targetMateriJudul;
        suggBox.style.display = 'none';
        preview.innerHTML = `<i class="fas fa-check-circle"></i> Materi tujuan: <strong>${escapeHtml(targetMateriJudul)}</strong><br>
            <span style="opacity:0.8;">${jumlahPakai || 1} pertemuan akan diperbarui.</span>`;
        preview.style.display = 'block';
        confirmBtn.disabled = false;
    });

    // Tutup modal saat klik luar
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
    ov.querySelector('#mergeCancelBtn').onclick = () => ov.remove();

    // Konfirmasi merge
    confirmBtn.onclick = async () => {
        if (!targetMateriId) return;
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';
        confirmBtn.disabled = true;

        try {
            // UPDATE semua pertemuan di kelas ini yang pakai materi lama
            const { error } = await supabase.from('pertemuan_private')
                .update({ materi_id: targetMateriId })
                .eq('class_id', classId)
                .eq('materi_id', materiLamaId);

            if (error) throw error;

            // Update form sesi saat ini juga
            document.getElementById('materiUtama').value = targetMateriJudul;

            ov.remove();
            await loadHistory();
            // Reload sesi agar UI sinkron
            await window.loadSessionForEdit(currentSessionId);
            showPrivateToast(`Berhasil! ${jumlahPakai || 1} pertemuan diperbarui.`, "success");
        } catch (err) {
            showPrivateToast("Gagal merge materi: " + err.message, "error");
            confirmBtn.innerHTML = '<i class="fas fa-code-merge"></i> Merge Sekarang';
            confirmBtn.disabled = false;
        }
    };

    // Fokus ke search setelah modal muncul
    setTimeout(() => searchInput.focus(), 100);
}

/**
 * Helper: tampilkan modal konfirmasi admin yang bisa dikustomisasi.
 * Returns Promise<boolean>
 */
function showPrivateToast(message, type = "success") {
    let container = document.getElementById("mp-toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "mp-toast-container";
        container.className = "mp-toast-container";
        document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `mp-toast ${type === "error" ? "error" : "success"}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

function showAdminConfirm({ icon, title, body, confirmLabel, confirmClass }) {
    return new Promise((resolve) => {
        const ov = document.createElement('div');
        ov.className = 'admin-modal-overlay';
        ov.innerHTML = `
            <div class="admin-modal-card">
                <div class="admin-modal-icon icon-${icon}">
                    <i class="fas fa-${icon === 'danger' ? 'triangle-exclamation' : 'circle-info'}"></i>
                </div>
                <div class="admin-modal-title">${title}</div>
                <div class="admin-modal-body">${body}</div>
                <div class="admin-modal-actions">
                    <button type="button" class="btn-modal-cancel" id="ac-cancel">Batal</button>
                    <button type="button" class="${confirmClass}" id="ac-confirm">${confirmLabel}</button>
                </div>
            </div>
        `;
        const done = (val) => { ov.remove(); resolve(val); };
        ov.querySelector('#ac-cancel').onclick = () => done(false);
        ov.querySelector('#ac-confirm').onclick = () => done(true);
        ov.addEventListener('click', (e) => { if (e.target === ov) done(false); });
        document.body.appendChild(ov);
    });
}

function setupMainAchSearch() {
    const input = document.getElementById('mainAchSearch');
    const box = document.getElementById('achSuggestionBox');
    
    input.addEventListener('input', async (e) => {
        const key = e.target.value.trim();
        if(key.length < 2) { box.style.display = 'none'; return; }
        
        let achQuery = supabase.from('achievement_private')
            .select('main_achievement, sub_achievement')
            .eq('level_id', levelId);
        if (subLevelId) achQuery = achQuery.eq('sub_level_id', subLevelId);
        
        const { data } = await achQuery.ilike('main_achievement', `%${key}%`).limit(10);
        
        if(!data || !data.length) {
            box.innerHTML = `<div class="suggestion-item" onclick="selectNewMain('${key}')">➕ Buat Baru: "${key}"</div>`;
        } else {
            const unique = {};
            data.forEach(d => {
                if(!unique[d.main_achievement]) unique[d.main_achievement] = [];
                if(d.sub_achievement) unique[d.main_achievement].push(...d.sub_achievement.split('\n'));
            });
            
            box.innerHTML = Object.entries(unique).map(([main, subs]) => `
                <div class="suggestion-item" onclick='selectMainAch("${main}", ${JSON.stringify(subs)})'>
                    <strong>${main}</strong> <small>(${subs.length} detail)</small>
                </div>
            `).join('');
        }
        box.style.display = 'block';
    });
}

window.selectMainAch = (main, subs) => {
    document.getElementById('mainAchSearch').value = main;
    document.getElementById('achSuggestionBox').style.display = 'none';
    
    const sel = document.getElementById('subAchSelect');
    document.getElementById('subAchContainer').style.display = 'block';
    
    if(subs.length) {
        sel.innerHTML = '<option value="">-- Pilih Detail --</option>' + subs.map(s=>`<option>${s}</option>`).join('');
        sel.style.display = 'block';
        document.getElementById('subAchManual').style.display = 'none';
    } else {
        toggleManualSub();
    }
};

window.selectNewMain = (main) => {
    document.getElementById('mainAchSearch').value = main;
    document.getElementById('achSuggestionBox').style.display = 'none';
    document.getElementById('subAchContainer').style.display = 'block';
    toggleManualSub();
};

function toggleManualSub() {
    document.getElementById('subAchSelect').style.display = 'none';
    document.getElementById('subAchManual').style.display = 'block';
    document.getElementById('subAchManual').focus();
}

function addAchievementToTarget() {
    const main = document.getElementById('mainAchSearch').value.trim();
    let sub = document.getElementById('subAchSelect').value;
    if(document.getElementById('subAchManual').style.display !== 'none') {
        sub = document.getElementById('subAchManual').value.trim();
    }
    
    if(!main || !sub) return showPrivateToast("Lengkapi topik utama dan detail target.", "error");
    
    sessionTargets.push({ main, sub, id: null });
    renderTargetListUI();
    document.getElementById('btnSimpanTarget').style.display = 'block';
    
    document.getElementById('subAchManual').value = "";
    document.getElementById('subAchSelect').value = "";
    document.getElementById('subAchContainer').style.display = 'none';
    document.getElementById('mainAchSearch').value = "";
    document.getElementById('mainAchSearch').focus();
}

function renderTargetListUI() {
    const list = document.getElementById('targetList');
    if(!sessionTargets.length) return list.innerHTML = '<div style="text-align:center; color:#999;">Belum ada target.</div>';
    
    list.innerHTML = sessionTargets.map((t, i) => `
        <div class="target-item-row">
            <span><b>${t.main}</b> - ${t.sub}</span>
            <button onclick="window.removeTarget(${i})" style="border:none; color:#ef4444; background:none; cursor:pointer;"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
}

window.removeTarget = async (i) => {
    const confirmed = await showAdminConfirm({
        icon: 'danger',
        title: 'Hapus Target?',
        body: 'Target ini akan dihapus dari sesi saat ini.',
        confirmLabel: 'Hapus Target',
        confirmClass: 'btn-modal-danger'
    });
    if (confirmed) {
        sessionTargets.splice(i, 1);
        renderTargetListUI();
    }
};

function toggleAccordion(id, iconId) {
    const el = document.getElementById(id);
    const icon = document.getElementById(iconId);
    const isHidden = el.style.display === 'none';
    el.style.display = isHidden ? 'block' : 'none';
    if(isHidden) icon.classList.add('rotate-icon');
    else icon.classList.remove('rotate-icon');
}

function updateSessionStatus(text, isActive) {
    const badge = document.getElementById('session-status');
    badge.textContent = text;
    badge.style.color = isActive ? '#2ecc71' : '#aaa';
    badge.style.borderColor = isActive ? '#2ecc71' : '#ddd';
}