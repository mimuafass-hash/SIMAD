import {
  DokumenKegiatan,
  MadrasahDatabase,
  Student,
  SuratKeluar,
  SuratMasuk,
  Teacher,
} from '../types/madrasah';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], {type: mimeType});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportStudentsToCsv(students: Student[], schoolName: string) {
  const headers = [
    'No',
    'NISN',
    'NIS',
    'NIK',
    'Nama Lengkap',
    'L/P',
    'Tempat Lahir',
    'Tanggal Lahir',
    'Kelas',
    'Tahun Masuk',
    'Nama Ayah',
    'Nama Ibu',
    'Nama Wali',
    'No HP Wali',
    'Alamat',
    'Status',
  ];
  const rows = students.map((s, idx) =>
    [
      idx + 1,
      s.nisn,
      s.nis,
      s.nik || '',
      s.nama,
      s.jenisKelamin,
      s.tempatLahir,
      s.tanggalLahir,
      s.kelas,
      s.tahunMasuk,
      s.namaAyah || '',
      s.namaIbu || '',
      s.namaWali,
      s.teleponWali,
      s.alamat,
      s.status,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`data-siswa-${slug}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportTeachersToCsv(teachers: Teacher[], schoolName: string) {
  const headers = [
    'No',
    'NIP/NUPTK',
    'Nama Lengkap',
    'L/P',
    'Tempat Lahir',
    'Tanggal Lahir',
    'Pendidikan Terakhir',
    'Jabatan',
    'Mata Pelajaran',
    'Status Kepegawaian',
    'Sertifikasi',
    'No HP',
    'Email',
    'Alamat',
    'Tahun Mulai Tugas',
    'Status',
  ];
  const rows = teachers.map((t, idx) =>
    [
      idx + 1,
      t.nipOrNuptk,
      t.nama,
      t.jenisKelamin,
      t.tempatLahir,
      t.tanggalLahir,
      t.pendidikanTerakhir,
      t.jabatan,
      t.mataPelajaran,
      t.statusKepegawaian,
      t.sertifikasi,
      t.telepon,
      t.email,
      t.alamat,
      t.tahunMulaiTugas,
      t.status,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`data-guru-${slug}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportIncomingLettersToCsv(letters: SuratMasuk[], schoolName: string) {
  const headers = [
    'No',
    'Nomor Agenda',
    'Nomor Surat',
    'Tanggal Surat',
    'Tanggal Diterima',
    'Pengirim',
    'Perihal',
    'Kategori',
    'Sifat',
    'Disposisi',
    'Status',
    'Keterangan',
  ];
  const rows = letters.map((item, idx) =>
    [
      idx + 1,
      item.nomorAgenda,
      item.nomorSurat,
      item.tanggalSurat,
      item.tanggalDiterima,
      item.pengirim,
      item.perihal,
      item.kategori,
      item.sifat,
      item.disposisi,
      item.status,
      item.keterangan,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`surat-masuk-${slug}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportOutgoingLettersToCsv(letters: SuratKeluar[], schoolName: string) {
  const headers = [
    'No',
    'Nomor Surat',
    'Tanggal Surat',
    'Tujuan',
    'Perihal',
    'Kategori',
    'Penandatangan',
    'Pengolah',
    'Status',
    'Keterangan',
  ];
  const rows = letters.map((item, idx) =>
    [
      idx + 1,
      item.nomorSurat,
      item.tanggalSurat,
      item.tujuan,
      item.perihal,
      item.kategori,
      item.penandatangan,
      item.pengolah,
      item.status,
      item.keterangan,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`surat-keluar-${slug}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportActivityDocsToCsv(docs: DokumenKegiatan[], schoolName: string) {
  const headers = [
    'No',
    'Nama Kegiatan',
    'Tanggal Kegiatan',
    'Tempat',
    'Penanggung Jawab',
    'Kategori',
    'Peserta',
    'Status',
    'Lampiran',
    'Ringkasan',
  ];
  const rows = docs.map((item, idx) =>
    [
      idx + 1,
      item.namaKegiatan,
      item.tanggalKegiatan,
      item.tempat,
      item.penanggungJawab,
      item.kategori,
      item.peserta,
      item.status,
      item.lampiranNama || '-',
      item.ringkasan,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`dokumen-kegiatan-${slug}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportJsonBackup(data: MadrasahDatabase) {
  const slug = data.school.namaMadrasah.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const datePart = new Date().toISOString().slice(0, 10);
  triggerDownload(
    `backup-madrasah-${slug}-${datePart}.json`,
    JSON.stringify(data, null, 2),
    'application/json;charset=utf-8;'
  );
}

const SCHOOL_BANNER_PATH = '/assets/aistudio/5fe4e5d1-107f-49eb-82b7-e66df7c53067_52d8f965.png';
const LOGO_MADRASAH_MAJU_PATH =
  '/assets/aistudio/Download_logo_Madrasah_Maju__Bermutu__Mendunia_Kemenag_16ee360b.png';
const LOGO_YAYASAN_PATH = '/assets/aistudio/images_45770de5.png';
const KOP_SURAT_PATH =
  '/assets/aistudio/Gemini_Generated_Image_068dede7202604b5_7960afd5.jpg';

async function loadAssetDataUri(assetPath: string): Promise<string> {
  try {
    const res = await fetch(assetPath);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

export async function downloadStandaloneOfflineHtml(data: MadrasahDatabase) {
  const [bannerDataUri, madrasahMajuDataUri, yayasanDataUri, kopSuratDataUri] = await Promise.all([
    loadAssetDataUri(SCHOOL_BANNER_PATH),
    loadAssetDataUri(LOGO_MADRASAH_MAJU_PATH),
    loadAssetDataUri(LOGO_YAYASAN_PATH),
    loadAssetDataUri(KOP_SURAT_PATH),
  ]);
  const html = buildStandaloneOfflineHtml(
    data,
    bannerDataUri,
    madrasahMajuDataUri,
    yayasanDataUri,
    kopSuratDataUri
  );
  const slug = data.school.namaMadrasah.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`aplikasi-madrasah-${slug}-offline.html`, html, 'text/html;charset=utf-8;');
}

function buildStandaloneOfflineHtml(
  data: MadrasahDatabase,
  bannerDataUri: string,
  madrasahMajuDataUri: string,
  yayasanDataUri: string,
  kopSuratDataUri: string
): string {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');
  const safeBannerAttr = bannerDataUri.replace(/"/g, '&quot;');
  const safeMadrasahMajuAttr = madrasahMajuDataUri.replace(/"/g, '&quot;');
  const safeYayasanAttr = yayasanDataUri.replace(/"/g, '&quot;');
  const safeKopSuratAttr = kopSuratDataUri.replace(/"/g, '&quot;');
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>SIMAD Terintegrasi - ${escapeHtmlText(data.school.namaMadrasah)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: #f8fafc;
    --surface: #ffffff;
    --border: #e2e8f0;
    --ink: #0f172a;
    --muted: #64748b;
    --accent: #0f5132;
    --accent-hover: #0b3d26;
    --danger: #dc2626;
    --success: #16a34a;
    --warning: #d97706;
  }
  body {
    margin: 0;
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    background: var(--bg);
    color: var(--ink);
    line-height: 1.5;
  }
  .mono { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-variant-numeric: tabular-nums; }
  .layout { display: flex; min-height: 100vh; }
  .sidebar {
    width: 260px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    padding: 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    flex-shrink: 0;
  }
  .brand { padding: 4px 10px; }
  .brand-title { font-size: 17px; font-weight: 700; color: var(--ink); margin: 0; }
  .brand-sub { font-size: 12px; color: var(--muted); margin: 4px 0 0; }
  .nav { display: flex; flex-direction: column; gap: 7px; }
  .nav button {
    text-align: left;
    border: 1px solid #d1fae5;
    background: #ecfdf5;
    padding: 10px 12px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    color: #064e3b;
    cursor: pointer;
  }
  .nav button:nth-child(2) { background: #f0fdf4; border-color: #bbf7d0; color: #14532d; }
  .nav button:nth-child(3) { background: #f0fdfa; border-color: #99f6e4; color: #134e4a; }
  .nav button:nth-child(4) { background: #f7fee7; border-color: #d9f99d; color: #365314; }
  .nav button:nth-child(5) { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
  .nav button:nth-child(6) { background: #f0fdf4; border-color: #86efac; color: #14532d; }
  .nav button:nth-child(7) { background: #f0fdfa; border-color: #99f6e4; color: #115e59; }
  .nav button:nth-child(8) { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
  .nav button:hover { filter: brightness(0.97); }
  .nav button.active { background: #0f5132; border-color: #0f5132; color: #ffffff; font-weight: 600; }
  .main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .topbar {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 14px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .breadcrumb { font-size: 14px; font-weight: 600; color: var(--ink); }
  .content { padding: 20px 24px; max-width: 960px; width: 100%; margin: 0 auto; }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
  }
  .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
  .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
  .kpi-label { font-size: 12px; color: var(--muted); font-weight: 500; }
  .kpi-val { font-size: 24px; font-weight: 700; margin: 4px 0 2px; }
  .kpi-sub { font-size: 11px; color: var(--muted); }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--ink);
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn:hover { background: #f8fafc; }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn-primary:hover { background: var(--accent-hover); }
  .btn-danger { color: var(--danger); border-color: #fecaca; }
  .btn-danger:hover { background: #fef2f2; }
  .toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-top: 14px; padding-top: 14px; border-top: 1px solid #f1f5f9; }
  .input, select, textarea {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 11px;
    font-size: 13px;
    color: var(--ink);
    background: #fff;
    width: 100%;
  }
  .input-inline { width: auto; min-width: 200px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; font-size: 12px; color: var(--muted); background: #f8fafc; border-bottom: 1px solid var(--border); padding: 10px 12px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 10px 12px; vertical-align: top; }
  tr:hover td { background: #f8fafc; }
  .text-right { text-align: right; }
  .status-aktif { color: var(--success); font-weight: 600; }
  .status-warn { color: var(--warning); font-weight: 600; }
  .modal-backdrop {
    position: fixed; inset: 0; background: rgba(15,23,42,0.5);
    display: none; align-items: center; justify-content: center; padding: 16px; z-index: 50;
  }
  .modal-backdrop.open { display: flex; }
  .modal {
    background: #fff; border: 1px solid var(--border); border-radius: 12px;
    width: 100%; max-width: 680px; max-height: 90vh; overflow-y: auto; padding: 22px;
  }
  .field-label { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
  .toast {
    position: fixed; right: 20px; bottom: 20px; background: var(--ink); color: #fff;
    padding: 10px 16px; border-radius: 8px; font-size: 13px; display: none; z-index: 60;
  }
  .studio-split { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 16px; align-items: start; margin-bottom: 16px; }
  .print-letter-sheet { width: 100%; max-width: 210mm; min-height: 297mm; margin: 0 auto; box-sizing: border-box; background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 14mm 18mm; font-family: Cambria, Georgia, "Times New Roman", serif; font-size: 12.5px; line-height: 1.38; color: #0f172a; }
  .print-photo-sheet { width: 100%; max-width: 210mm; min-height: 297mm; margin: 0 auto 18px; box-sizing: border-box; background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 14mm 18mm; color: #0f172a; }
  .photo-stack { display: flex; flex-direction: column; gap: 14px; }
  .photo-box { break-inside: avoid; page-break-inside: avoid; display: flex; flex-direction: column; }
  .photo-frame { position: relative; height: 245px; width: 100%; border: 2px dashed #cbd5e1; border-radius: 8px; background: #f8fafc; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .photo-frame.filled { border: 1px solid #cbd5e1; background: #fff; }
  .photo-frame img { width: 100%; height: 100%; object-fit: contain; }
  .photo-frame.cover img { object-fit: cover; }
  .photo-actions { position: absolute; top: 8px; right: 8px; display: flex; gap: 6px; background: rgba(255,255,255,0.95); padding: 4px; border-radius: 8px; border: 1px solid #e2e8f0; }
  @media (max-width: 960px) {
    .layout { flex-direction: column; }
    .sidebar { width: 100%; border-right: 0; border-bottom: 1px solid var(--border); }
    .nav { flex-direction: row; flex-wrap: wrap; }
    .grid-4, .grid-2, .grid-3, .studio-split { grid-template-columns: 1fr; }
    .print-letter-sheet, .print-photo-sheet { min-height: auto; padding: 18px; }
  }
  @media print {
    @page { size: A4 portrait; margin: 14mm 18mm; }
    .no-print, .sidebar, .topbar { display: none !important; }
    html, body { background: #fff !important; width: 210mm; margin: 0 !important; padding: 0 !important; }
    .content { padding: 0 !important; max-width: none !important; width: 100% !important; }
    .card { border: 1px solid #cbd5e1; }
    .studio-split { display: block; }
    .print-letter-sheet { border: 0 !important; border-radius: 0 !important; padding: 0 !important; width: 100% !important; max-width: none !important; min-height: auto !important; margin: 0 !important; font-size: 13pt !important; }
    .print-photo-sheet { border: 0 !important; border-radius: 0 !important; padding: 0 !important; width: 100% !important; max-width: none !important; min-height: auto !important; margin: 0 !important; break-after: page; page-break-after: always; }
    .print-photo-sheet:last-child { break-after: auto !important; page-break-after: auto !important; }
    .photo-frame { height: 75mm !important; border: 1px solid #94a3b8 !important; background: #fff !important; }
    .hide-empty-print { display: none !important; }
    body.printing-letter .layout { display: none !important; }
    body.printing-letter .modal-backdrop { position: static !important; display: block !important; background: #fff !important; padding: 0 !important; }
    body.printing-letter .modal { border: 0 !important; max-width: none !important; max-height: none !important; overflow: visible !important; padding: 0 !important; }
  }
</style>
</head>
<body>
<div class="layout">
  <aside class="sidebar no-print">
    <div class="brand">
      <h1 class="brand-title">SIMAD Terintegrasi</h1>
      <p class="brand-sub" id="sidebar-school-name"></p>
    </div>
    <nav class="nav" id="nav-menu">
      <button type="button" data-tab="dashboard" class="active">Ringkasan</button>
      <button type="button" data-tab="org">Struktur Organisasi</button>
      <button type="button" data-tab="school">Data Sekolah</button>
      <button type="button" data-tab="students">Data Siswa</button>
      <button type="button" data-tab="teachers">Data Guru &amp; Tendik</button>
      <button type="button" data-tab="incoming">Surat Masuk</button>
      <button type="button" data-tab="outgoing">Surat Keluar</button>
      <button type="button" data-tab="activities">Dokumen Kegiatan</button>
      <button type="button" data-tab="backup">Ekspor &amp; Cadangan</button>
    </nav>
  </aside>

  <div class="main">
    <header class="topbar no-print">
      <div class="breadcrumb" id="topbar-title">Madrasah / Ringkasan</div>
      <div style="display:flex;align-items:center;gap:12px;">
        <button type="button" class="btn" onclick="window.print()">Cetak Halaman</button>
      </div>
    </header>
    <main class="content" id="app-content"></main>
  </div>
</div>

<div class="modal-backdrop" id="modal-backdrop">
  <div class="modal" id="modal-body"></div>
</div>
<div class="toast" id="toast"></div>

<script type="application/json" id="initial-data">${safeJson}</script>
<script>
(function() {
  var STORAGE_KEY = 'simad_standalone_offline_v1_' + (JSON.parse(document.getElementById('initial-data').textContent).school.nsm || 'default');
  var state = {
    tab: 'dashboard',
    studentSearch: '',
    studentClass: 'Semua',
    studentStatus: 'Semua',
    teacherSearch: '',
    teacherEmp: 'Semua',
    teacherStatus: 'Semua',
    incomingSearch: '',
    incomingStatus: 'Semua',
    outgoingSearch: '',
    outgoingStatus: 'Semua',
    outgoingEditingId: null,
    outgoingDraft: null,
    outgoingKopMode: 'image',
    outgoingSpacing: 'standar',
    outgoingIdentityOpen: false,
    outgoingSyncMode: 'student',
    outgoingStudentId: '',
    outgoingStudentPickerOpen: false,
    outgoingStudentQuery: '',
    activitySubTab: 'photos',
    activitySearch: '',
    activityStatus: 'Semua'
  };
  var db = loadDb();

  function defaultBlankPhotoPage() {
    var pid = 'photo-page-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5);
    return {
      id: pid,
      judulHalaman: '',
      tanggal: '',
      slots: [
        { id: pid + '-1', imageDataUrl: '', fileName: '', caption: '', fitMode: 'contain' },
        { id: pid + '-2', imageDataUrl: '', fileName: '', caption: '', fitMode: 'contain' },
        { id: pid + '-3', imageDataUrl: '', fileName: '', caption: '', fitMode: 'contain' }
      ]
    };
  }

  function loadDb() {
    var base = JSON.parse(document.getElementById('initial-data').textContent);
    var defMap = {};
    (base.students || []).forEach(function(st) { defMap[st.id] = st; });
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        var parsed = JSON.parse(saved);
        if (Array.isArray(parsed.students)) {
          parsed.students = parsed.students.map(function(st) {
            var def = defMap[st.id] || {};
            return Object.assign({}, st, {
              nik: st.nik != null ? st.nik : (def.nik || ''),
              namaAyah: st.namaAyah != null ? st.namaAyah : (def.namaAyah || ''),
              namaIbu: st.namaIbu != null ? st.namaIbu : (def.namaIbu || '')
            });
          });
        }
        if (!Array.isArray(parsed.incomingLetters)) parsed.incomingLetters = base.incomingLetters || [];
        if (!Array.isArray(parsed.outgoingLetters)) parsed.outgoingLetters = base.outgoingLetters || [];
        if (!Array.isArray(parsed.activityDocs)) parsed.activityDocs = base.activityDocs || [];
        if (!Array.isArray(parsed.activityPhotoPages) || parsed.activityPhotoPages.length === 0) {
          parsed.activityPhotoPages = Array.isArray(base.activityPhotoPages) && base.activityPhotoPages.length > 0 ? base.activityPhotoPages : [defaultBlankPhotoPage()];
        }
        if (!Array.isArray(parsed.orgStructure)) parsed.orgStructure = base.orgStructure || [];
        return parsed;
      }
    } catch (e) {}
    if (!Array.isArray(base.incomingLetters)) base.incomingLetters = [];
    if (!Array.isArray(base.outgoingLetters)) base.outgoingLetters = [];
    if (!Array.isArray(base.activityDocs)) base.activityDocs = [];
    if (!Array.isArray(base.activityPhotoPages) || base.activityPhotoPages.length === 0) base.activityPhotoPages = [defaultBlankPhotoPage()];
    if (!Array.isArray(base.orgStructure)) base.orgStructure = [];
    return base;
  }

  function saveDb(msg) {
    db.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) {}
    if (msg) showToast(msg);
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(window.__tTimer);
    window.__tTimer = setTimeout(function() { el.style.display = 'none'; }, 2600);
  }

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('#nav-menu button').forEach(function(b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    var titles = {
      dashboard: 'Madrasah / Ringkasan',
      org: 'Madrasah / Struktur Organisasi',
      school: 'Madrasah / Data Sekolah',
      students: 'Madrasah / Data Siswa',
      teachers: 'Madrasah / Data Guru & Tendik',
      incoming: 'Madrasah / Surat Masuk',
      outgoing: 'Madrasah / Surat Keluar',
      activities: 'Madrasah / Dokumen Kegiatan',
      backup: 'Madrasah / Ekspor & Cadangan'
    };
    document.getElementById('topbar-title').textContent = titles[tab] || 'Madrasah';
    render();
  }

  document.querySelectorAll('#nav-menu button').forEach(function(btn) {
    btn.addEventListener('click', function() { switchTab(btn.getAttribute('data-tab')); });
  });

  function render() {
    var sNameEl = document.getElementById('sidebar-school-name');
    if (sNameEl) sNameEl.textContent = db.school.namaMadrasah;
    var root = document.getElementById('app-content');
    if (state.tab === 'dashboard') renderDashboard(root);
    else if (state.tab === 'org') renderOrgStructure(root);
    else if (state.tab === 'school') renderSchool(root);
    else if (state.tab === 'students') renderStudents(root);
    else if (state.tab === 'teachers') renderTeachers(root);
    else if (state.tab === 'incoming') renderIncomingLetters(root);
    else if (state.tab === 'outgoing') renderOutgoingLetters(root);
    else if (state.tab === 'activities') renderActivityDocs(root);
    else renderBackup(root);
  }

  function renderDashboard(root) {
    var activeStudents = db.students.filter(function(s) { return s.status === 'Aktif'; });
    var maleS = activeStudents.filter(function(s) { return s.jenisKelamin === 'L'; }).length;
    var femaleS = activeStudents.filter(function(s) { return s.jenisKelamin === 'P'; }).length;
    var activeTeachers = db.teachers.filter(function(t) { return t.status === 'Aktif'; });
    var certT = activeTeachers.filter(function(t) { return t.sertifikasi === 'Sudah'; }).length;

    var classMap = {};
    activeStudents.forEach(function(s) {
      var k = s.kelas || 'Lainnya';
      if (!classMap[k]) classMap[k] = { l: 0, p: 0, total: 0 };
      if (s.jenisKelamin === 'L') classMap[k].l++; else classMap[k].p++;
      classMap[k].total++;
    });
    var classKeys = Object.keys(classMap).sort();

    var classRowsHtml = classKeys.length === 0
      ? '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:24px;">Belum ada siswa aktif</td></tr>'
      : classKeys.map(function(k) {
          var r = classMap[k];
          return '<tr><td><strong>' + esc(k) + '</strong></td><td class="text-right mono">' + r.l + '</td><td class="text-right mono">' + r.p + '</td><td class="text-right mono"><strong>' + r.total + '</strong></td></tr>';
        }).join('');

    var bannerImgHtml = ${safeBannerAttr ? `'${`<div style="width:100%;background:#f1f5f9;"><img src="${safeBannerAttr}" alt="Lingkungan Madrasah" style="display:block;width:100%;height:auto;object-fit:cover;" /></div>`}'` : "''"};
    var leftLogoHtml = ${
      safeYayasanAttr
        ? `'${`<img src="${safeYayasanAttr}" alt="Logo Yayasan" style="width:56px;height:56px;object-fit:contain;flex-shrink:0;" />`}'`
        : "''"
    };
    var rightLogoHtml = ${
      safeMadrasahMajuAttr
        ? `'${`<img src="${safeMadrasahMajuAttr}" alt="Madrasah Maju Bermutu Mendunia" style="height:34px;width:auto;max-width:156px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 1px 2px rgba(255,255,255,0.45));" />`}'`
        : "''"
    };

    root.innerHTML =
      '<div class="card" style="padding:0;overflow:hidden;">' +
        '<div style="padding:16px 20px;background:linear-gradient(90deg,#0f5132 0%,#146c43 55%,#198754 100%);color:#ffffff;display:flex;align-items:flex-start;gap:14px;">' +
          leftLogoHtml +
          '<div style="min-width:0;flex:1;">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;">' +
              '<h2 style="margin:0;font-family:Cambria,Georgia,\\'Times New Roman\\',serif;font-size:24px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;color:#ffffff;">' + esc(String(db.school.namaMadrasah || '').toUpperCase()) + '</h2>' +
              rightLogoHtml +
            '</div>' +
            '<p style="margin:4px 0 0;color:#d1fae5;font-size:13px;">Jenjang ' + esc(db.school.jenjang) + ' · Status ' + esc(db.school.statusSekolah) + ' · Akreditasi ' + esc(db.school.akreditasi) + ' · <span class="mono">NSM ' + esc(db.school.nsm) + ' · NPSN ' + esc(db.school.npsn) + '</span></p>' +
            '<p style="margin:3px 0 0;color:#ecfdf5;font-size:13px;">' + esc(db.school.alamat) + ', ' + esc(db.school.kecamatan) + ', ' + esc(db.school.kabupaten) + '</p>' +
          '</div>' +
        '</div>' +
        bannerImgHtml +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="card" style="margin:0;"><div class="kpi-label">Siswa Aktif</div><div class="kpi-val mono">' + activeStudents.length + '</div><div class="kpi-sub mono">' + maleS + ' L · ' + femaleS + ' P</div></div>' +
        '<div class="card" style="margin:0;"><div class="kpi-label">Guru &amp; Tendik Aktif</div><div class="kpi-val mono">' + activeTeachers.length + '</div><div class="kpi-sub mono">' + certT + ' Tersertifikasi</div></div>' +
        '<div class="card" style="margin:0;"><div class="kpi-label">Rombongan Belajar</div><div class="kpi-val mono">' + classKeys.length + '</div><div class="kpi-sub mono">' + esc(db.school.jumlahRuangKelas) + ' Ruang Kelas</div></div>' +
        '<div class="card" style="margin:0;"><div class="kpi-label">Tahun Ajaran</div><div class="kpi-val mono" style="font-size:22px;">' + esc(db.school.tahunAjaran) + '</div><div class="kpi-sub">Semester ' + esc(db.school.semester) + '</div></div>' +
      '</div>' +
      '<div class="card">' +
        '<h3 style="margin:0 0 12px;font-size:15px;">Rekapitulasi Siswa per Kelas</h3>' +
        '<table><thead><tr><th>Kelas</th><th class="text-right">Laki-laki</th><th class="text-right">Perempuan</th><th class="text-right">Jumlah</th></tr></thead><tbody>' + classRowsHtml + '</tbody></table>' +
      '</div>';
  }

  function renderOrgStructure(root) {
    var s = db.school;
    var list = (db.orgStructure || []).slice().sort(function(a, b) {
      return (a.urutan || 0) - (b.urutan || 0);
    });
    function renderNodeCard(n, isHead) {
      return '<div style="border:' + (isHead ? '2px solid #0f5132' : '1px solid #cbd5e1') + ';border-radius:8px;background:#fff;overflow:hidden;">' +
        '<div style="padding:6px 10px;background:' + (isHead ? '#0f5132' : '#f8fafc') + ';color:' + (isHead ? '#fff' : '#0f172a') + ';font-size:11px;font-weight:700;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<span>' + esc(n.jabatan) + '</span>' +
          '<span class="no-print"><button type="button" data-edit-org="' + esc(n.id) + '" style="border:0;background:transparent;color:inherit;cursor:pointer;font-size:11px;">Edit</button></span>' +
        '</div>' +
        '<div style="padding:8px 10px;">' +
          '<div style="font-size:13px;font-weight:700;">' + esc(n.nama) + '</div>' +
          (n.nipOrNuptk && n.nipOrNuptk !== '-' ? '<div class="mono" style="font-size:11px;color:#64748b;">NIP/NUPTK: ' + esc(n.nipOrNuptk) + '</div>' : '') +
          (n.tugasPokok ? '<div style="font-size:11px;color:#475569;margin-top:3px;">' + esc(n.tugasPokok) + '</div>' : '') +
        '</div>' +
      '</div>';
    }
    function tierHtml(title, level, cols, isHead) {
      var items = list.filter(function(x) { return x.level === level; });
      if (!items.length) return '';
      return '<div style="margin-top:14px;">' +
        '<div style="text-align:center;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:6px;">' + title + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));gap:10px;">' +
          items.map(function(n) { return renderNodeCard(n, isHead); }).join('') +
        '</div>' +
      '</div>';
    }
    root.innerHTML =
      '<div class="card no-print">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><h2 style="margin:0;font-size:18px;">Struktur Organisasi Madrasah</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">' + esc(s.namaMadrasah) + ' · ' + list.length + ' Jabatan Struktural</p></div>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="btn" onclick="window.print()">Cetak Bagan</button>' +
            '<button type="button" class="btn btn-primary" id="btn-add-org">+ Tambah Jabatan</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div style="text-align:center;border-bottom:2px solid #0f5132;padding-bottom:10px;">' +
          '<div style="font-size:12px;font-weight:700;color:#064e3b;text-transform:uppercase;">' + esc(s.yayasan || 'YAYASAN MAMBAUL ULUM') + '</div>' +
          '<div style="font-size:18px;font-weight:700;text-transform:uppercase;">Bagan Struktur Organisasi ' + esc(s.namaMadrasah) + '</div>' +
          '<div style="font-size:12px;color:#64748b;">Tahun Ajaran ' + esc(s.tahunAjaran) + '</div>' +
        '</div>' +
        tierHtml('Pembina & Komite Madrasah', 'komite', 2, false) +
        tierHtml('Pimpinan Madrasah', 'pimpinan', 1, true) +
        tierHtml('Unit Tata Usaha & Keuangan', 'administrasi', 2, false) +
        tierHtml('Wakil Kepala / Koordinator Bidang', 'wakil', 3, false) +
        tierHtml('Dewan Guru & Wali Kelas', 'pendidik', 4, false) +
      '</div>' +
      '<div class="card no-print" style="padding:0;overflow:hidden;">' +
        '<div style="padding:14px 16px;border-bottom:1px solid #e2e8f0;"><strong>Daftar Jabatan &amp; Uraian Tugas</strong></div>' +
        '<table><thead><tr><th>Urut</th><th>Jabatan</th><th>Nama Pejabat</th><th>Tugas Pokok</th><th class="text-right">Aksi</th></tr></thead><tbody>' +
        list.map(function(m) {
          return '<tr>' +
            '<td class="mono">' + (m.urutan || 1) + '</td>' +
            '<td><strong>' + esc(m.jabatan) + '</strong></td>' +
            '<td><div>' + esc(m.nama) + '</div><div class="mono" style="font-size:11px;color:#64748b;">' + esc(m.nipOrNuptk || '-') + '</div></td>' +
            '<td style="font-size:12px;">' + esc(m.tugasPokok || '-') + '</td>' +
            '<td class="text-right" style="white-space:nowrap;">' +
              '<button type="button" class="btn" data-edit-org="' + esc(m.id) + '">Ubah</button> ' +
              '<button type="button" class="btn btn-danger" data-del-org="' + esc(m.id) + '">Hapus</button>' +
            '</td>' +
          '</tr>';
        }).join('') +
        '</tbody></table>' +
      '</div>';

    document.getElementById('btn-add-org').onclick = function() { openOrgModal(null); };
    root.querySelectorAll('[data-edit-org]').forEach(function(btn) {
      btn.onclick = function() {
        var found = (db.orgStructure || []).find(function(x) { return x.id === btn.getAttribute('data-edit-org'); });
        if (found) openOrgModal(found);
      };
    });
    root.querySelectorAll('[data-del-org]').forEach(function(btn) {
      btn.onclick = function() {
        var id = btn.getAttribute('data-del-org');
        db.orgStructure = (db.orgStructure || []).filter(function(x) { return x.id !== id; });
        saveDb('Jabatan dihapus dari struktur organisasi.');
        renderOrgStructure(root);
      };
    });
  }

  function openOrgModal(item) {
    var d = item || { id: '', jabatan: '', nama: '', nipOrNuptk: '-', level: 'pendidik', atasan: 'Kepala Madrasah', tugasPokok: '', telepon: '', urutan: (db.orgStructure || []).length + 1 };
    var modal = document.getElementById('modal-body');
    modal.innerHTML =
      '<h3 style="margin:0 0 14px;">' + (item ? 'Ubah Jabatan' : 'Tambah Jabatan') + '</h3>' +
      '<form id="m-org-form">' +
        '<div class="grid-2">' +
          '<div><label class="field-label">Jabatan *</label><input class="input" name="jabatan" value="' + esc(d.jabatan) + '" required /></div>' +
          '<div><label class="field-label">Tingkat Bagan</label><select name="level">' +
            '<option value="komite" ' + (d.level==='komite'?'selected':'') + '>Yayasan &amp; Komite</option>' +
            '<option value="pimpinan" ' + (d.level==='pimpinan'?'selected':'') + '>Pimpinan Madrasah</option>' +
            '<option value="administrasi" ' + (d.level==='administrasi'?'selected':'') + '>Tata Usaha &amp; Keuangan</option>' +
            '<option value="wakil" ' + (d.level==='wakil'?'selected':'') + '>Wakil / Koordinator</option>' +
            '<option value="pendidik" ' + (d.level==='pendidik'?'selected':'') + '>Dewan Guru / Wali Kelas</option>' +
          '</select></div>' +
          '<div><label class="field-label">Nama Pejabat *</label><input class="input" name="nama" value="' + esc(d.nama) + '" required /></div>' +
          '<div><label class="field-label">NIP / NUPTK</label><input class="input mono" name="nipOrNuptk" value="' + esc(d.nipOrNuptk || '-') + '" /></div>' +
          '<div><label class="field-label">Atasan / Koordinasi</label><input class="input" name="atasan" value="' + esc(d.atasan || '') + '" /></div>' +
          '<div><label class="field-label">Urutan</label><input type="number" class="input mono" name="urutan" value="' + (d.urutan || 1) + '" /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Tugas Pokok</label><textarea name="tugasPokok" rows="2">' + esc(d.tugasPokok || '') + '</textarea></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn" id="morg-cancel">Batal</button>' +
          '<button type="submit" class="btn btn-primary">Simpan</button>' +
        '</div>' +
      '</form>';
    var backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('open');
    document.getElementById('morg-cancel').onclick = function() { backdrop.classList.remove('open'); };
    document.getElementById('m-org-form').onsubmit = function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var obj = { id: item ? item.id : 'org-' + Date.now(), telepon: d.telepon || '' };
      fd.forEach(function(v, k) { obj[k] = k === 'urutan' ? (parseInt(v, 10) || 1) : v; });
      if (!Array.isArray(db.orgStructure)) db.orgStructure = [];
      if (item) {
        db.orgStructure = db.orgStructure.map(function(x) { return x.id === item.id ? obj : x; });
        saveDb('Jabatan diperbarui.');
      } else {
        db.orgStructure.push(obj);
        saveDb('Jabatan ditambahkan.');
      }
      backdrop.classList.remove('open');
      render();
    };
  }

  function renderSchool(root) {
    var s = db.school;
    root.innerHTML =
      '<form id="school-form" class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">' +
          '<h2 style="margin:0;font-size:18px;">Profil &amp; Data Sekolah Madrasah</h2>' +
          '<button type="submit" class="btn btn-primary no-print">Simpan Data Sekolah</button>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div><label class="field-label">Nama Madrasah</label><input class="input" name="namaMadrasah" value="' + esc(s.namaMadrasah) + '" required /></div>' +
          '<div><label class="field-label">Jenjang</label><select name="jenjang"><option ' + (s.jenjang==='RA'?'selected':'') + '>RA</option><option ' + (s.jenjang==='MI'?'selected':'') + '>MI</option><option ' + (s.jenjang==='MTs'?'selected':'') + '>MTs</option><option ' + (s.jenjang==='MA'?'selected':'') + '>MA</option></select></div>' +
          '<div><label class="field-label">Status</label><select name="statusSekolah"><option ' + (s.statusSekolah==='Negeri'?'selected':'') + '>Negeri</option><option ' + (s.statusSekolah==='Swasta'?'selected':'') + '>Swasta</option></select></div>' +
          '<div><label class="field-label">NSM</label><input class="input mono" name="nsm" value="' + esc(s.nsm) + '" /></div>' +
          '<div><label class="field-label">NPSN</label><input class="input mono" name="npsn" value="' + esc(s.npsn) + '" /></div>' +
          '<div><label class="field-label">Akreditasi</label><input class="input" name="akreditasi" value="' + esc(s.akreditasi) + '" /></div>' +
          '<div><label class="field-label">Kepala Madrasah</label><input class="input" name="kepalaMadrasah" value="' + esc(s.kepalaMadrasah) + '" /></div>' +
          '<div><label class="field-label">NIP Kepala</label><input class="input mono" name="nipKepala" value="' + esc(s.nipKepala) + '" /></div>' +
          '<div><label class="field-label">Tahun Ajaran</label><input class="input mono" name="tahunAjaran" value="' + esc(s.tahunAjaran) + '" /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Alamat</label><input class="input" name="alamat" value="' + esc(s.alamat) + '" /></div>' +
          '<div><label class="field-label">Kecamatan</label><input class="input" name="kecamatan" value="' + esc(s.kecamatan) + '" /></div>' +
          '<div><label class="field-label">Kabupaten / Kota</label><input class="input" name="kabupaten" value="' + esc(s.kabupaten) + '" /></div>' +
          '<div><label class="field-label">Provinsi</label><input class="input" name="provinsi" value="' + esc(s.provinsi) + '" /></div>' +
          '<div><label class="field-label">Telepon</label><input class="input mono" name="telepon" value="' + esc(s.telepon) + '" /></div>' +
          '<div><label class="field-label">Email</label><input class="input" name="email" value="' + esc(s.email) + '" /></div>' +
          '<div><label class="field-label">Kurikulum</label><input class="input" name="kurikulum" value="' + esc(s.kurikulum) + '" /></div>' +
          '<div><label class="field-label">Yayasan</label><input class="input" name="yayasan" value="' + esc(s.yayasan) + '" /></div>' +
        '</div>' +
        '<div style="margin-top:16px;"><label class="field-label">Visi Madrasah</label><textarea name="visi" rows="2">' + esc(s.visi) + '</textarea></div>' +
      '</form>';

    document.getElementById('school-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      fd.forEach(function(val, key) { db.school[key] = val; });
      saveDb('Data sekolah berhasil disimpan.');
      render();
    });
  }

  function renderStudents(root) {
    var classes = Array.from(new Set(db.students.map(function(s) { return s.kelas; }).filter(Boolean))).sort();
    var q = state.studentSearch.toLowerCase();
    var list = db.students.filter(function(s) {
      if (state.studentClass !== 'Semua' && s.kelas !== state.studentClass) return false;
      if (state.studentStatus !== 'Semua' && s.status !== state.studentStatus) return false;
      if (q && (s.nama + ' ' + s.nisn + ' ' + s.nis + ' ' + (s.nik || '') + ' ' + (s.namaAyah || '') + ' ' + (s.namaIbu || '') + ' ' + s.namaWali).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    root.innerHTML =
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><h2 style="margin:0;font-size:18px;">Data Siswa</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">Total ' + db.students.length + ' siswa tercatat</p></div>' +
          '<button type="button" class="btn btn-primary no-print" id="btn-add-student">+ Tambah Siswa</button>' +
        '</div>' +
        '<div class="toolbar no-print">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input class="input input-inline" id="s-search" placeholder="Cari nama, NISN, NIK, or-tu..." value="' + esc(state.studentSearch) + '" />' +
            '<select id="s-class" style="width:auto;"><option value="Semua">Semua Kelas</option>' + classes.map(function(c){ return '<option value="' + esc(c) + '" ' + (state.studentClass===c?'selected':'') + '>Kelas ' + esc(c) + '</option>'; }).join('') + '</select>' +
            '<select id="s-status" style="width:auto;"><option value="Semua">Semua Status</option><option ' + (state.studentStatus==='Aktif'?'selected':'') + '>Aktif</option><option ' + (state.studentStatus==='Lulus'?'selected':'') + '>Lulus</option><option ' + (state.studentStatus==='Mutasi'?'selected':'') + '>Mutasi</option></select>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="padding:0;overflow:hidden;">' +
        '<table><thead><tr><th>No</th><th>NISN / NIK</th><th>Nama Lengkap</th><th>L/P</th><th>Kelas</th><th>Orang Tua / Wali</th><th>Status</th><th class="text-right no-print">Aksi</th></tr></thead>' +
        '<tbody>' +
        (list.length === 0 ? '<tr><td colspan="8" style="text-align:center;padding:32px;color:#64748b;">Tidak ada data siswa.</td></tr>' :
          list.map(function(s, i) {
            return '<tr>' +
              '<td class="mono">' + (i + 1) + '</td>' +
              '<td class="mono"><div>' + esc(s.nisn || '-') + '</div><div style="color:#64748b;font-size:11px;">NIK ' + esc(s.nik || '-') + '</div></td>' +
              '<td><strong>' + esc(s.nama) + '</strong><div style="color:#64748b;font-size:12px;">' + esc(s.alamat) + '</div></td>' +
              '<td class="mono">' + esc(s.jenisKelamin) + '</td>' +
              '<td class="mono"><strong>' + esc(s.kelas) + '</strong></td>' +
              '<td><div>' + esc(s.namaAyah || s.namaWali || '-') + ' / ' + esc(s.namaIbu || '-') + '</div><div class="mono" style="color:#64748b;font-size:12px;">' + esc(s.teleponWali) + '</div></td>' +
              '<td><span class="' + (s.status==='Aktif'?'status-aktif':'status-warn') + '">' + esc(s.status) + '</span></td>' +
              '<td class="text-right no-print" style="white-space:nowrap;">' +
                '<button type="button" class="btn" data-edit-s="' + esc(s.id) + '">Ubah</button> ' +
                '<button type="button" class="btn btn-danger" data-del-s="' + esc(s.id) + '">Hapus</button>' +
              '</td>' +
            '</tr>';
          }).join('')
        ) +
        '</tbody></table>' +
      '</div>';

    document.getElementById('s-search').addEventListener('input', function(e) { state.studentSearch = e.target.value; renderStudents(root); });
    document.getElementById('s-class').addEventListener('change', function(e) { state.studentClass = e.target.value; renderStudents(root); });
    document.getElementById('s-status').addEventListener('change', function(e) { state.studentStatus = e.target.value; renderStudents(root); });
    document.getElementById('btn-add-student').addEventListener('click', function() { openStudentModal(null); });
    root.querySelectorAll('[data-edit-s]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var found = db.students.find(function(x) { return x.id === btn.getAttribute('data-edit-s'); });
        if (found) openStudentModal(found);
      });
    });
    root.querySelectorAll('[data-del-s]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = btn.getAttribute('data-del-s');
        db.students = db.students.filter(function(x) { return x.id !== id; });
        saveDb('Data siswa dihapus.');
        renderStudents(root);
      });
    });
  }

  function openStudentModal(student) {
    var s = student || { id: '', nisn: '', nis: '', nik: '', nama: '', jenisKelamin: 'L', tempatLahir: '', tanggalLahir: '', kelas: 'I-A', tahunMasuk: String(new Date().getFullYear()), namaAyah: '', namaIbu: '', namaWali: '', teleponWali: '', alamat: '', status: 'Aktif' };
    var modal = document.getElementById('modal-body');
    modal.innerHTML =
      '<h3 style="margin:0 0 14px;">' + (student ? 'Ubah Data Siswa' : 'Tambah Siswa Baru') + '</h3>' +
      '<form id="m-student-form">' +
        '<div class="grid-2">' +
          '<div style="grid-column:span 2;"><label class="field-label">Nama Lengkap *</label><input class="input" name="nama" value="' + esc(s.nama) + '" required /></div>' +
          '<div><label class="field-label">NISN</label><input class="input mono" name="nisn" value="' + esc(s.nisn) + '" /></div>' +
          '<div><label class="field-label">NIS</label><input class="input mono" name="nis" value="' + esc(s.nis) + '" /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">NIK (16 Digit)</label><input class="input mono" name="nik" value="' + esc(s.nik || '') + '" /></div>' +
          '<div><label class="field-label">Jenis Kelamin</label><select name="jenisKelamin"><option value="L" ' + (s.jenisKelamin==='L'?'selected':'') + '>Laki-laki</option><option value="P" ' + (s.jenisKelamin==='P'?'selected':'') + '>Perempuan</option></select></div>' +
          '<div><label class="field-label">Kelas *</label><input class="input" name="kelas" value="' + esc(s.kelas) + '" required /></div>' +
          '<div><label class="field-label">Tempat Lahir</label><input class="input" name="tempatLahir" value="' + esc(s.tempatLahir) + '" /></div>' +
          '<div><label class="field-label">Tanggal Lahir</label><input type="date" class="input" name="tanggalLahir" value="' + esc(s.tanggalLahir) + '" /></div>' +
          '<div><label class="field-label">Nama Ayah Kandung</label><input class="input" name="namaAyah" value="' + esc(s.namaAyah || '') + '" /></div>' +
          '<div><label class="field-label">Nama Ibu Kandung</label><input class="input" name="namaIbu" value="' + esc(s.namaIbu || '') + '" /></div>' +
          '<div><label class="field-label">Nama Wali</label><input class="input" name="namaWali" value="' + esc(s.namaWali) + '" /></div>' +
          '<div><label class="field-label">No HP Wali</label><input class="input mono" name="teleponWali" value="' + esc(s.teleponWali) + '" /></div>' +
          '<div><label class="field-label">Status Keaktifan</label><select name="status"><option ' + (s.status==='Aktif'?'selected':'') + '>Aktif</option><option ' + (s.status==='Lulus'?'selected':'') + '>Lulus</option><option ' + (s.status==='Mutasi'?'selected':'') + '>Mutasi</option></select></div>' +
          '<div><label class="field-label">Tahun Masuk</label><input class="input mono" name="tahunMasuk" value="' + esc(s.tahunMasuk) + '" /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Alamat</label><input class="input" name="alamat" value="' + esc(s.alamat) + '" /></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px;">' +
          '<button type="button" class="btn" id="m-cancel">Batal</button>' +
          '<button type="submit" class="btn btn-primary">Simpan</button>' +
        '</div>' +
      '</form>';
    var backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('open');
    document.getElementById('m-cancel').onclick = function() { backdrop.classList.remove('open'); };
    document.getElementById('m-student-form').onsubmit = function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var obj = { id: student ? student.id : 'std-' + Date.now() };
      fd.forEach(function(v, k) { obj[k] = v; });
      if (student) {
        db.students = db.students.map(function(x) { return x.id === student.id ? obj : x; });
        saveDb('Data siswa diperbarui.');
      } else {
        db.students.unshift(obj);
        saveDb('Siswa baru ditambahkan.');
      }
      backdrop.classList.remove('open');
      render();
    };
  }

  function renderTeachers(root) {
    var q = state.teacherSearch.toLowerCase();
    var list = db.teachers.filter(function(t) {
      if (state.teacherEmp !== 'Semua' && t.statusKepegawaian !== state.teacherEmp) return false;
      if (state.teacherStatus !== 'Semua' && t.status !== state.teacherStatus) return false;
      if (q && (t.nama + ' ' + t.nipOrNuptk + ' ' + t.jabatan + ' ' + t.mataPelajaran).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    root.innerHTML =
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><h2 style="margin:0;font-size:18px;">Data Guru &amp; Tenaga Kependidikan</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">Total ' + db.teachers.length + ' pegawai tercatat</p></div>' +
          '<button type="button" class="btn btn-primary no-print" id="btn-add-teacher">+ Tambah Guru</button>' +
        '</div>' +
        '<div class="toolbar no-print">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input class="input input-inline" id="t-search" placeholder="Cari nama, NIP, mapel..." value="' + esc(state.teacherSearch) + '" />' +
            '<select id="t-emp" style="width:auto;"><option value="Semua">Semua Kepegawaian</option><option ' + (state.teacherEmp==='PNS'?'selected':'') + '>PNS</option><option ' + (state.teacherEmp==='PPPK'?'selected':'') + '>PPPK</option><option ' + (state.teacherEmp==='GTY'?'selected':'') + '>GTY</option><option ' + (state.teacherEmp==='GTT'?'selected':'') + '>GTT</option><option ' + (state.teacherEmp==='Tendik'?'selected':'') + '>Tendik</option></select>' +
            '<select id="t-status" style="width:auto;"><option value="Semua">Semua Status</option><option ' + (state.teacherStatus==='Aktif'?'selected':'') + '>Aktif</option><option ' + (state.teacherStatus==='Cuti'?'selected':'') + '>Cuti</option><option ' + (state.teacherStatus==='Pensiun'?'selected':'') + '>Pensiun</option></select>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="padding:0;overflow:hidden;">' +
        '<table><thead><tr><th>No</th><th>NIP / NUPTK</th><th>Nama &amp; Pendidikan</th><th>Jabatan &amp; Mapel</th><th>Kepegawaian</th><th>Kontak</th><th>Status</th><th class="text-right no-print">Aksi</th></tr></thead>' +
        '<tbody>' +
        (list.length === 0 ? '<tr><td colspan="8" style="text-align:center;padding:32px;color:#64748b;">Tidak ada data guru.</td></tr>' :
          list.map(function(t, i) {
            return '<tr>' +
              '<td class="mono">' + (i + 1) + '</td>' +
              '<td class="mono">' + esc(t.nipOrNuptk || '-') + '</td>' +
              '<td><strong>' + esc(t.nama) + '</strong><div style="color:#64748b;font-size:12px;">' + esc(t.pendidikanTerakhir) + '</div></td>' +
              '<td><strong>' + esc(t.jabatan) + '</strong><div style="color:#64748b;font-size:12px;">' + esc(t.mataPelajaran) + '</div></td>' +
              '<td><strong>' + esc(t.statusKepegawaian) + '</strong><div style="color:#64748b;font-size:12px;">Sertifikasi: ' + esc(t.sertifikasi) + '</div></td>' +
              '<td><div class="mono">' + esc(t.telepon) + '</div><div style="color:#64748b;font-size:12px;">' + esc(t.email) + '</div></td>' +
              '<td><span class="' + (t.status==='Aktif'?'status-aktif':'status-warn') + '">' + esc(t.status) + '</span></td>' +
              '<td class="text-right no-print" style="white-space:nowrap;">' +
                '<button type="button" class="btn" data-edit-t="' + esc(t.id) + '">Ubah</button> ' +
                '<button type="button" class="btn btn-danger" data-del-t="' + esc(t.id) + '">Hapus</button>' +
              '</td>' +
            '</tr>';
          }).join('')
        ) +
        '</tbody></table>' +
      '</div>';

    document.getElementById('t-search').addEventListener('input', function(e) { state.teacherSearch = e.target.value; renderTeachers(root); });
    document.getElementById('t-emp').addEventListener('change', function(e) { state.teacherEmp = e.target.value; renderTeachers(root); });
    document.getElementById('t-status').addEventListener('change', function(e) { state.teacherStatus = e.target.value; renderTeachers(root); });
    document.getElementById('btn-add-teacher').addEventListener('click', function() { openTeacherModal(null); });
    root.querySelectorAll('[data-edit-t]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var found = db.teachers.find(function(x) { return x.id === btn.getAttribute('data-edit-t'); });
        if (found) openTeacherModal(found);
      });
    });
    root.querySelectorAll('[data-del-t]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = btn.getAttribute('data-del-t');
        db.teachers = db.teachers.filter(function(x) { return x.id !== id; });
        saveDb('Data guru dihapus.');
        renderTeachers(root);
      });
    });
  }

  function openTeacherModal(teacher) {
    var t = teacher || { id: '', nipOrNuptk: '', nama: '', jenisKelamin: 'L', tempatLahir: '', tanggalLahir: '', pendidikanTerakhir: 'S1', jabatan: 'Guru Mapel', mataPelajaran: '', statusKepegawaian: 'GTY', sertifikasi: 'Belum', telepon: '', email: '', alamat: '', tahunMulaiTugas: String(new Date().getFullYear()), status: 'Aktif' };
    var modal = document.getElementById('modal-body');
    modal.innerHTML =
      '<h3 style="margin:0 0 14px;">' + (teacher ? 'Ubah Data Guru / Tendik' : 'Tambah Guru / Tendik Baru') + '</h3>' +
      '<form id="m-teacher-form">' +
        '<div class="grid-2">' +
          '<div style="grid-column:span 2;"><label class="field-label">Nama Lengkap &amp; Gelar *</label><input class="input" name="nama" value="' + esc(t.nama) + '" required /></div>' +
          '<div><label class="field-label">NIP / NUPTK</label><input class="input mono" name="nipOrNuptk" value="' + esc(t.nipOrNuptk) + '" /></div>' +
          '<div><label class="field-label">Jenis Kelamin</label><select name="jenisKelamin"><option value="L" ' + (t.jenisKelamin==='L'?'selected':'') + '>Laki-laki</option><option value="P" ' + (t.jenisKelamin==='P'?'selected':'') + '>Perempuan</option></select></div>' +
          '<div><label class="field-label">Pendidikan Terakhir</label><input class="input" name="pendidikanTerakhir" value="' + esc(t.pendidikanTerakhir) + '" /></div>' +
          '<div><label class="field-label">Jabatan *</label><input class="input" name="jabatan" value="' + esc(t.jabatan) + '" required /></div>' +
          '<div><label class="field-label">Mata Pelajaran</label><input class="input" name="mataPelajaran" value="' + esc(t.mataPelajaran) + '" /></div>' +
          '<div><label class="field-label">Status Kepegawaian</label><select name="statusKepegawaian"><option ' + (t.statusKepegawaian==='PNS'?'selected':'') + '>PNS</option><option ' + (t.statusKepegawaian==='PPPK'?'selected':'') + '>PPPK</option><option ' + (t.statusKepegawaian==='GTY'?'selected':'') + '>GTY</option><option ' + (t.statusKepegawaian==='GTT'?'selected':'') + '>GTT</option><option ' + (t.statusKepegawaian==='Tendik'?'selected':'') + '>Tendik</option></select></div>' +
          '<div><label class="field-label">Sertifikasi</label><select name="sertifikasi"><option ' + (t.sertifikasi==='Sudah'?'selected':'') + '>Sudah</option><option ' + (t.sertifikasi==='Belum'?'selected':'') + '>Belum</option></select></div>' +
          '<div><label class="field-label">Status Tugas</label><select name="status"><option ' + (t.status==='Aktif'?'selected':'') + '>Aktif</option><option ' + (t.status==='Cuti'?'selected':'') + '>Cuti</option><option ' + (t.status==='Pensiun'?'selected':'') + '>Pensiun</option></select></div>' +
          '<div><label class="field-label">No HP</label><input class="input mono" name="telepon" value="' + esc(t.telepon) + '" /></div>' +
          '<div><label class="field-label">Email</label><input class="input" name="email" value="' + esc(t.email) + '" /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Alamat</label><input class="input" name="alamat" value="' + esc(t.alamat) + '" /></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px;">' +
          '<button type="button" class="btn" id="mt-cancel">Batal</button>' +
          '<button type="submit" class="btn btn-primary">Simpan</button>' +
        '</div>' +
      '</form>';
    var backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('open');
    document.getElementById('mt-cancel').onclick = function() { backdrop.classList.remove('open'); };
    document.getElementById('m-teacher-form').onsubmit = function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var obj = { id: teacher ? teacher.id : 'tch-' + Date.now() };
      fd.forEach(function(v, k) { obj[k] = v; });
      if (teacher) {
        db.teachers = db.teachers.map(function(x) { return x.id === teacher.id ? obj : x; });
        saveDb('Data guru diperbarui.');
      } else {
        db.teachers.unshift(obj);
        saveDb('Guru baru ditambahkan.');
      }
      backdrop.classList.remove('open');
      render();
    };
  }

  function renderIncomingLetters(root) {
    var q = state.incomingSearch.toLowerCase();
    var list = (db.incomingLetters || []).filter(function(item) {
      if (state.incomingStatus !== 'Semua' && item.status !== state.incomingStatus) return false;
      if (q && (item.nomorAgenda + ' ' + item.nomorSurat + ' ' + item.pengirim + ' ' + item.perihal).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    root.innerHTML =
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><h2 style="margin:0;font-size:18px;">Surat Masuk</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">Total ' + (db.incomingLetters || []).length + ' surat masuk tercatat</p></div>' +
          '<button type="button" class="btn btn-primary no-print" id="btn-add-incoming">+ Catat Surat Masuk</button>' +
        '</div>' +
        '<div class="toolbar no-print">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input class="input input-inline" id="in-search" placeholder="Cari nomor, pengirim, perihal..." value="' + esc(state.incomingSearch) + '" />' +
            '<select id="in-status" style="width:auto;"><option value="Semua">Semua Status</option><option ' + (state.incomingStatus==='Belum Diproses'?'selected':'') + '>Belum Diproses</option><option ' + (state.incomingStatus==='Sudah Disposisi'?'selected':'') + '>Sudah Disposisi</option><option ' + (state.incomingStatus==='Diarsipkan'?'selected':'') + '>Diarsipkan</option></select>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="padding:0;overflow:hidden;">' +
        '<table><thead><tr><th>Agenda / Tgl</th><th>Nomor &amp; Pengirim</th><th>Perihal &amp; Kategori</th><th>Disposisi</th><th>Status</th><th class="text-right no-print">Aksi</th></tr></thead>' +
        '<tbody>' +
        (list.length === 0 ? '<tr><td colspan="6" style="text-align:center;padding:32px;color:#64748b;">Tidak ada surat masuk.</td></tr>' :
          list.map(function(item) {
            return '<tr>' +
              '<td class="mono"><strong>' + esc(item.nomorAgenda || '-') + '</strong><div style="color:#64748b;font-size:11px;">' + esc(item.tanggalDiterima) + '</div></td>' +
              '<td><div class="mono">' + esc(item.nomorSurat) + '</div><div style="color:#64748b;font-size:12px;">' + esc(item.pengirim) + '</div></td>' +
              '<td><strong>' + esc(item.perihal) + '</strong><div style="color:#64748b;font-size:12px;">' + esc(item.kategori) + ' · ' + esc(item.sifat) + '</div></td>' +
              '<td>' + esc(item.disposisi || '-') + '</td>' +
              '<td><span class="' + (item.status==='Sudah Disposisi' || item.status==='Diarsipkan' ? 'status-aktif' : 'status-warn') + '">' + esc(item.status) + '</span></td>' +
              '<td class="text-right no-print" style="white-space:nowrap;">' +
                '<button type="button" class="btn" data-edit-in="' + esc(item.id) + '">Ubah</button> ' +
                '<button type="button" class="btn btn-danger" data-del-in="' + esc(item.id) + '">Hapus</button>' +
              '</td>' +
            '</tr>';
          }).join('')
        ) +
        '</tbody></table>' +
      '</div>';

    document.getElementById('in-search').addEventListener('input', function(e) { state.incomingSearch = e.target.value; renderIncomingLetters(root); });
    document.getElementById('in-status').addEventListener('change', function(e) { state.incomingStatus = e.target.value; renderIncomingLetters(root); });
    document.getElementById('btn-add-incoming').addEventListener('click', function() { openIncomingModal(null); });
    root.querySelectorAll('[data-edit-in]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var found = (db.incomingLetters || []).find(function(x) { return x.id === btn.getAttribute('data-edit-in'); });
        if (found) openIncomingModal(found);
      });
    });
    root.querySelectorAll('[data-del-in]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = btn.getAttribute('data-del-in');
        db.incomingLetters = (db.incomingLetters || []).filter(function(x) { return x.id !== id; });
        saveDb('Surat masuk dihapus.');
        renderIncomingLetters(root);
      });
    });
  }

  function openIncomingModal(item) {
    var d = item || { id: '', nomorAgenda: '', nomorSurat: '', tanggalSurat: '', tanggalDiterima: new Date().toISOString().slice(0,10), pengirim: '', perihal: '', kategori: 'Dinas Kemenag', sifat: 'Biasa', disposisi: 'Kepala Madrasah', status: 'Belum Diproses', keterangan: '' };
    var modal = document.getElementById('modal-body');
    modal.innerHTML =
      '<h3 style="margin:0 0 14px;">' + (item ? 'Ubah Surat Masuk' : 'Catat Surat Masuk Baru') + '</h3>' +
      '<form id="m-incoming-form">' +
        '<div class="grid-2">' +
          '<div><label class="field-label">Nomor Agenda</label><input class="input mono" name="nomorAgenda" value="' + esc(d.nomorAgenda) + '" /></div>' +
          '<div><label class="field-label">Nomor Surat *</label><input class="input mono" name="nomorSurat" value="' + esc(d.nomorSurat) + '" required /></div>' +
          '<div><label class="field-label">Tanggal Surat</label><input type="date" class="input" name="tanggalSurat" value="' + esc(d.tanggalSurat) + '" /></div>' +
          '<div><label class="field-label">Tanggal Diterima *</label><input type="date" class="input" name="tanggalDiterima" value="' + esc(d.tanggalDiterima) + '" required /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Pengirim / Instansi *</label><input class="input" name="pengirim" value="' + esc(d.pengirim) + '" required /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Perihal *</label><input class="input" name="perihal" value="' + esc(d.perihal) + '" required /></div>' +
          '<div><label class="field-label">Kategori</label><input class="input" name="kategori" value="' + esc(d.kategori) + '" /></div>' +
          '<div><label class="field-label">Sifat</label><select name="sifat"><option ' + (d.sifat==='Biasa'?'selected':'') + '>Biasa</option><option ' + (d.sifat==='Penting'?'selected':'') + '>Penting</option><option ' + (d.sifat==='Segera'?'selected':'') + '>Segera</option></select></div>' +
          '<div><label class="field-label">Disposisi</label><input class="input" name="disposisi" value="' + esc(d.disposisi) + '" /></div>' +
          '<div><label class="field-label">Status</label><select name="status"><option ' + (d.status==='Belum Diproses'?'selected':'') + '>Belum Diproses</option><option ' + (d.status==='Sudah Disposisi'?'selected':'') + '>Sudah Disposisi</option><option ' + (d.status==='Diarsipkan'?'selected':'') + '>Diarsipkan</option></select></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Keterangan</label><textarea name="keterangan" rows="2">' + esc(d.keterangan) + '</textarea></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px;">' +
          '<button type="button" class="btn" id="min-cancel">Batal</button>' +
          '<button type="submit" class="btn btn-primary">Simpan</button>' +
        '</div>' +
      '</form>';
    var backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('open');
    document.getElementById('min-cancel').onclick = function() { backdrop.classList.remove('open'); };
    document.getElementById('m-incoming-form').onsubmit = function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var obj = { id: item ? item.id : 'sm-' + Date.now() };
      fd.forEach(function(v, k) { obj[k] = v; });
      if (item) {
        db.incomingLetters = db.incomingLetters.map(function(x) { return x.id === item.id ? obj : x; });
        saveDb('Surat masuk diperbarui.');
      } else {
        db.incomingLetters.unshift(obj);
        saveDb('Surat masuk ditambahkan.');
      }
      backdrop.classList.remove('open');
      render();
    };
  }

  function getOutgoingTemplates() {
    var s = db.school;
    var yr = new Date().getFullYear();
    return [
      {
        kategori: 'Undangan',
        kode: 'UND',
        label: 'Surat Undangan',
        tujuan: 'Bapak/Ibu Orang Tua/Wali Murid Kelas I - VI',
        perihal: 'Undangan Rapat Koordinasi dan Sosialisasi Program Madrasah',
        lampiran: '-',
        pengolah: 'Tata Usaha',
        isi: "Assalamu'alaikum Warahmatullahi Wabarakatuh.\\n\\nDengan memohon rahmat dan ridho Allah SWT, kami mengharap kehadiran Bapak/Ibu dalam acara yang insyaAllah dilaksanakan pada:\\n\\nHari / Tanggal : [Senin, ... " + yr + "]\\nWaktu          : [08.00 WIB - Selesai]\\nTempat         : Aula " + s.namaMadrasah + "\\nAcara          : [Rapat Koordinasi Program Madrasah Tahun Ajaran " + s.tahunAjaran + "]\\n\\nAtas perhatian dan kehadirannya, kami ucapkan terima kasih.\\n\\nWassalamu'alaikum Warahmatullahi Wabarakatuh."
      },
      {
        kategori: 'Keterangan',
        kode: 'KET',
        label: 'Surat Keterangan',
        tujuan: 'Yang Bersangkutan / Instansi Tujuan',
        perihal: 'Surat Keterangan Siswa Aktif Madrasah',
        lampiran: '-',
        pengolah: 'Tata Usaha / Kesiswaan',
        isi: "Yang bertanda tangan di bawah ini, Kepala " + s.namaMadrasah + " Kecamatan " + s.kecamatan + " Kabupaten " + s.kabupaten + ", menerangkan dengan sesungguhnya bahwa:\\n\\nNama Siswa        : [Nama Lengkap Siswa]\\nNISN / NIS        : [Nomor NISN / NIS]\\nNIK               : [16 Digit NIK Siswa]\\nTempat, Tgl Lahir : [Kabupaten, DD Bulan YYYY]\\nJenis Kelamin     : [Laki-laki / Perempuan]\\nKelas             : [Kelas I - VI]\\nStatus Keaktifan  : [Aktif / Lulus / Mutasi]\\nNama Ayah         : [Nama Ayah Kandung]\\nNama Ibu          : [Nama Ibu Kandung]\\nAlamat            : [Alamat Lengkap]\\n\\nYang bersangkutan adalah benar peserta didik aktif pada " + s.namaMadrasah + " Tahun Ajaran " + s.tahunAjaran + " Semester " + s.semester + " dan berkelakuan baik.\\n\\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya."
      },
      {
        kategori: 'Tugas',
        kode: 'ST',
        label: 'Surat Tugas',
        tujuan: '[Nama Guru / Pegawai yang Ditugaskan]',
        perihal: 'Surat Tugas Mengikuti Kegiatan Dinas / Pelatihan',
        lampiran: '-',
        pengolah: 'Tata Usaha',
        isi: "Yang bertanda tangan di bawah ini, Kepala " + s.namaMadrasah + ", menugaskan kepada:\\n\\nNama Lengkap  : [Nama Guru / Tenaga Kependidikan]\\nNIP / NUPTK   : [Nomor NIP / NUPTK]\\nJabatan       : [Guru / Operator Madrasah]\\nUnit Kerja    : " + s.namaMadrasah + "\\n\\nUntuk mengikuti kegiatan:\\nNama Kegiatan : [Bimbingan Teknis / Rapat Koordinasi / Pendampingan Lomba]\\nHari / Tgl    : [Hari, DD Bulan YYYY]\\nWaktu         : [08.00 WIB - Selesai]\\nTempat        : [Lokasi Pelaksanaan]\\n\\nDemikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab."
      },
      {
        kategori: 'Permohonan',
        kode: 'PMH',
        label: 'Surat Permohonan',
        tujuan: '[Pimpinan Instansi / Ketua Yayasan / Kepala Kankemenag]',
        perihal: 'Permohonan [Bantuan Sarana Prasarana / Izin Kegiatan]',
        lampiran: '1 (satu) berkas',
        pengolah: 'Waka Sarpras & TU',
        isi: "Assalamu'alaikum Warahmatullahi Wabarakatuh.\\n\\nSehubungan dengan upaya peningkatan mutu layanan pendidikan di " + s.namaMadrasah + " Tahun Ajaran " + s.tahunAjaran + ", bersama ini kami mengajukan permohonan:\\n- Jenis Permohonan : [Bantuan Sarpras / Izin Kegiatan / Narasumber]\\n- Keperluan        : [Uraikan maksud permohonan secara singkat]\\n- Rencana Waktu    : [Tanggal Pelaksanaan]\\n\\nAtas perhatian dan dukungan Bapak/Ibu, kami ucapkan terima kasih.\\n\\nWassalamu'alaikum Warahmatullahi Wabarakatuh."
      },
      {
        kategori: 'Pemberitahuan',
        kode: 'PBT',
        label: 'Surat Pemberitahuan',
        tujuan: 'Seluruh Bapak/Ibu Orang Tua/Wali Murid Kelas I - VI',
        perihal: 'Pemberitahuan Jadwal Kegiatan Akademik Madrasah',
        lampiran: '-',
        pengolah: 'Waka Kurikulum & TU',
        isi: "Assalamu'alaikum Warahmatullahi Wabarakatuh.\\n\\nDengan hormat, sehubungan dengan agenda akademik " + s.namaMadrasah + " Semester " + s.semester + " Tahun Ajaran " + s.tahunAjaran + ", kami sampaikan pemberitahuan:\\n\\n1. Kegiatan [PAS / Pembagian Rapor / Libur Madrasah] dilaksanakan pada tanggal [DD Bulan YYYY].\\n2. Jam masuk peserta didik pukul [07.00 WIB s.d. 11.00 WIB].\\n3. Dimohon Bapak/Ibu Wali Murid memantau persiapan belajar putra-putrinya di rumah.\\n\\nWassalamu'alaikum Warahmatullahi Wabarakatuh."
      },
      {
        kategori: 'Lainnya',
        kode: 'UMM',
        label: 'Surat Umum / Lainnya',
        tujuan: '[Nama Penerima / Pihak Terkait]',
        perihal: '[Perihal Surat Resmi Madrasah]',
        lampiran: '-',
        pengolah: 'Tata Usaha',
        isi: "Assalamu'alaikum Warahmatullahi Wabarakatuh.\\n\\nDengan hormat, bersama surat ini kami dari " + s.namaMadrasah + " menyampaikan hal sebagai berikut:\\n\\n[Tuliskan isi pokok surat secara jelas dan resmi di sini.]\\n\\nAtas perhatian dan kerja samanya, kami ucapkan terima kasih.\\n\\nWassalamu'alaikum Warahmatullahi Wabarakatuh."
      }
    ];
  }

  function findTemplateByCat(cat) {
    var list = getOutgoingTemplates();
    return list.find(function(t) { return t.kategori === cat; }) || list[list.length - 1];
  }

  function makeNomorSurat(cat, tanggal) {
    var tpl = findTemplateByCat(cat);
    var d = tanggal ? new Date(tanggal) : new Date();
    var romans = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
    var seq = String((db.outgoingLetters || []).length + 1).padStart(3, '0');
    return seq + '/MIS-MU/' + tpl.kode + '/' + romans[d.getMonth()] + '/' + d.getFullYear();
  }

  var KOP_IMAGE_URI = ${safeKopSuratAttr ? `'${safeKopSuratAttr}'` : "''"};

  function getKopSuratHtml(s) {
    if (state.outgoingKopMode === 'image' && KOP_IMAGE_URI) {
      return '<div style="margin-bottom:16px;"><img src="' + KOP_IMAGE_URI + '" alt="Kop Surat" style="display:block;width:100%;height:auto;" /></div>';
    }
    return '<div style="text-align:center;border-bottom:3px double #0f5132;padding-bottom:10px;margin-bottom:16px;">' +
      '<div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#064e3b;">' + esc(s.yayasan || 'YAYASAN MAMBAUL ULUM') + '</div>' +
      '<div style="font-size:18px;font-weight:700;text-transform:uppercase;margin:2px 0;color:#064e3b;">' + esc(s.namaMadrasah) + '</div>' +
      '<div style="font-size:11px;color:#334155;">NSM: ' + esc(s.nsm) + ' · NPSN: ' + esc(s.npsn) + ' · Akreditasi ' + esc(s.akreditasi) + '</div>' +
      '<div style="font-size:11px;color:#334155;">' + esc(s.alamat) + ', Kec. ' + esc(s.kecamatan) + ', ' + esc(s.kabupaten) + ' ' + esc(s.kodePos || '') + ' · Email: ' + esc(s.email) + '</div>' +
    '</div>';
  }

  function ensureOutgoingDraft() {
    if (!state.outgoingDraft) {
      var tpl = findTemplateByCat('Undangan');
      var today = new Date().toISOString().slice(0, 10);
      state.outgoingDraft = {
        nomorSurat: makeNomorSurat('Undangan', today),
        tanggalSurat: today,
        tujuan: tpl.tujuan,
        perihal: tpl.perihal,
        kategori: tpl.kategori,
        lampiran: tpl.lampiran,
        isiSurat: tpl.isi,
        penandatangan: db.school.kepalaMadrasah || '',
        pengolah: tpl.pengolah,
        status: 'Konsep',
        keterangan: ''
      };
    }
    return state.outgoingDraft;
  }

  function parseBodyBlocksOffline(raw) {
    var kvRe = /^(-?\\s*[A-Za-z][A-Za-z0-9\\s.,/()]{1,28}?)\\s*:\\s*(.+)$/;
    var lines = String(raw || '').replace(/\\r\\n/g, '\\n').split('\\n');
    var blocks = [];
    var i = 0;
    while (i < lines.length) {
      if (lines[i].trim() === '') { i++; continue; }
      var m1 = lines[i].match(kvRe);
      var m2 = i + 1 < lines.length ? lines[i + 1].match(kvRe) : null;
      if (m1 && m2) {
        var rows = [];
        while (i < lines.length) {
          var m = lines[i].match(kvRe);
          if (!m) break;
          rows.push({ label: m[1].trim(), value: m[2].trim() });
          i++;
        }
        blocks.push({ type: 'kv', rows: rows });
        continue;
      }
      var pLines = [];
      while (i < lines.length && lines[i].trim() !== '') {
        var pm = lines[i].match(kvRe);
        var pm2 = i + 1 < lines.length ? lines[i + 1].match(kvRe) : null;
        if (pm && pm2) break;
        pLines.push(lines[i]);
        i++;
      }
      if (pLines.length > 0) blocks.push({ type: 'paragraph', text: pLines.join('\\n') });
    }
    return blocks;
  }

  function serializeBodyBlocksOffline(blocks) {
    return blocks.map(function(b) {
      if (b.type === 'paragraph') return String(b.text || '').trim();
      return b.rows.map(function(r) {
        var lbl = String(r.label || '');
        while (lbl.length < 17) lbl += ' ';
        return lbl + ' : ' + String(r.value || '');
      }).join('\\n');
    }).filter(Boolean).join('\\n\\n');
  }

  function getOfflineSpacing(preset) {
    if (preset === 'rapat') {
      return { lh: 1.22, pGap: 7, kvPad: 1.5, secGap: 10, sigGap: 22, docLh: 1.2, docGapPt: 6 };
    }
    if (preset === 'lega') {
      return { lh: 1.58, pGap: 14, kvPad: 3.5, secGap: 18, sigGap: 36, docLh: 1.55, docGapPt: 11 };
    }
    return { lh: 1.38, pGap: 10, kvPad: 2.5, secGap: 14, sigGap: 28, docLh: 1.38, docGapPt: 8.5 };
  }

  function buildPreviewInnerHtml(d, isEditable) {
    var s = db.school;
    var sp = getOfflineSpacing(state.outgoingSpacing);
    var tpl = findTemplateByCat(d.kategori);
    var blocks = parseBodyBlocksOffline(d.isiSurat || tpl.isi);
    var edAttr = isEditable ? ' contenteditable="true"' : '';
    var isiHtml = blocks.map(function(b, bIdx) {
      if (b.type === 'paragraph') {
        return '<p data-off-p="' + bIdx + '"' + edAttr + ' style="margin:0 0 ' + sp.pGap + 'px 0;white-space:pre-line;line-height:' + sp.lh + ';text-align:justify;">' + esc(b.text) + '</p>';
      }
      var rowsHtml = b.rows.map(function(r, rIdx) {
        return '<tr>' +
          '<td width="170" style="border:0;padding:' + sp.kvPad + 'px 4px ' + sp.kvPad + 'px 14px;vertical-align:top;line-height:' + sp.lh + ';">' + esc(r.label) + '</td>' +
          '<td width="16" style="border:0;padding:' + sp.kvPad + 'px 4px;vertical-align:top;text-align:center;line-height:' + sp.lh + ';">:</td>' +
          '<td style="border:0;padding:' + sp.kvPad + 'px 4px;vertical-align:top;line-height:' + sp.lh + ';"><span data-off-kv="' + bIdx + ':' + rIdx + '"' + edAttr + '>' + esc(r.value || '-') + '</span></td>' +
        '</tr>';
      }).join('');
      return '<table style="width:100%;border-collapse:collapse;margin:' + Math.round(sp.pGap * 0.5) + 'px 0 ' + sp.pGap + 'px 0;font-size:inherit;">' + rowsHtml + '</table>';
    }).join('');
    return getKopSuratHtml(s) +
      '<table style="width:auto;font-size:inherit;margin-bottom:' + sp.secGap + 'px;line-height:' + sp.lh + ';">' +
        '<tr><td style="border:0;padding:' + sp.kvPad + 'px 8px ' + sp.kvPad + 'px 0;">Nomor</td><td style="border:0;padding:' + sp.kvPad + 'px 6px;">:</td><td class="mono" style="border:0;padding:' + sp.kvPad + 'px 0;font-size:0.92em;">' + esc(d.nomorSurat || '-') + '</td></tr>' +
        '<tr><td style="border:0;padding:' + sp.kvPad + 'px 8px ' + sp.kvPad + 'px 0;">Lampiran</td><td style="border:0;padding:' + sp.kvPad + 'px 6px;">:</td><td style="border:0;padding:' + sp.kvPad + 'px 0;">' + esc(d.lampiran || '-') + '</td></tr>' +
        '<tr><td style="border:0;padding:' + sp.kvPad + 'px 8px ' + sp.kvPad + 'px 0;">Perihal</td><td style="border:0;padding:' + sp.kvPad + 'px 6px;">:</td><td style="border:0;padding:' + sp.kvPad + 'px 0;"><strong>' + esc(d.perihal || '-') + '</strong></td></tr>' +
      '</table>' +
      '<div style="margin-bottom:' + sp.secGap + 'px;line-height:' + sp.lh + ';">Kepada Yth.<br/><strong>' + esc(d.tujuan || '-') + '</strong><br/>Di Tempat</div>' +
      '<div>' + isiHtml + '</div>' +
      '<div style="margin-top:' + sp.sigGap + 'px;width:265px;margin-left:auto;line-height:' + sp.lh + ';">' +
        '<div>' + esc(s.kecamatan || 'Gapura') + ', ' + esc(fmtIndoDate(d.tanggalSurat)) + '<br/>Kepala Madrasah,</div>' +
        '<div style="height:56px;"></div>' +
        '<div><strong><u>' + esc(d.penandatangan || s.kepalaMadrasah) + '</u></strong><br/><span style="font-size:0.88em;">NIP. ' + esc(s.nipKepala || '-') + '</span></div>' +
      '</div>';
  }

  function downloadOfflineLetterDoc(d) {
    var sp = getOfflineSpacing(state.outgoingSpacing);
    var html = '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id"><head><meta charset="UTF-8" /><title>' + esc(d.perihal) + '</title>' +
      '<style>@page WordSection1{size:21cm 29.7cm;margin:1.4cm 1.8cm 1.4cm 1.8cm;mso-header-margin:0.8cm;mso-footer-margin:0.8cm;} div.WordSection1{page:WordSection1;} body,table{font-family:Cambria,"Times New Roman",serif;font-size:13pt;line-height:' + sp.docLh + ';color:#000;}</style></head><body>' +
      '<div class="WordSection1">' + buildPreviewInnerHtml(d, false) + '</div></body></html>';
    var blob = new Blob(['\\uFEFF', html], { type: 'application/msword;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'surat-keluar.doc';
    a.click();
    URL.revokeObjectURL(url);
  }

  function fmtIndoDate(iso) {
    if (!iso) return '-';
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    var bln = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    var m = parseInt(p[1], 10) - 1;
    var dy = parseInt(p[2], 10);
    if (isNaN(m) || m < 0 || m > 11 || isNaN(dy)) return iso;
    return dy + ' ' + bln[m] + ' ' + p[0];
  }

  function formatStudentBlockOffline(st) {
    var jk = st.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan';
    var nisnStr = st.nisn ? (st.nis ? st.nisn + ' / ' + st.nis : st.nisn) : (st.nis || '-');
    return 'Nama Siswa        : ' + st.nama + '\\n' +
      'NISN / NIS        : ' + nisnStr + '\\n' +
      'NIK               : ' + (st.nik || '-') + '\\n' +
      'Tempat, Tgl Lahir : ' + (st.tempatLahir || '-') + ', ' + fmtIndoDate(st.tanggalLahir) + '\\n' +
      'Jenis Kelamin     : ' + jk + '\\n' +
      'Kelas             : ' + (st.kelas || '-') + '\\n' +
      'Status Keaktifan  : ' + (st.status || 'Aktif') + '\\n' +
      'Nama Ayah         : ' + (st.namaAyah || st.namaWali || '-') + '\\n' +
      'Nama Ibu          : ' + (st.namaIbu || '-') + '\\n' +
      'Alamat            : ' + (st.alamat || '-');
  }

  function buildStudentSyncedTextOffline(kategori, st, currentIsi) {
    var s = db.school;
    var block = formatStudentBlockOffline(st);
    if (kategori === 'Keterangan') {
      var stKalimat = st.status === 'Aktif'
        ? 'adalah benar-benar peserta didik berstatus Aktif pada ' + s.namaMadrasah + ' Tahun Ajaran ' + s.tahunAjaran + ' Semester ' + s.semester + ' dan berkelakuan baik.'
        : (st.status === 'Lulus'
          ? 'adalah benar-benar peserta didik pada ' + s.namaMadrasah + ' yang telah dinyatakan Lulus.'
          : 'adalah benar-benar peserta didik yang tercatat pada ' + s.namaMadrasah + ' dengan status Mutasi.');
      return {
        tujuan: st.nama + ' (Kelas ' + st.kelas + ') / Instansi Terkait',
        perihal: 'Surat Keterangan Siswa ' + st.status + ' - ' + st.nama,
        isiSurat: 'Yang bertanda tangan di bawah ini, Kepala ' + s.namaMadrasah + ' Kecamatan ' + s.kecamatan + ' Kabupaten ' + s.kabupaten + ', menerangkan dengan sesungguhnya bahwa:\\n\\n' + block + '\\n\\nYang bersangkutan ' + stKalimat + '\\n\\nDemikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.'
      };
    }
    var base = String(currentIsi || findTemplateByCat(kategori).isi);
    var refBlock = 'Data Peserta Didik:\\n' + block;
    var idx = base.indexOf('Data Peserta Didik:');
    var updated = idx !== -1 ? base.slice(0, idx).trimEnd() + '\\n\\n' + refBlock : base + '\\n\\n' + refBlock;
    return {
      tujuan: (kategori === 'Undangan' || kategori === 'Pemberitahuan')
        ? ('Bapak/Ibu ' + (st.namaAyah || st.namaWali || 'Orang Tua/Wali') + ' (Wali dari ' + st.nama + ' - Kelas ' + st.kelas + ')')
        : null,
      perihal: null,
      isiSurat: updated
    };
  }

  function renderOutgoingLetters(root) {
    var d = ensureOutgoingDraft();
    var s = db.school;
    var q = state.outgoingSearch.toLowerCase();
    var list = (db.outgoingLetters || []).filter(function(item) {
      if (state.outgoingStatus !== 'Semua' && item.status !== state.outgoingStatus) return false;
      if (q && (item.nomorSurat + ' ' + item.tujuan + ' ' + item.perihal + ' ' + item.penandatangan).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var templates = getOutgoingTemplates();
    var tplButtonsHtml = templates.map(function(t) {
      var active = !state.outgoingEditingId && d.kategori === t.kategori;
      return '<button type="button" class="btn' + (active ? ' btn-primary' : '') + '" data-use-tpl="' + esc(t.kategori) + '" style="' + (active ? '' : 'background:#ecfdf5;border-color:#a7f3d0;color:#064e3b;') + 'font-size:12px;">' + esc(t.label) + '</button>';
    }).join('');

    var selectedStudent = (db.students || []).find(function(st) { return st.id === state.outgoingStudentId; }) || null;
    var sq = (state.outgoingStudentQuery || '').toLowerCase();
    var studentChoices = (db.students || []).filter(function(st) {
      if (!sq) return true;
      return (st.nama + ' ' + st.nisn + ' ' + (st.nik || '') + ' ' + st.kelas).toLowerCase().indexOf(sq) !== -1;
    });

    var studentPickerListHtml = !state.outgoingStudentPickerOpen ? '' :
      '<div style="margin-top:8px;border:1px solid #a7f3d0;border-radius:8px;background:#fff;padding:8px;">' +
        '<input class="input" id="off-stu-search" placeholder="Cari nama siswa, NISN, NIK, kelas..." value="' + esc(state.outgoingStudentQuery) + '" style="margin-bottom:6px;padding:6px 9px;font-size:12px;" />' +
        '<div style="max-height:170px;overflow-y:auto;border:1px solid #f1f5f9;border-radius:6px;">' +
          (studentChoices.length === 0 ? '<div style="padding:10px;text-align:center;font-size:12px;color:#64748b;">Siswa tidak ditemukan</div>' :
            studentChoices.map(function(st) {
              var isSel = state.outgoingStudentId === st.id;
              return '<button type="button" data-pick-stu="' + esc(st.id) + '" style="display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border:0;border-bottom:1px solid #f1f5f9;text-align:left;cursor:pointer;font-size:12px;' + (isSel ? 'background:#0f5132;color:#fff;' : 'background:#fff;color:#0f172a;') + '">' +
                '<span><strong>' + esc(st.nama) + '</strong><br/><span class="mono" style="font-size:10px;opacity:0.8;">NISN ' + esc(st.nisn || '-') + ' · NIK ' + esc(st.nik || '-') + ' · Kelas ' + esc(st.kelas) + '</span></span>' +
                '<span style="font-size:10px;font-weight:700;">' + esc(st.status) + '</span>' +
              '</button>';
            }).join('')
          ) +
          '<button type="button" id="btn-pick-manual-inlist" style="display:block;width:100%;padding:7px 10px;border:0;background:#f8fafc;text-align:left;font-size:12px;font-weight:600;color:#0f5132;cursor:pointer;">+ Lainnya / Isi Identitas Secara Manual</button>' +
        '</div>' +
      '</div>';

    var syncedSummaryHtml = (!selectedStudent || state.outgoingSyncMode !== 'student') ? '' :
      '<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:#fff;border:1px solid #bbf7d0;font-size:11px;line-height:1.45;">' +
        '<div><strong>Data Tersinkron:</strong> ' + esc(selectedStudent.nama) + ' (' + esc(selectedStudent.kelas) + ' · ' + esc(selectedStudent.status) + ')</div>' +
        '<div class="mono">NISN: ' + esc(selectedStudent.nisn || '-') + ' · NIK: ' + esc(selectedStudent.nik || '-') + '</div>' +
        '<div>TTL: ' + esc(selectedStudent.tempatLahir || '-') + ', ' + esc(fmtIndoDate(selectedStudent.tanggalLahir)) + ' (' + (selectedStudent.jenisKelamin==='L'?'Laki-laki':'Perempuan') + ')</div>' +
        '<div>Ayah: ' + esc(selectedStudent.namaAyah || selectedStudent.namaWali || '-') + ' · Ibu: ' + esc(selectedStudent.namaIbu || '-') + '</div>' +
      '</div>';

    var studentSyncBoxHtml =
      '<div style="margin-bottom:12px;padding:10px 12px;border-radius:10px;border:1px solid #a7f3d0;background:#ecfdf5;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
          '<strong style="font-size:12px;color:#064e3b;">Sinkronisasi Data Siswa / Lainnya</strong>' +
          '<div style="display:flex;gap:4px;">' +
            '<button type="button" class="btn' + (state.outgoingSyncMode==='student'?' btn-primary':'') + '" id="btn-mode-stu" style="font-size:11px;padding:3px 8px;">Data Siswa</button>' +
            '<button type="button" class="btn' + (state.outgoingSyncMode==='manual'?' btn-primary':'') + '" id="btn-mode-man" style="font-size:11px;padding:3px 8px;">Lainnya (Manual)</button>' +
          '</div>' +
        '</div>' +
        (state.outgoingSyncMode === 'student' ? (
          '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn" id="btn-toggle-stu-picker" style="flex:1;justify-content:space-between;font-size:12px;background:#fff;">' +
              '<span>' + (selectedStudent ? esc(selectedStudent.nama) + ' (' + esc(selectedStudent.kelas) + ' · ' + esc(selectedStudent.status) + ')' : 'Pilih Nama Siswa dari Database (' + (db.students || []).length + ')...') + '</span>' +
              '<span>▼</span>' +
            '</button>' +
            (selectedStudent ? '<button type="button" class="btn btn-primary" id="btn-reapply-stu" style="font-size:12px;">Terapkan</button>' : '') +
          '</div>' +
          studentPickerListHtml +
          syncedSummaryHtml
        ) : '<div style="margin-top:6px;font-size:11px;color:#475569;">Mode manual aktif: klik langsung teks di Pratinjau Surat Lengkap sebelah kanan bila ingin mengedit isi surat.</div>') +
      '</div>';

    var identityPanelHtml = !state.outgoingIdentityOpen ? '' :
      '<div style="margin-top:12px;padding:12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<strong style="font-size:13px;color:#064e3b;">Pengeditan Cepat Identitas Kop &amp; Penandatangan</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="btn' + (state.outgoingKopMode==='image'?' btn-primary':'') + '" id="btn-kop-img" style="font-size:12px;">Kop Gambar Resmi</button>' +
            '<button type="button" class="btn' + (state.outgoingKopMode==='text'?' btn-primary':'') + '" id="btn-kop-txt" style="font-size:12px;">Kop Teks (Custom)</button>' +
            '<button type="button" class="btn btn-primary" id="btn-save-id" style="font-size:12px;">Simpan Identitas</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div><label class="field-label">Yayasan</label><input class="input" id="id-yayasan" value="' + esc(s.yayasan) + '" /></div>' +
          '<div><label class="field-label">Nama Madrasah</label><input class="input" id="id-nama" value="' + esc(s.namaMadrasah) + '" /></div>' +
          '<div><label class="field-label">Kepala Madrasah</label><input class="input" id="id-kepala" value="' + esc(s.kepalaMadrasah) + '" /></div>' +
          '<div><label class="field-label">NIP Kepala</label><input class="input mono" id="id-nip" value="' + esc(s.nipKepala) + '" /></div>' +
          '<div><label class="field-label">NSM</label><input class="input mono" id="id-nsm" value="' + esc(s.nsm) + '" /></div>' +
          '<div><label class="field-label">NPSN</label><input class="input mono" id="id-npsn" value="' + esc(s.npsn) + '" /></div>' +
          '<div><label class="field-label">Alamat</label><input class="input" id="id-alamat" value="' + esc(s.alamat) + '" /></div>' +
          '<div><label class="field-label">Kecamatan</label><input class="input" id="id-kec" value="' + esc(s.kecamatan) + '" /></div>' +
          '<div><label class="field-label">Email</label><input class="input" id="id-email" value="' + esc(s.email) + '" /></div>' +
        '</div>' +
      '</div>';

    root.innerHTML =
      '<div class="card no-print">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><h2 style="margin:0;font-size:18px;">Studio Template &amp; Pratinjau Surat Keluar</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">Editor &amp; Pratinjau Kop Surat dalam 1 Halaman · ' + (db.outgoingLetters || []).length + ' surat tersimpan</p></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn" id="btn-toggle-id">Edit Identitas Kop &amp; Kepala</button>' +
            '<button type="button" class="btn" id="btn-add-outgoing">+ Draft Baru</button>' +
          '</div>' +
        '</div>' +
        identityPanelHtml +
        '<div style="margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9;">' +
          '<div style="font-size:11px;font-weight:700;color:#475569;margin-bottom:8px;text-transform:uppercase;">Pilih Template Kategori Surat (Tinggal Edit):</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' + tplButtonsHtml + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="studio-split">' +
        '<form id="studio-out-form" class="card no-print" style="margin:0;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #f1f5f9;padding-bottom:8px;">' +
            '<strong style="font-size:14px;">' + (state.outgoingEditingId ? 'Edit Identitas Surat Terpilih' : 'Identitas &amp; Pengaturan Surat') + '</strong>' +
            '<button type="button" class="btn" id="btn-reset-draft-text" style="font-size:11px;padding:4px 8px;">Reset Template</button>' +
          '</div>' +
          studentSyncBoxHtml +
          '<div class="grid-2">' +
            '<div><label class="field-label">Kategori</label><select name="kategori" id="d-kategori">' + templates.map(function(t){ return '<option ' + (d.kategori===t.kategori?'selected':'') + '>' + esc(t.kategori) + '</option>'; }).join('') + '</select></div>' +
            '<div><label class="field-label">Status</label><select name="status" id="d-status"><option ' + (d.status==='Konsep'?'selected':'') + '>Konsep</option><option ' + (d.status==='Terkirim'?'selected':'') + '>Terkirim</option><option ' + (d.status==='Diarsipkan'?'selected':'') + '>Diarsipkan</option></select></div>' +
            '<div><label class="field-label">Nomor Surat *</label><input class="input mono" name="nomorSurat" id="d-nomor" value="' + esc(d.nomorSurat) + '" required /></div>' +
            '<div><label class="field-label">Tanggal Surat *</label><input type="date" class="input" name="tanggalSurat" id="d-tanggal" value="' + esc(d.tanggalSurat) + '" required /></div>' +
            '<div><label class="field-label">Lampiran</label><input class="input" name="lampiran" id="d-lampiran" value="' + esc(d.lampiran || '-') + '" /></div>' +
            '<div><label class="field-label">Penandatangan</label><input class="input" name="penandatangan" id="d-ttd" value="' + esc(d.penandatangan || '') + '" /></div>' +
            '<div style="grid-column:span 2;"><label class="field-label">Tujuan Surat (Kepada Yth.) *</label><input class="input" name="tujuan" id="d-tujuan" value="' + esc(d.tujuan) + '" required /></div>' +
            '<div style="grid-column:span 2;"><label class="field-label">Perihal *</label><input class="input" name="perihal" id="d-perihal" value="' + esc(d.perihal) + '" required /></div>' +
            '<div><label class="field-label">Pengolah</label><input class="input" name="pengolah" id="d-pengolah" value="' + esc(d.pengolah || '') + '" /></div>' +
            '<div><label class="field-label">Keterangan</label><input class="input" name="keterangan" id="d-ket" value="' + esc(d.keterangan || '') + '" /></div>' +
          '</div>' +
          '<div style="margin-top:10px;padding:8px 10px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;font-size:11px;color:#475569;">Klik langsung teks pada <strong>Pratinjau Surat Lengkap</strong> di sebelah kanan bila ingin mengedit isi surat.</div>' +
          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">' +
            '<button type="submit" class="btn btn-primary">' + (state.outgoingEditingId ? 'Simpan Perubahan' : 'Simpan ke Agenda') + '</button>' +
          '</div>' +
        '</form>' +
        '<div>' +
          '<div class="card no-print" style="margin-bottom:10px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<strong style="font-size:12px;text-transform:uppercase;">Pratinjau Kertas A4 (210 × 297 mm)</strong>' +
              '<div style="display:inline-flex;align-items:center;gap:4px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:2px 4px;">' +
                '<span style="font-size:11px;color:#64748b;padding:0 4px;">Spasi:</span>' +
                '<button type="button" class="btn' + (state.outgoingSpacing==='rapat'?' btn-primary':'') + '" data-off-spacing="rapat" style="font-size:11px;padding:2px 7px;">1.15</button>' +
                '<button type="button" class="btn' + (state.outgoingSpacing==='standar'?' btn-primary':'') + '" data-off-spacing="standar" style="font-size:11px;padding:2px 7px;">1.35</button>' +
                '<button type="button" class="btn' + (state.outgoingSpacing==='lega'?' btn-primary':'') + '" data-off-spacing="lega" style="font-size:11px;padding:2px 7px;">1.55</button>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-primary" id="btn-print-pdf">Cetak A4 / PDF</button>' +
              '<button type="button" class="btn" id="btn-export-doc">Word (.doc)</button>' +
            '</div>' +
          '</div>' +
          '<div style="overflow-x:auto;padding-bottom:4px;">' +
            '<div class="print-letter-sheet" id="live-letter-preview">' + buildPreviewInnerHtml(d, true) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card no-print" style="padding:0;overflow:hidden;">' +
        '<div style="padding:14px 16px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<strong>Daftar Agenda Surat Keluar</strong>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input class="input input-inline" id="out-search" placeholder="Cari nomor, tujuan, perihal..." value="' + esc(state.outgoingSearch) + '" />' +
            '<select id="out-status" style="width:auto;"><option value="Semua">Semua Status</option><option ' + (state.outgoingStatus==='Konsep'?'selected':'') + '>Konsep</option><option ' + (state.outgoingStatus==='Terkirim'?'selected':'') + '>Terkirim</option><option ' + (state.outgoingStatus==='Diarsipkan'?'selected':'') + '>Diarsipkan</option></select>' +
          '</div>' +
        '</div>' +
        '<table><thead><tr><th>Nomor &amp; Tanggal</th><th>Tujuan</th><th>Perihal &amp; Kategori</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>' +
        '<tbody>' +
        (list.length === 0 ? '<tr><td colspan="5" style="text-align:center;padding:24px;color:#64748b;">Tidak ada surat keluar.</td></tr>' :
          list.map(function(item) {
            return '<tr>' +
              '<td class="mono"><strong>' + esc(item.nomorSurat) + '</strong><div style="color:#64748b;font-size:11px;">' + esc(item.tanggalSurat) + '</div></td>' +
              '<td>' + esc(item.tujuan) + '</td>' +
              '<td><strong>' + esc(item.perihal) + '</strong><div style="color:#64748b;font-size:12px;">' + esc(item.kategori) + '</div></td>' +
              '<td><span class="' + (item.status==='Terkirim' || item.status==='Diarsipkan' ? 'status-aktif' : 'status-warn') + '">' + esc(item.status) + '</span></td>' +
              '<td class="text-right" style="white-space:nowrap;">' +
                '<button type="button" class="btn" data-edit-out="' + esc(item.id) + '">Edit / Pratinjau</button> ' +
                '<button type="button" class="btn btn-danger" data-del-out="' + esc(item.id) + '">Hapus</button>' +
              '</td>' +
            '</tr>';
          }).join('')
        ) +
        '</tbody></table>' +
      '</div>';

    document.getElementById('btn-mode-stu').onclick = function() {
      state.outgoingSyncMode = 'student';
      state.outgoingStudentPickerOpen = true;
      renderOutgoingLetters(root);
    };
    document.getElementById('btn-mode-man').onclick = function() {
      state.outgoingSyncMode = 'manual';
      state.outgoingStudentId = '';
      state.outgoingStudentPickerOpen = false;
      renderOutgoingLetters(root);
    };
    var btnTogglePicker = document.getElementById('btn-toggle-stu-picker');
    if (btnTogglePicker) {
      btnTogglePicker.onclick = function() {
        state.outgoingStudentPickerOpen = !state.outgoingStudentPickerOpen;
        renderOutgoingLetters(root);
      };
    }
    var btnReapply = document.getElementById('btn-reapply-stu');
    if (btnReapply && selectedStudent) {
      btnReapply.onclick = function() {
        var res = buildStudentSyncedTextOffline(d.kategori, selectedStudent, d.isiSurat);
        if (res.tujuan) d.tujuan = res.tujuan;
        if (res.perihal) d.perihal = res.perihal;
        d.isiSurat = res.isiSurat;
        showToast('Data siswa "' + selectedStudent.nama + '" diterapkan.');
        renderOutgoingLetters(root);
      };
    }
    var stuSearchEl = document.getElementById('off-stu-search');
    if (stuSearchEl) {
      stuSearchEl.oninput = function(e) {
        state.outgoingStudentQuery = e.target.value;
        renderOutgoingLetters(root);
        var nextEl = document.getElementById('off-stu-search');
        if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(nextEl.value.length, nextEl.value.length); }
      };
    }
    root.querySelectorAll('[data-pick-stu]').forEach(function(btn) {
      btn.onclick = function() {
        var stId = btn.getAttribute('data-pick-stu');
        var stObj = (db.students || []).find(function(x) { return x.id === stId; });
        if (!stObj) return;
        state.outgoingSyncMode = 'student';
        state.outgoingStudentId = stObj.id;
        state.outgoingStudentPickerOpen = false;
        var res = buildStudentSyncedTextOffline(d.kategori, stObj, d.isiSurat);
        if (res.tujuan) d.tujuan = res.tujuan;
        if (res.perihal) d.perihal = res.perihal;
        d.isiSurat = res.isiSurat;
        showToast('Identitas "' + stObj.nama + '" disinkronkan.');
        renderOutgoingLetters(root);
      };
    });
    var btnPickManual = document.getElementById('btn-pick-manual-inlist');
    if (btnPickManual) {
      btnPickManual.onclick = function() {
        state.outgoingSyncMode = 'manual';
        state.outgoingStudentId = '';
        state.outgoingStudentPickerOpen = false;
        renderOutgoingLetters(root);
      };
    }

    document.getElementById('btn-toggle-id').onclick = function() {
      state.outgoingIdentityOpen = !state.outgoingIdentityOpen;
      renderOutgoingLetters(root);
    };
    if (state.outgoingIdentityOpen) {
      document.getElementById('btn-kop-img').onclick = function() { state.outgoingKopMode = 'image'; renderOutgoingLetters(root); };
      document.getElementById('btn-kop-txt').onclick = function() { state.outgoingKopMode = 'text'; renderOutgoingLetters(root); };
      document.getElementById('btn-save-id').onclick = function() {
        db.school.yayasan = document.getElementById('id-yayasan').value;
        db.school.namaMadrasah = document.getElementById('id-nama').value;
        db.school.kepalaMadrasah = document.getElementById('id-kepala').value;
        db.school.nipKepala = document.getElementById('id-nip').value;
        db.school.nsm = document.getElementById('id-nsm').value;
        db.school.npsn = document.getElementById('id-npsn').value;
        db.school.alamat = document.getElementById('id-alamat').value;
        db.school.kecamatan = document.getElementById('id-kec').value;
        db.school.email = document.getElementById('id-email').value;
        state.outgoingDraft.penandatangan = db.school.kepalaMadrasah;
        saveDb('Identitas kop & madrasah diperbarui.');
        renderOutgoingLetters(root);
      };
    }

    function bindInlinePreviewEdits() {
      var previewRoot = document.getElementById('live-letter-preview');
      if (!previewRoot) return;
      previewRoot.querySelectorAll('[data-off-p]').forEach(function(el) {
        el.onblur = function() {
          var bIdx = parseInt(el.getAttribute('data-off-p'), 10);
          var blks = parseBodyBlocksOffline(d.isiSurat || findTemplateByCat(d.kategori).isi);
          if (blks[bIdx] && blks[bIdx].type === 'paragraph') {
            blks[bIdx].text = el.innerText;
            d.isiSurat = serializeBodyBlocksOffline(blks);
          }
        };
      });
      previewRoot.querySelectorAll('[data-off-kv]').forEach(function(el) {
        el.onblur = function() {
          var parts = String(el.getAttribute('data-off-kv') || '').split(':');
          var bIdx = parseInt(parts[0], 10);
          var rIdx = parseInt(parts[1], 10);
          var blks = parseBodyBlocksOffline(d.isiSurat || findTemplateByCat(d.kategori).isi);
          if (blks[bIdx] && blks[bIdx].type === 'kv' && blks[bIdx].rows[rIdx]) {
            blks[bIdx].rows[rIdx].value = el.innerText;
            d.isiSurat = serializeBodyBlocksOffline(blks);
          }
        };
      });
    }

    function syncLiveDraft() {
      d.kategori = document.getElementById('d-kategori').value;
      d.status = document.getElementById('d-status').value;
      d.nomorSurat = document.getElementById('d-nomor').value;
      d.tanggalSurat = document.getElementById('d-tanggal').value;
      d.lampiran = document.getElementById('d-lampiran').value;
      d.penandatangan = document.getElementById('d-ttd').value;
      d.tujuan = document.getElementById('d-tujuan').value;
      d.perihal = document.getElementById('d-perihal').value;
      d.pengolah = document.getElementById('d-pengolah').value;
      d.keterangan = document.getElementById('d-ket').value;
      document.getElementById('live-letter-preview').innerHTML = buildPreviewInnerHtml(d, true);
      bindInlinePreviewEdits();
    }

    bindInlinePreviewEdits();
    ['d-kategori','d-status','d-nomor','d-tanggal','d-lampiran','d-ttd','d-tujuan','d-perihal','d-pengolah','d-ket'].forEach(function(fid) {
      document.getElementById(fid).addEventListener('input', syncLiveDraft);
    });

    document.getElementById('btn-add-outgoing').onclick = function() {
      state.outgoingEditingId = null;
      state.outgoingDraft = null;
      renderOutgoingLetters(root);
    };
    document.getElementById('btn-reset-draft-text').onclick = function() {
      var t = findTemplateByCat(d.kategori);
      d.isiSurat = t.isi;
      renderOutgoingLetters(root);
    };
    root.querySelectorAll('[data-use-tpl]').forEach(function(btn) {
      btn.onclick = function() {
        var c = btn.getAttribute('data-use-tpl');
        var t = findTemplateByCat(c);
        var today = new Date().toISOString().slice(0, 10);
        state.outgoingEditingId = null;
        state.outgoingDraft = {
          nomorSurat: makeNomorSurat(c, today),
          tanggalSurat: today,
          tujuan: t.tujuan,
          perihal: t.perihal,
          kategori: t.kategori,
          lampiran: t.lampiran,
          isiSurat: t.isi,
          penandatangan: db.school.kepalaMadrasah || '',
          pengolah: t.pengolah,
          status: 'Konsep',
          keterangan: ''
        };
        renderOutgoingLetters(root);
      };
    });

    document.getElementById('studio-out-form').onsubmit = function(e) {
      e.preventDefault();
      syncLiveDraft();
      var obj = Object.assign({ id: state.outgoingEditingId || ('sk-' + Date.now()) }, d);
      if (state.outgoingEditingId) {
        db.outgoingLetters = db.outgoingLetters.map(function(x) { return x.id === state.outgoingEditingId ? obj : x; });
        saveDb('Surat keluar diperbarui.');
      } else {
        db.outgoingLetters.unshift(obj);
        state.outgoingEditingId = obj.id;
        saveDb('Surat keluar disimpan ke agenda.');
      }
      renderOutgoingLetters(root);
    };

    document.getElementById('btn-print-pdf').onclick = function() { window.print(); };
    document.getElementById('btn-export-doc').onclick = function() { downloadOfflineLetterDoc(d); };
    root.querySelectorAll('[data-off-spacing]').forEach(function(btn) {
      btn.onclick = function() {
        state.outgoingSpacing = btn.getAttribute('data-off-spacing') || 'standar';
        renderOutgoingLetters(root);
      };
    });
    document.getElementById('out-search').oninput = function(e) { state.outgoingSearch = e.target.value; renderOutgoingLetters(root); };
    document.getElementById('out-status').onchange = function(e) { state.outgoingStatus = e.target.value; renderOutgoingLetters(root); };
    root.querySelectorAll('[data-edit-out]').forEach(function(btn) {
      btn.onclick = function() {
        var found = (db.outgoingLetters || []).find(function(x) { return x.id === btn.getAttribute('data-edit-out'); });
        if (found) {
          state.outgoingEditingId = found.id;
          state.outgoingDraft = Object.assign({}, found, { isiSurat: found.isiSurat || findTemplateByCat(found.kategori).isi });
          renderOutgoingLetters(root);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      };
    });
    root.querySelectorAll('[data-del-out]').forEach(function(btn) {
      btn.onclick = function() {
        var id = btn.getAttribute('data-del-out');
        db.outgoingLetters = (db.outgoingLetters || []).filter(function(x) { return x.id !== id; });
        if (state.outgoingEditingId === id) state.outgoingEditingId = null;
        saveDb('Surat keluar dihapus.');
        renderOutgoingLetters(root);
      };
    });
  }

  function compressOfflinePhoto(file, cb) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function() {
      try {
        var maxDim = 1280;
        var w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        var c = document.createElement('canvas');
        c.width = Math.max(1, w);
        c.height = Math.max(1, h);
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        var out = c.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(url);
        cb(null, out);
      } catch (err) {
        URL.revokeObjectURL(url);
        cb(err);
      }
    };
    img.onerror = function() {
      URL.revokeObjectURL(url);
      cb(new Error('Gagal memuat gambar'));
    };
    img.src = url;
  }

  function renderActivityDocs(root) {
    if (!Array.isArray(db.activityPhotoPages) || db.activityPhotoPages.length === 0) {
      db.activityPhotoPages = [defaultBlankPhotoPage()];
    }
    var pages = db.activityPhotoPages;
    var filledCount = pages.reduce(function(acc, p) {
      return acc + (p.slots || []).filter(function(s) { return !!s.imageDataUrl; }).length;
    }, 0);

    var headerActions = state.activitySubTab === 'photos'
      ? '<div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">' +
          '<button type="button" class="btn" id="btn-add-photo-page">+ Tambah Halaman (3 Kotak)</button>' +
          '<button type="button" class="btn btn-primary" id="btn-print-photo-pages">Cetak Foto (A4)</button>' +
        '</div>'
      : '<div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">' +
          '<button type="button" class="btn btn-primary" id="btn-add-activity">+ Tambah Kegiatan</button>' +
        '</div>';

    var subTabBar =
      '<div class="no-print" style="margin-top:14px;padding-top:14px;border-top:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
        '<div style="display:inline-flex;gap:4px;background:#f1f5f9;padding:4px;border-radius:8px;">' +
          '<button type="button" id="tab-act-photos" class="btn" style="border:0;padding:6px 12px;font-size:12px;' + (state.activitySubTab==='photos'?'background:#fff;color:#0f5132;':'background:transparent;color:#475569;') + '">Halaman Foto Kegiatan (3 Kotak)</button>' +
          '<button type="button" id="tab-act-docs" class="btn" style="border:0;padding:6px 12px;font-size:12px;' + (state.activitySubTab==='docs'?'background:#fff;color:#0f5132;':'background:transparent;color:#475569;') + '">Arsip Dokumen Kegiatan (' + (db.activityDocs || []).length + ')</button>' +
        '</div>' +
        (state.activitySubTab==='photos' ? '<span style="font-size:12px;color:#64748b;">1 halaman A4 dibagi 3 kotak bersusun vertikal. Klik Insert Picture untuk mengambil gambar dari komputer.</span>' : '') +
      '</div>';

    if (state.activitySubTab === 'photos') {
      var pagesHtml = pages.map(function(page, pIdx) {
        var hasMeta = !!(String(page.judulHalaman || '').trim() || String(page.tanggal || '').trim());
        var slotsHtml = [0, 1, 2].map(function(sIdx) {
          var slot = (page.slots && page.slots[sIdx]) || { id: page.id + '-' + sIdx, imageDataUrl: '', caption: '', fitMode: 'contain' };
          var hasImg = !!slot.imageDataUrl;
          var hasCap = !!String(slot.caption || '').trim();
          var frameContent = hasImg
            ? '<img src="' + esc(slot.imageDataUrl) + '" alt="Foto ' + (sIdx + 1) + '" />' +
              '<div class="photo-actions no-print">' +
                '<button type="button" class="btn" style="padding:4px 8px;font-size:11px;" data-pick-photo="' + esc(page.id) + ':' + sIdx + '">Ganti</button>' +
                '<button type="button" class="btn" style="padding:4px 8px;font-size:11px;" data-fit-photo="' + esc(page.id) + ':' + sIdx + '">' + (slot.fitMode==='cover'?'Utuh':'Penuh') + '</button>' +
                '<button type="button" class="btn btn-danger" style="padding:4px 8px;font-size:11px;" data-clear-photo="' + esc(page.id) + ':' + sIdx + '">Hapus</button>' +
              '</div>'
            : '<div class="no-print" style="text-align:center;padding:16px;">' +
                '<div style="font-size:12px;font-weight:700;color:#334155;">Kotak Foto ' + (sIdx + 1) + '</div>' +
                '<div style="font-size:11px;color:#64748b;margin:4px 0 10px;">Pilih foto kegiatan dari penyimpanan komputer Anda</div>' +
                '<button type="button" class="btn" style="border-color:#a7f3d0;color:#0f5132;" data-pick-photo="' + esc(page.id) + ':' + sIdx + '">Insert Picture</button>' +
              '</div>';
          return '<div class="photo-box">' +
            '<input type="file" accept="image/*" style="display:none;" id="file-' + esc(page.id) + '-' + sIdx + '" data-file-photo="' + esc(page.id) + ':' + sIdx + '" />' +
            '<div class="photo-frame ' + (hasImg ? 'filled ' : '') + (slot.fitMode === 'cover' ? 'cover' : '') + '">' + frameContent + '</div>' +
            '<input type="text" class="' + (hasCap ? '' : 'hide-empty-print') + '" data-cap-photo="' + esc(page.id) + ':' + sIdx + '" value="' + esc(slot.caption || '') + '" placeholder="Keterangan Foto ' + (sIdx + 1) + ' (opsional)..." style="border:0;background:transparent;text-align:center;font-size:12px;color:#334155;padding:4px 0;outline:none;width:100%;" />' +
          '</div>';
        }).join('');

        return '<div class="no-print" style="max-width:210mm;margin:0 auto 6px;display:flex;justify-content:space-between;align-items:center;">' +
            '<span style="font-size:12px;font-weight:600;color:#475569;">Halaman ' + (pIdx + 1) + ' dari ' + pages.length + ' · A4 (3 Kotak Vertikal)</span>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="btn" style="padding:4px 10px;font-size:11px;" data-clear-page="' + esc(page.id) + '">Kosongkan Halaman</button>' +
              (pages.length > 1 ? '<button type="button" class="btn btn-danger" style="padding:4px 10px;font-size:11px;" data-del-page="' + esc(page.id) + '">Hapus Halaman</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="print-photo-sheet">' +
            '<div class="' + (hasMeta ? '' : 'hide-empty-print') + '" style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:12px;">' +
              '<input type="text" data-page-title="' + esc(page.id) + '" value="' + esc(page.judulHalaman || '') + '" placeholder="Judul Dokumentasi Kegiatan (opsional)..." style="border:0;background:transparent;font-size:14px;font-weight:700;color:#0f172a;outline:none;flex:1;" />' +
              '<input type="text" data-page-date="' + esc(page.id) + '" value="' + esc(page.tanggal || '') + '" placeholder="Tanggal (opsional)" style="border:0;background:transparent;font-size:12px;color:#475569;text-align:right;outline:none;width:150px;" />' +
            '</div>' +
            '<div class="photo-stack">' + slotsHtml + '</div>' +
          '</div>';
      }).join('');

      root.innerHTML =
        '<div class="card no-print">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
            '<div><h2 style="margin:0;font-size:18px;">Dokumen &amp; Foto Kegiatan Madrasah</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">' + pages.length + ' halaman foto (' + filledCount + '/' + (pages.length * 3) + ' kotak terisi) · ' + (db.activityDocs || []).length + ' arsip kegiatan</p></div>' +
            headerActions +
          '</div>' +
          subTabBar +
        '</div>' +
        pagesHtml;

      document.getElementById('tab-act-photos').onclick = function() { state.activitySubTab = 'photos'; renderActivityDocs(root); };
      document.getElementById('tab-act-docs').onclick = function() { state.activitySubTab = 'docs'; renderActivityDocs(root); };
      document.getElementById('btn-add-photo-page').onclick = function() {
        db.activityPhotoPages.push(defaultBlankPhotoPage());
        saveDb('Halaman kosong baru ditambahkan.');
        renderActivityDocs(root);
      };
      document.getElementById('btn-print-photo-pages').onclick = function() { window.print(); };
      root.querySelectorAll('[data-pick-photo]').forEach(function(btn) {
        btn.onclick = function() {
          var parts = btn.getAttribute('data-pick-photo').split(':');
          var inp = document.getElementById('file-' + parts[0] + '-' + parts[1]);
          if (inp) inp.click();
        };
      });
      root.querySelectorAll('[data-file-photo]').forEach(function(inp) {
        inp.onchange = function(ev) {
          var f = ev.target.files[0];
          if (!f) return;
          var parts = inp.getAttribute('data-file-photo').split(':');
          var pid = parts[0], idx = parseInt(parts[1], 10);
          compressOfflinePhoto(f, function(err, dataUrl) {
            if (err) { showToast('Gagal memuat gambar.'); return; }
            var page = db.activityPhotoPages.find(function(x) { return x.id === pid; });
            if (page && page.slots[idx]) {
              page.slots[idx].imageDataUrl = dataUrl;
              page.slots[idx].fileName = f.name;
              saveDb('Foto berhasil dimasukkan ke Kotak ' + (idx + 1) + '.');
              renderActivityDocs(root);
            }
          });
        };
      });
      root.querySelectorAll('[data-fit-photo]').forEach(function(btn) {
        btn.onclick = function() {
          var parts = btn.getAttribute('data-fit-photo').split(':');
          var page = db.activityPhotoPages.find(function(x) { return x.id === parts[0]; });
          var idx = parseInt(parts[1], 10);
          if (page && page.slots[idx]) {
            page.slots[idx].fitMode = page.slots[idx].fitMode === 'cover' ? 'contain' : 'cover';
            saveDb();
            renderActivityDocs(root);
          }
        };
      });
      root.querySelectorAll('[data-clear-photo]').forEach(function(btn) {
        btn.onclick = function() {
          var parts = btn.getAttribute('data-clear-photo').split(':');
          var page = db.activityPhotoPages.find(function(x) { return x.id === parts[0]; });
          var idx = parseInt(parts[1], 10);
          if (page && page.slots[idx]) {
            page.slots[idx].imageDataUrl = '';
            page.slots[idx].fileName = '';
            saveDb('Foto dihapus dari kotak.');
            renderActivityDocs(root);
          }
        };
      });
      root.querySelectorAll('[data-cap-photo]').forEach(function(inp) {
        inp.oninput = function() {
          var parts = inp.getAttribute('data-cap-photo').split(':');
          var page = db.activityPhotoPages.find(function(x) { return x.id === parts[0]; });
          var idx = parseInt(parts[1], 10);
          if (page && page.slots[idx]) { page.slots[idx].caption = inp.value; saveDb(); }
        };
      });
      root.querySelectorAll('[data-page-title]').forEach(function(inp) {
        inp.oninput = function() {
          var page = db.activityPhotoPages.find(function(x) { return x.id === inp.getAttribute('data-page-title'); });
          if (page) { page.judulHalaman = inp.value; saveDb(); }
        };
      });
      root.querySelectorAll('[data-page-date]').forEach(function(inp) {
        inp.oninput = function() {
          var page = db.activityPhotoPages.find(function(x) { return x.id === inp.getAttribute('data-page-date'); });
          if (page) { page.tanggal = inp.value; saveDb(); }
        };
      });
      root.querySelectorAll('[data-clear-page]').forEach(function(btn) {
        btn.onclick = function() {
          var page = db.activityPhotoPages.find(function(x) { return x.id === btn.getAttribute('data-clear-page'); });
          if (page) {
            page.judulHalaman = ''; page.tanggal = '';
            page.slots.forEach(function(s) { s.imageDataUrl = ''; s.fileName = ''; s.caption = ''; });
            saveDb('Halaman foto dikosongkan.');
            renderActivityDocs(root);
          }
        };
      });
      root.querySelectorAll('[data-del-page]').forEach(function(btn) {
        btn.onclick = function() {
          var id = btn.getAttribute('data-del-page');
          if (db.activityPhotoPages.length > 1) {
            db.activityPhotoPages = db.activityPhotoPages.filter(function(x) { return x.id !== id; });
            saveDb('Halaman foto dihapus.');
            renderActivityDocs(root);
          }
        };
      });
      return;
    }

    var q = state.activitySearch.toLowerCase();
    var list = (db.activityDocs || []).filter(function(item) {
      if (state.activityStatus !== 'Semua' && item.status !== state.activityStatus) return false;
      if (q && (item.namaKegiatan + ' ' + item.tempat + ' ' + item.penanggungJawab + ' ' + item.kategori).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    root.innerHTML =
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><h2 style="margin:0;font-size:18px;">Dokumen &amp; Foto Kegiatan Madrasah</h2><p style="margin:2px 0 0;font-size:12px;color:#64748b;">Total ' + (db.activityDocs || []).length + ' dokumen kegiatan tercatat</p></div>' +
          headerActions +
        '</div>' +
        subTabBar +
        '<div class="toolbar no-print">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input class="input input-inline" id="act-search" placeholder="Cari kegiatan, tempat, PJ..." value="' + esc(state.activitySearch) + '" />' +
            '<select id="act-status" style="width:auto;"><option value="Semua">Semua Status</option><option ' + (state.activityStatus==='Terjadwal'?'selected':'') + '>Terjadwal</option><option ' + (state.activityStatus==='Terlaksana'?'selected':'') + '>Terlaksana</option><option ' + (state.activityStatus==='Laporan Selesai'?'selected':'') + '>Laporan Selesai</option></select>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="padding:0;overflow:hidden;">' +
        '<table><thead><tr><th>Tanggal</th><th>Nama Kegiatan &amp; Tempat</th><th>Penanggung Jawab</th><th>Kategori</th><th>Lampiran</th><th>Status</th><th class="text-right no-print">Aksi</th></tr></thead>' +
        '<tbody>' +
        (list.length === 0 ? '<tr><td colspan="7" style="text-align:center;padding:32px;color:#64748b;">Tidak ada dokumen kegiatan.</td></tr>' :
          list.map(function(item) {
            var attachHtml = item.lampiranDataUrl
              ? '<a href="' + esc(item.lampiranDataUrl) + '" download="' + esc(item.lampiranNama || 'lampiran') + '" style="color:#0f5132;font-weight:600;text-decoration:underline;">' + esc(item.lampiranNama || 'Unduh') + '</a>'
              : esc(item.lampiranNama || '-');
            return '<tr>' +
              '<td class="mono">' + esc(item.tanggalKegiatan) + '</td>' +
              '<td><strong>' + esc(item.namaKegiatan) + '</strong><div style="color:#64748b;font-size:12px;">' + esc(item.tempat || '-') + '</div></td>' +
              '<td><div>' + esc(item.penanggungJawab || '-') + '</div><div style="color:#64748b;font-size:11px;">' + esc(item.peserta || '') + '</div></td>' +
              '<td>' + esc(item.kategori) + '</td>' +
              '<td style="font-size:12px;">' + attachHtml + '</td>' +
              '<td><span class="' + (item.status==='Laporan Selesai' || item.status==='Terlaksana' ? 'status-aktif' : 'status-warn') + '">' + esc(item.status) + '</span></td>' +
              '<td class="text-right no-print" style="white-space:nowrap;">' +
                '<button type="button" class="btn" data-edit-act="' + esc(item.id) + '">Ubah</button> ' +
                '<button type="button" class="btn btn-danger" data-del-act="' + esc(item.id) + '">Hapus</button>' +
              '</td>' +
            '</tr>';
          }).join('')
        ) +
        '</tbody></table>' +
      '</div>';

    document.getElementById('tab-act-photos').onclick = function() { state.activitySubTab = 'photos'; renderActivityDocs(root); };
    document.getElementById('tab-act-docs').onclick = function() { state.activitySubTab = 'docs'; renderActivityDocs(root); };
    document.getElementById('act-search').addEventListener('input', function(e) { state.activitySearch = e.target.value; renderActivityDocs(root); });
    document.getElementById('act-status').addEventListener('change', function(e) { state.activityStatus = e.target.value; renderActivityDocs(root); });
    document.getElementById('btn-add-activity').addEventListener('click', function() { openActivityModal(null); });
    root.querySelectorAll('[data-edit-act]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var found = (db.activityDocs || []).find(function(x) { return x.id === btn.getAttribute('data-edit-act'); });
        if (found) openActivityModal(found);
      });
    });
    root.querySelectorAll('[data-del-act]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = btn.getAttribute('data-del-act');
        db.activityDocs = (db.activityDocs || []).filter(function(x) { return x.id !== id; });
        saveDb('Dokumen kegiatan dihapus.');
        renderActivityDocs(root);
      });
    });
  }

  function openActivityModal(item) {
    var d = item || { id: '', namaKegiatan: '', tanggalKegiatan: new Date().toISOString().slice(0,10), tempat: '', penanggungJawab: '', kategori: 'Akademik', peserta: '', ringkasan: '', status: 'Terlaksana', lampiranNama: '', lampiranDataUrl: '' };
    var tempAttachName = d.lampiranNama || '';
    var tempAttachUrl = d.lampiranDataUrl || '';
    var modal = document.getElementById('modal-body');
    modal.innerHTML =
      '<h3 style="margin:0 0 14px;">' + (item ? 'Ubah Dokumen Kegiatan' : 'Tambah Dokumen Kegiatan') + '</h3>' +
      '<form id="m-activity-form">' +
        '<div class="grid-2">' +
          '<div style="grid-column:span 2;"><label class="field-label">Nama Kegiatan *</label><input class="input" name="namaKegiatan" value="' + esc(d.namaKegiatan) + '" required /></div>' +
          '<div><label class="field-label">Tanggal Kegiatan *</label><input type="date" class="input" name="tanggalKegiatan" value="' + esc(d.tanggalKegiatan) + '" required /></div>' +
          '<div><label class="field-label">Tempat / Lokasi</label><input class="input" name="tempat" value="' + esc(d.tempat) + '" /></div>' +
          '<div><label class="field-label">Penanggung Jawab</label><input class="input" name="penanggungJawab" value="' + esc(d.penanggungJawab) + '" /></div>' +
          '<div><label class="field-label">Kategori</label><input class="input" name="kategori" value="' + esc(d.kategori) + '" /></div>' +
          '<div><label class="field-label">Peserta</label><input class="input" name="peserta" value="' + esc(d.peserta) + '" /></div>' +
          '<div><label class="field-label">Status</label><select name="status"><option ' + (d.status==='Terjadwal'?'selected':'') + '>Terjadwal</option><option ' + (d.status==='Terlaksana'?'selected':'') + '>Terlaksana</option><option ' + (d.status==='Laporan Selesai'?'selected':'') + '>Laporan Selesai</option></select></div>' +
          '<div><label class="field-label">Nama File / Referensi Lampiran</label><input class="input" id="act-lampiran-nama" name="lampiranNama" value="' + esc(d.lampiranNama || '') + '" /></div>' +
          '<div><label class="field-label">Unggah File (Opsional, maks 400KB)</label><input type="file" class="input" id="act-lampiran-file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" /></div>' +
          '<div style="grid-column:span 2;"><label class="field-label">Ringkasan Kegiatan</label><textarea name="ringkasan" rows="2">' + esc(d.ringkasan) + '</textarea></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px;">' +
          '<button type="button" class="btn" id="mact-cancel">Batal</button>' +
          '<button type="submit" class="btn btn-primary">Simpan</button>' +
        '</div>' +
      '</form>';
    var backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('open');
    document.getElementById('mact-cancel').onclick = function() { backdrop.classList.remove('open'); };
    document.getElementById('act-lampiran-file').onchange = function(ev) {
      var f = ev.target.files[0];
      if (!f) return;
      document.getElementById('act-lampiran-nama').value = f.name;
      tempAttachName = f.name;
      if (f.size <= 400 * 1024) {
        var r = new FileReader();
        r.onload = function() { tempAttachUrl = typeof r.result === 'string' ? r.result : ''; };
        r.readAsDataURL(f);
      } else {
        tempAttachUrl = '';
        showToast('Ukuran file >400KB, hanya nama file yang disimpan.');
      }
    };
    document.getElementById('m-activity-form').onsubmit = function(e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var obj = { id: item ? item.id : 'keg-' + Date.now(), lampiranDataUrl: tempAttachUrl };
      fd.forEach(function(v, k) { obj[k] = v; });
      if (!obj.lampiranNama && tempAttachName) obj.lampiranNama = tempAttachName;
      if (item) {
        db.activityDocs = db.activityDocs.map(function(x) { return x.id === item.id ? obj : x; });
        saveDb('Dokumen kegiatan diperbarui.');
      } else {
        db.activityDocs.unshift(obj);
        saveDb('Dokumen kegiatan ditambahkan.');
      }
      backdrop.classList.remove('open');
      render();
    };
  }

  function renderBackup(root) {
    root.innerHTML =
      '<div class="card">' +
        '<h2 style="margin:0 0 8px;font-size:18px;">Ekspor &amp; Cadangan Data Offline</h2>' +
        '<p style="margin:0 0 16px;font-size:13px;color:#64748b;">File HTML ini berjalan 100% offline di PC Desktop. Anda dapat mencadangkan seluruh data ke file JSON kapan saja.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary" id="btn-export-json">Unduh Backup JSON</button>' +
          '<label class="btn" style="cursor:pointer;">Pulihkan dari JSON<input type="file" id="import-json" accept=".json" style="display:none;" /></label>' +
        '</div>' +
      '</div>';

    document.getElementById('btn-export-json').onclick = function() {
      var blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'backup-madrasah-offline.json';
      a.click();
      URL.revokeObjectURL(url);
    };
    document.getElementById('import-json').onchange = function(e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function() {
        try {
          var parsed = JSON.parse(reader.result);
          if (parsed && parsed.school && Array.isArray(parsed.students) && Array.isArray(parsed.teachers)) {
            if (!Array.isArray(parsed.incomingLetters)) parsed.incomingLetters = [];
            if (!Array.isArray(parsed.outgoingLetters)) parsed.outgoingLetters = [];
            if (!Array.isArray(parsed.activityDocs)) parsed.activityDocs = [];
            if (!Array.isArray(parsed.activityPhotoPages) || parsed.activityPhotoPages.length === 0) parsed.activityPhotoPages = [defaultBlankPhotoPage()];
            if (!Array.isArray(parsed.orgStructure)) parsed.orgStructure = db.orgStructure || [];
            db = parsed;
            saveDb('Data berhasil dipulihkan dari JSON.');
            render();
          } else {
            showToast('Format JSON tidak valid.');
          }
        } catch (err) {
          showToast('Gagal membaca file JSON.');
        }
      };
      reader.readAsText(file);
    };
  }

  render();
})();
</script>
</body>
</html>`;
}

function escapeHtmlText(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
