import {
  ArrowUpDown,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  FileDown,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {Fragment, useMemo, useRef, useState} from 'react';
import {
  buildNomorSuratByCategory,
  buildStudentSyncPayload,
  getTemplateByCategory,
  OUTGOING_LETTER_TEMPLATES,
  parseLetterBodyBlocks,
  serializeLetterBodyBlocks,
} from '../data/letterTemplates';
import {SchoolProfile, StatusSuratKeluar, Student, SuratKeluar} from '../types/madrasah';
import {
  exportLetterToDoc,
  exportLetterToPdf,
  KOP_SURAT_IMAGE_PATH,
  KopMode,
  LETTER_SPACING_CONFIGS,
  LetterSpacingPreset,
} from '../utils/letterExport';
import {formatTanggalIndo, generateId} from '../utils/storage';
import {ConfirmDialog} from './ConfirmDialog';

interface OutgoingLettersViewProps {
  school: SchoolProfile;
  onSaveSchool: (updated: SchoolProfile) => void;
  students: Student[];
  letters: SuratKeluar[];
  onAdd: (letter: SuratKeluar) => void;
  onUpdate: (letter: SuratKeluar) => void;
  onDelete: (id: string) => void;
  onExportCsv: () => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

type SortKey = 'tanggalSurat' | 'nomorSurat' | 'tujuan' | 'status';

const SPACING_CLASSES: Record<
  LetterSpacingPreset,
  {
    sheetLeading: string;
    kopMb: string;
    metaGapY: string;
    tujuanMt: string;
    bodyMt: string;
    bodySpaceY: string;
    kvMy: string;
    kvGapY: string;
    sigMt: string;
  }
> = {
  rapat: {
    sheetLeading: 'leading-[1.22]',
    kopMb: 'mb-3.5',
    metaGapY: 'gap-y-0.5',
    tujuanMt: 'mt-3.5',
    bodyMt: 'mt-3.5',
    bodySpaceY: 'space-y-2',
    kvMy: 'my-1.5',
    kvGapY: 'gap-y-0.5',
    sigMt: 'mt-7',
  },
  standar: {
    sheetLeading: 'leading-[1.38]',
    kopMb: 'mb-4',
    metaGapY: 'gap-y-1',
    tujuanMt: 'mt-4',
    bodyMt: 'mt-4',
    bodySpaceY: 'space-y-3',
    kvMy: 'my-2',
    kvGapY: 'gap-y-1',
    sigMt: 'mt-9',
  },
  lega: {
    sheetLeading: 'leading-[1.58]',
    kopMb: 'mb-5',
    metaGapY: 'gap-y-1.5',
    tujuanMt: 'mt-5',
    bodyMt: 'mt-5',
    bodySpaceY: 'space-y-4',
    kvMy: 'my-2.5',
    kvGapY: 'gap-y-1.5',
    sigMt: 'mt-11',
  },
};

export function OutgoingLettersView({
  school,
  onSaveSchool,
  students,
  letters,
  onAdd,
  onUpdate,
  onDelete,
  onExportCsv,
  onNotify,
}: OutgoingLettersViewProps) {
  const studioRef = useRef<HTMLDivElement>(null);

  const buildInitialDraft = (kategori = 'Undangan'): Omit<SuratKeluar, 'id'> => {
    const tpl = getTemplateByCategory(kategori);
    const today = new Date().toISOString().slice(0, 10);
    return {
      nomorSurat: buildNomorSuratByCategory(letters.length + 1, tpl.kategori, today),
      tanggalSurat: today,
      tujuan: tpl.tujuanDefault,
      perihal: tpl.perihalDefault,
      kategori: tpl.kategori,
      lampiran: tpl.lampiranDefault,
      isiSurat: tpl.buildIsiSurat(school),
      penandatangan: school.kepalaMadrasah,
      pengolah: tpl.pengolahDefault,
      status: 'Konsep',
      keterangan: tpl.keteranganDefault,
    };
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<SuratKeluar, 'id'>>(() => buildInitialDraft('Undangan'));
  const [kopMode, setKopMode] = useState<KopMode>('image');
  const [spacingPreset, setSpacingPreset] = useState<LetterSpacingPreset>('standar');
  const [kopImageError, setKopImageError] = useState(false);

  // Student synchronization state
  const [syncSource, setSyncSource] = useState<'student' | 'manual'>('student');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentPickerOpen, setStudentPickerOpen] = useState<boolean>(false);
  const [studentQuery, setStudentQuery] = useState<string>('');
  const [studentClassFilter, setStudentClassFilter] = useState<string>('Semua');

  // Easy inline school/kop identity editor
  const [identityOpen, setIdentityOpen] = useState(false);
  const [identityForm, setIdentityForm] = useState<SchoolProfile>(school);

  // Export states
  const [exportingPdf, setExportingPdf] = useState(false);
  const [previewRev, setPreviewRev] = useState(0);

  // Agenda table filter/sort
  const [search, setSearch] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusSuratKeluar>('Semua');
  const [sortKey, setSortKey] = useState<SortKey>('tanggalSurat');
  const [sortAsc, setSortAsc] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SuratKeluar | null>(null);

  // Live merged school preview so edits inside identityForm reflect immediately on preview
  const activeSchool: SchoolProfile = identityOpen ? identityForm : school;

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const studentClasses = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.kelas).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, 'id')
    );
  }, [students]);

  const filteredStudentsForPicker = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (studentClassFilter !== 'Semua' && s.kelas !== studentClassFilter) return false;
      if (q) {
        const hay = `${s.nama} ${s.nisn} ${s.nis} ${s.nik || ''} ${s.kelas} ${s.namaAyah || ''} ${s.namaIbu || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [students, studentQuery, studentClassFilter]);

  const categories = useMemo(() => {
    const base = OUTGOING_LETTER_TEMPLATES.map((t) => t.kategori) as string[];
    const extra = letters.map((l) => l.kategori).filter((k) => k && !base.includes(k));
    return [...base, ...Array.from(new Set(extra))];
  }, [letters]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return letters
      .filter((l) => {
        if (statusFilter !== 'Semua' && l.status !== statusFilter) return false;
        if (kategoriFilter !== 'Semua' && l.kategori !== kategoriFilter) return false;
        if (q) {
          const hay = `${l.nomorSurat} ${l.tujuan} ${l.perihal} ${l.pengolah} ${l.isiSurat || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = (a[sortKey] || '').localeCompare(b[sortKey] || '', 'id');
        return sortAsc ? cmp : -cmp;
      });
  }, [letters, search, kategoriFilter, statusFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((p) => !p);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const applyStudentToDraft = (
    student: Student,
    targetKategori: string = draft.kategori,
    baseIsi: string = draft.isiSurat || ''
  ) => {
    const payload = buildStudentSyncPayload(targetKategori, activeSchool, student, baseIsi);
    setDraft((prev) => ({
      ...prev,
      tujuan: payload.tujuan ?? prev.tujuan,
      perihal: payload.perihal ?? prev.perihal,
      isiSurat: payload.isiSurat,
    }));
  };

  const handleSelectStudent = (student: Student) => {
    setSyncSource('student');
    setSelectedStudentId(student.id);
    setStudentPickerOpen(false);
    applyStudentToDraft(student, draft.kategori, draft.isiSurat || '');
    setPreviewRev((r) => r + 1);
    onNotify?.(`Identitas siswa "${student.nama}" disinkronkan ke isi surat.`);
  };

  const handleSwitchToManual = () => {
    setSyncSource('manual');
    setSelectedStudentId('');
    setStudentPickerOpen(false);
    if (draft.kategori === 'Keterangan') {
      const tpl = getTemplateByCategory('Keterangan');
      setDraft((prev) => ({
        ...prev,
        tujuan: tpl.tujuanDefault,
        perihal: tpl.perihalDefault,
        isiSurat: tpl.buildIsiSurat(activeSchool),
      }));
      setPreviewRev((r) => r + 1);
    }
    onNotify?.('Mode isi identitas manual / lainnya diaktifkan.');
  };

  const selectTemplateCategory = (kategori: string) => {
    const tpl = getTemplateByCategory(kategori);
    const today = draft.tanggalSurat || new Date().toISOString().slice(0, 10);
    setEditingId(null);

    if (kategori === 'Keterangan' && syncSource === 'student' && selectedStudent) {
      const payload = buildStudentSyncPayload('Keterangan', activeSchool, selectedStudent, '');
      setDraft({
        nomorSurat: buildNomorSuratByCategory(letters.length + 1, tpl.kategori, today),
        tanggalSurat: today,
        tujuan: payload.tujuan || tpl.tujuanDefault,
        perihal: payload.perihal || tpl.perihalDefault,
        kategori: tpl.kategori,
        lampiran: tpl.lampiranDefault,
        isiSurat: payload.isiSurat,
        penandatangan: activeSchool.kepalaMadrasah,
        pengolah: tpl.pengolahDefault,
        status: 'Konsep',
        keterangan: tpl.keteranganDefault,
      });
    } else {
      setDraft({
        nomorSurat: buildNomorSuratByCategory(letters.length + 1, tpl.kategori, today),
        tanggalSurat: today,
        tujuan: tpl.tujuanDefault,
        perihal: tpl.perihalDefault,
        kategori: tpl.kategori,
        lampiran: tpl.lampiranDefault,
        isiSurat: tpl.buildIsiSurat(activeSchool),
        penandatangan: activeSchool.kepalaMadrasah,
        pengolah: tpl.pengolahDefault,
        status: 'Konsep',
        keterangan: tpl.keteranganDefault,
      });
    }

    if (kategori === 'Keterangan' && !selectedStudentId) {
      setStudentPickerOpen(true);
    }
    setPreviewRev((r) => r + 1);
  };

  const reloadTemplateIntoDraft = (kategori: string) => {
    const tpl = getTemplateByCategory(kategori);
    const tanggal = draft.tanggalSurat || new Date().toISOString().slice(0, 10);
    const isi =
      kategori === 'Keterangan' && syncSource === 'student' && selectedStudent
        ? tpl.buildIsiSurat(activeSchool, selectedStudent)
        : tpl.buildIsiSurat(activeSchool);
    setDraft((prev) => ({
      ...prev,
      kategori: tpl.kategori,
      nomorSurat: editingId
        ? prev.nomorSurat
        : buildNomorSuratByCategory(letters.length + 1, tpl.kategori, tanggal),
      tujuan: tpl.tujuanDefault,
      perihal: tpl.perihalDefault,
      lampiran: tpl.lampiranDefault,
      pengolah: tpl.pengolahDefault,
      isiSurat: isi,
    }));
    setPreviewRev((r) => r + 1);
  };

  const loadLetterIntoStudio = (item: SuratKeluar) => {
    const tpl = getTemplateByCategory(item.kategori);
    setEditingId(item.id);
    setDraft({
      nomorSurat: item.nomorSurat,
      tanggalSurat: item.tanggalSurat,
      tujuan: item.tujuan,
      perihal: item.perihal,
      kategori: item.kategori,
      lampiran: item.lampiran || '-',
      isiSurat: item.isiSurat || tpl.buildIsiSurat(activeSchool),
      penandatangan: item.penandatangan || activeSchool.kepalaMadrasah,
      pengolah: item.pengolah || 'Tata Usaha',
      status: item.status,
      keterangan: item.keterangan || '',
    });
    setPreviewRev((r) => r + 1);
    studioRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const parsedBodyBlocks = useMemo(
    () => parseLetterBodyBlocks(draft.isiSurat || ''),
    [draft.isiSurat]
  );

  const handleUpdateParagraphBlock = (blockIndex: number, nextText: string) => {
    const updatedBlocks = parsedBodyBlocks.map((b, idx) =>
      idx === blockIndex && b.type === 'paragraph' ? {...b, text: nextText} : b
    );
    setDraft((prev) => ({...prev, isiSurat: serializeLetterBodyBlocks(updatedBlocks)}));
  };

  const handleUpdateKvRowValue = (blockIndex: number, rowIndex: number, nextVal: string) => {
    const updatedBlocks = parsedBodyBlocks.map((b, idx) => {
      if (idx !== blockIndex || b.type !== 'kv') return b;
      return {
        ...b,
        rows: b.rows.map((r, rIdx) => (rIdx === rowIndex ? {...r, value: nextVal} : r)),
      };
    });
    setDraft((prev) => ({...prev, isiSurat: serializeLetterBodyBlocks(updatedBlocks)}));
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdate({id: editingId, ...draft});
    } else {
      const newId = generateId('sk');
      onAdd({id: newId, ...draft});
      setEditingId(newId);
    }
  };

  const handleSaveIdentity = () => {
    onSaveSchool(identityForm);
    setDraft((prev) => ({
      ...prev,
      penandatangan: identityForm.kepalaMadrasah || prev.penandatangan,
    }));
  };

  const handleToggleIdentity = () => {
    if (!identityOpen) {
      setIdentityForm(school);
    }
    setIdentityOpen((prev) => !prev);
  };

  const handleDownloadPdf = async (
    targetLetter: Omit<SuratKeluar, 'id'> & {id?: string} = draft
  ) => {
    setExportingPdf(true);
    try {
      await exportLetterToPdf(targetLetter, activeSchool, kopMode, spacingPreset);
      onNotify?.('File PDF surat A4 berhasil diunduh.');
    } catch {
      onNotify?.('Gagal mengekspor PDF. Gunakan tombol Cetak Langsung sebagai alternatif.', 'error');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadDoc = async (
    targetLetter: Omit<SuratKeluar, 'id'> & {id?: string} = draft
  ) => {
    try {
      await exportLetterToDoc(targetLetter, activeSchool, kopMode, spacingPreset);
      onNotify?.('File Word (.doc) ukuran A4 berhasil diunduh.');
    } catch {
      onNotify?.('Gagal mengunduh file Word.', 'error');
    }
  };

  const statusColor = (status: StatusSuratKeluar) => {
    if (status === 'Diarsipkan') return 'text-[#16A34A]';
    if (status === 'Terkirim') return 'text-[#0F5132]';
    return 'text-[#D97706]';
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  const spCls = SPACING_CLASSES[spacingPreset];

  return (
    <div ref={studioRef} className="space-y-6 print:space-y-0">
      {/* Top Bar + Category Template Selector */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Studio Template &amp; Pratinjau Surat Keluar
            </h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{activeSchool.namaMadrasah}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>Editor &amp; Pratinjau Kop Surat dalam 1 Halaman</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{letters.length} Surat tersimpan</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleIdentity}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                identityOpen
                  ? 'border-[#0F5132] bg-emerald-50 text-[#0F5132]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Edit Identitas Kop &amp; Kepala
              {identityOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => selectTemplateCategory(draft.kategori || 'Undangan')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Draft Baru
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 text-slate-500" />
              CSV Agenda
            </button>
          </div>
        </div>

        {/* Collapsible Easy School & Kop Identity Editor */}
        {identityOpen && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/70 pb-3">
              <div>
                <h2 className="text-sm font-bold text-emerald-950">
                  Pengeditan Cepat Identitas Kop Surat &amp; Penandatangan
                </h2>
                <p className="text-xs text-emerald-800/80">
                  Pilih tampilan Kop Gambar resmi atau Kop Teks yang langsung mengikuti isian identitas di bawah.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-emerald-200">
                  <button
                    type="button"
                    onClick={() => {
                      setKopImageError(false);
                      setKopMode('image');
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      kopMode === 'image'
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Kop Gambar Resmi
                  </button>
                  <button
                    type="button"
                    onClick={() => setKopMode('text')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      kopMode === 'text'
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Kop Teks (Custom)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSaveIdentity}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B3D26] whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5" />
                  Simpan Identitas
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Nama Yayasan</label>
                <input
                  type="text"
                  value={identityForm.yayasan}
                  onChange={(e) => setIdentityForm({...identityForm, yayasan: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Nama Madrasah</label>
                <input
                  type="text"
                  value={identityForm.namaMadrasah}
                  onChange={(e) => setIdentityForm({...identityForm, namaMadrasah: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">NSM</label>
                <input
                  type="text"
                  value={identityForm.nsm}
                  onChange={(e) => setIdentityForm({...identityForm, nsm: e.target.value})}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">NPSN</label>
                <input
                  type="text"
                  value={identityForm.npsn}
                  onChange={(e) => setIdentityForm({...identityForm, npsn: e.target.value})}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600">Alamat Lengkap</label>
                <input
                  type="text"
                  value={identityForm.alamat}
                  onChange={(e) => setIdentityForm({...identityForm, alamat: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Kecamatan</label>
                <input
                  type="text"
                  value={identityForm.kecamatan}
                  onChange={(e) => setIdentityForm({...identityForm, kecamatan: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Kabupaten</label>
                <input
                  type="text"
                  value={identityForm.kabupaten}
                  onChange={(e) => setIdentityForm({...identityForm, kabupaten: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Email</label>
                <input
                  type="email"
                  value={identityForm.email}
                  onChange={(e) => setIdentityForm({...identityForm, email: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Website</label>
                <input
                  type="text"
                  value={identityForm.website}
                  onChange={(e) => setIdentityForm({...identityForm, website: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">Kepala Madrasah</label>
                <input
                  type="text"
                  value={identityForm.kepalaMadrasah}
                  onChange={(e) =>
                    setIdentityForm({...identityForm, kepalaMadrasah: e.target.value})
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">NIP Kepala</label>
                <input
                  type="text"
                  value={identityForm.nipKepala}
                  onChange={(e) => setIdentityForm({...identityForm, nipKepala: e.target.value})}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
          </div>
        )}

        {/* Ready-to-Use Category Templates Strip */}
        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#0F5132]" />
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Pilih Template Kategori Surat
              </span>
            </div>
            <span className="text-xs text-slate-400">
              Klik kategori untuk mengisi otomatis naskah &amp; pratinjau
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {OUTGOING_LETTER_TEMPLATES.map((tpl) => {
              const isSelected = !editingId && draft.kategori === tpl.kategori;
              return (
                <button
                  key={tpl.kategori}
                  type="button"
                  onClick={() => selectTemplateCategory(tpl.kategori)}
                  className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0F5132] bg-[#0F5132] text-white shadow-xs'
                      : 'border-emerald-200/80 bg-emerald-50/55 text-emerald-950 hover:bg-emerald-100/70'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{tpl.label}</div>
                  <div
                    className={`mt-0.5 font-mono text-[10px] ${
                      isSelected ? 'text-emerald-100' : 'text-[#0F5132]'
                    }`}
                  >
                    Kode: {tpl.kodeArsip}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ONE-PAGE SPLIT WORKSPACE: Left Editor + Right Live Preview with Official Kop Surat */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start print:block">
        {/* LEFT COLUMN: Easy Editor */}
        <form
          onSubmit={handleSaveDraft}
          className="no-print xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {editingId ? 'Edit Identitas Surat Terpilih' : 'Identitas & Pengaturan Surat'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Setiap perubahan langsung tampil pada Pratinjau Surat Lengkap di sebelah kanan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => reloadTemplateIntoDraft(draft.kategori)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              title="Muat ulang teks bawaan template kategori"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Template
            </button>
          </div>

          {/* STUDENT DATABASE SYNC BOX */}
          <div
            className={`rounded-xl border p-3.5 transition-colors ${
              draft.kategori === 'Keterangan' || selectedStudent
                ? 'border-emerald-300 bg-emerald-50/50'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0F5132]" />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Sinkronisasi Data Siswa / Lainnya
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Isi otomatis Nama, NISN, NIK, TTL, JK, Kelas, Status &amp; Ortu ke isi surat.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSyncSource('student');
                    setStudentPickerOpen(true);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    syncSource === 'student'
                      ? 'bg-[#0F5132] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Data Siswa
                </button>
                <button
                  type="button"
                  onClick={handleSwitchToManual}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    syncSource === 'manual'
                      ? 'bg-[#0F5132] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lainnya (Manual)
                </button>
              </div>
            </div>

            {syncSource === 'student' && (
              <div className="mt-2.5 space-y-2.5">
                {/* Student Picker Trigger Button */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStudentPickerOpen((o) => !o)}
                    className="flex flex-1 items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-[#0F5132] hover:bg-emerald-50/40"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <UserCheck className="h-4 w-4 shrink-0 text-[#0F5132]" />
                      {selectedStudent ? (
                        <span className="truncate">
                          {selectedStudent.nama}{' '}
                          <span className="font-mono text-[11px] text-slate-500">
                            ({selectedStudent.kelas} · {selectedStudent.status})
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          Klik untuk Pilih Nama Siswa dari Database ({students.length} siswa)...
                        </span>
                      )}
                    </span>
                    {studentPickerOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                  </button>

                  {selectedStudent && (
                    <button
                      type="button"
                      onClick={() => {
                        applyStudentToDraft(selectedStudent, draft.kategori, draft.isiSurat || '');
                        setPreviewRev((r) => r + 1);
                        onNotify?.(`Data "${selectedStudent.nama}" diterapkan ulang ke surat.`);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F5132] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26] whitespace-nowrap"
                      title="Salin ulang data siswa ke isi surat"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Terapkan
                    </button>
                  )}
                </div>

                {/* Clickable Student-Name Picker Dropdown / Menu */}
                {studentPickerOpen && (
                  <div className="rounded-lg border border-emerald-200 bg-white p-2.5 shadow-sm space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[160px]">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="search"
                          value={studentQuery}
                          onChange={(e) => setStudentQuery(e.target.value)}
                          placeholder="Cari nama siswa, NISN, NIK, kelas..."
                          className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none"
                        />
                      </div>
                      <select
                        aria-label="Filter Kelas Siswa"
                        value={studentClassFilter}
                        onChange={(e) => setStudentClassFilter(e.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-[#0F5132] focus:outline-none"
                      >
                        <option value="Semua">Semua Kelas</option>
                        {studentClasses.map((kls) => (
                          <option key={kls} value={kls}>
                            Kelas {kls}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 rounded-md border border-slate-100">
                      {filteredStudentsForPicker.length === 0 ? (
                        <div className="p-3 text-center text-xs text-slate-500">
                          Tidak ada siswa yang cocok dengan pencarian.
                        </div>
                      ) : (
                        filteredStudentsForPicker.map((s) => {
                          const isCurrent = selectedStudentId === s.id;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => handleSelectStudent(s)}
                              className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                                isCurrent
                                  ? 'bg-[#0F5132] text-white'
                                  : 'bg-white text-slate-800 hover:bg-emerald-50'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold truncate">{s.nama}</div>
                                <div
                                  className={`font-mono text-[10px] truncate ${
                                    isCurrent ? 'text-emerald-100' : 'text-slate-500'
                                  }`}
                                >
                                  NISN {s.nisn || '-'} · NIK {s.nik || '-'} · Kelas {s.kelas}
                                </div>
                              </div>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  isCurrent
                                    ? 'bg-white/20 text-white'
                                    : s.status === 'Aktif'
                                      ? 'bg-emerald-100 text-[#0F5132]'
                                      : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {s.status}
                              </span>
                            </button>
                          );
                        })
                      )}
                      <button
                        type="button"
                        onClick={handleSwitchToManual}
                        className="flex w-full items-center gap-2 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <UserPlus className="h-3.5 w-3.5 text-[#0F5132]" />
                        Lainnya / Isi Identitas Secara Manual
                      </button>
                    </div>
                  </div>
                )}

                {/* Synced 9-Field Student Data Summary Card */}
                {selectedStudent && (
                  <div className="rounded-lg border border-emerald-200 bg-white p-2.5 text-[11px]">
                    <div className="mb-1.5 flex items-center justify-between border-b border-slate-100 pb-1">
                      <span className="font-bold text-[#0F5132]">
                        Data Tersinkron (Database Siswa)
                      </span>
                      <span className="font-semibold text-slate-600">
                        Status: {selectedStudent.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-700">
                      <div>
                        <span className="text-slate-400">Nama:</span>{' '}
                        <span className="font-semibold text-slate-900">{selectedStudent.nama}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Kelas:</span>{' '}
                        <span className="font-mono font-semibold text-slate-900">
                          {selectedStudent.kelas}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">NISN:</span>{' '}
                        <span className="font-mono">{selectedStudent.nisn || '-'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">NIK:</span>{' '}
                        <span className="font-mono">{selectedStudent.nik || '-'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400">TTL:</span>{' '}
                        <span>
                          {selectedStudent.tempatLahir || '-'},{' '}
                          {formatTanggalIndo(selectedStudent.tanggalLahir)}
                        </span>{' '}
                        <span className="text-slate-400">
                          ({selectedStudent.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Ayah:</span>{' '}
                        <span>{selectedStudent.namaAyah || selectedStudent.namaWali || '-'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Ibu:</span>{' '}
                        <span>{selectedStudent.namaIbu || '-'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {syncSource === 'manual' && (
              <p className="mt-2 text-[11px] text-slate-600">
                Mode manual aktif: klik langsung pada bagian teks di Pratinjau Surat Lengkap sebelah kanan untuk mengubah isian identitas atau isi surat.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Kategori Surat</label>
              <select
                value={draft.kategori}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  if (editingId) setDraft({...draft, kategori: nextCat});
                  else selectTemplateCategory(nextCat);
                }}
                className={inputClass}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Status Arsip</label>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft({...draft, status: e.target.value as StatusSuratKeluar})
                }
                className={inputClass}
              >
                <option value="Konsep">Konsep</option>
                <option value="Terkirim">Terkirim</option>
                <option value="Diarsipkan">Diarsipkan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Nomor Surat *</label>
              <input
                type="text"
                required
                value={draft.nomorSurat}
                onChange={(e) => setDraft({...draft, nomorSurat: e.target.value})}
                className={`${inputClass} font-mono text-xs`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Tanggal Surat *</label>
              <input
                type="date"
                required
                value={draft.tanggalSurat}
                onChange={(e) => setDraft({...draft, tanggalSurat: e.target.value})}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Lampiran</label>
              <input
                type="text"
                value={draft.lampiran || ''}
                onChange={(e) => setDraft({...draft, lampiran: e.target.value})}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Penandatangan</label>
              <input
                type="text"
                value={draft.penandatangan}
                onChange={(e) => setDraft({...draft, penandatangan: e.target.value})}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600">
                Tujuan Surat (Kepada Yth.) *
              </label>
              <input
                type="text"
                required
                value={draft.tujuan}
                onChange={(e) => setDraft({...draft, tujuan: e.target.value})}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600">Perihal *</label>
              <input
                type="text"
                required
                value={draft.perihal}
                onChange={(e) => setDraft({...draft, perihal: e.target.value})}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Pengolah</label>
              <input
                type="text"
                value={draft.pengolah}
                onChange={(e) => setDraft({...draft, pengolah: e.target.value})}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Catatan Arsip</label>
              <input
                type="text"
                value={draft.keterangan}
                onChange={(e) => setDraft({...draft, keterangan: e.target.value})}
                className={inputClass}
              />
            </div>
          </div>

          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            Ingin menyunting kalimat atau isian tertentu? Klik langsung teks di lembar{' '}
            <strong className="text-slate-800">Pratinjau Surat Lengkap</strong> di sebelah kanan.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            {editingId ? (
              <button
                type="button"
                onClick={() => selectTemplateCategory(draft.kategori)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Buat Sebagai Baru
              </button>
            ) : (
              <span className="text-[11px] text-slate-400">Siap disimpan ke agenda</span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26]"
            >
              <Save className="h-3.5 w-3.5" />
              {editingId ? 'Simpan Perubahan' : 'Simpan ke Agenda'}
            </button>
          </div>
        </form>

        {/* RIGHT COLUMN: Live Preview in One Page A4 with Official Kop Surat */}
        <div className="xl:col-span-7 space-y-3 print:w-full print:space-y-0">
          {/* Preview Action Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
                Pratinjau A4 · Cetak 13pt
              </span>
              <span className="text-[11px] text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setKopImageError(false);
                  setKopMode((m) => (m === 'image' ? 'text' : 'image'));
                }}
                className="text-[11px] font-semibold text-[#0F5132] hover:underline"
              >
                {kopMode === 'image' ? 'Pakai Kop Gambar' : 'Pakai Kop Teks'}
              </button>
              <span className="text-[11px] text-slate-300" aria-hidden="true">·</span>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <span className="px-1.5 text-[10px] font-medium text-slate-500">Spasi:</span>
                {(['rapat', 'standar', 'lega'] as const).map((presetKey) => {
                  const cfg = LETTER_SPACING_CONFIGS[presetKey];
                  const active = spacingPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => setSpacingPreset(presetKey)}
                      title={cfg.label}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#0F5132] text-white'
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      {cfg.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={exportingPdf}
                onClick={() => handleDownloadPdf(draft)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-60 whitespace-nowrap"
              >
                <FileDown className="h-3.5 w-3.5" />
                {exportingPdf ? 'Membuat PDF...' : 'Ekspor PDF (.pdf)'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak A4
              </button>
              <button
                type="button"
                onClick={() => handleDownloadDoc(draft)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" />
                Word (.doc)
              </button>
            </div>
          </div>

          {/* Printable A4 Sheet Preview */}
          <div className="overflow-x-auto pb-1 print:overflow-visible print:pb-0">
            <article
              className={`print-letter-sheet rounded-xl border border-slate-200 bg-white shadow-xs font-official text-slate-900 ${spCls.sheetLeading}`}
            >
              {/* KOP SURAT DI ATAS */}
              {kopMode === 'image' && !kopImageError ? (
                <div className={spCls.kopMb}>
                  <img
                    src={KOP_SURAT_IMAGE_PATH}
                    alt={`Kop Surat ${activeSchool.namaMadrasah}`}
                    referrerPolicy="no-referrer"
                    onError={() => setKopImageError(true)}
                    className="block h-auto w-full object-contain"
                  />
                </div>
              ) : (
                <div
                  className={`${spCls.kopMb} border-b-[3px] border-double border-emerald-900 pb-3 text-center`}
                >
                  <p className="text-[0.95em] font-bold uppercase tracking-wider text-emerald-900">
                    {activeSchool.yayasan || 'YAYASAN MAMBAUL ULUM'}
                  </p>
                  <h2 className="mt-0.5 text-[1.35em] font-bold uppercase tracking-wide text-emerald-950">
                    {activeSchool.namaMadrasah}
                  </h2>
                  <p className="mt-0.5 text-[0.82em] text-slate-700">
                    NSM: {activeSchool.nsm} · NPSN: {activeSchool.npsn} · Akreditasi{' '}
                    {activeSchool.akreditasi}
                  </p>
                  <p className="text-[0.82em] text-slate-700">
                    {activeSchool.alamat}, Kec. {activeSchool.kecamatan}, {activeSchool.kabupaten}{' '}
                    {activeSchool.kodePos} · E-mail: {activeSchool.email} · Website:{' '}
                    {activeSchool.website}
                  </p>
                </div>
              )}

              {/* Nomor / Lampiran / Perihal */}
              <div className={`grid grid-cols-[94px_14px_1fr] ${spCls.metaGapY}`}>
                <span>Nomor</span>
                <span>:</span>
                <span className="font-mono text-[0.92em]">{draft.nomorSurat || '-'}</span>
                <span>Lampiran</span>
                <span>:</span>
                <span>{draft.lampiran || '-'}</span>
                <span>Perihal</span>
                <span>:</span>
                <span className="font-bold">{draft.perihal || '-'}</span>
              </div>

              {/* Kepada Yth */}
              <div className={spCls.tujuanMt}>
                <p>Kepada Yth.</p>
                <p className="font-bold">{draft.tujuan || '-'}</p>
                <p>Di Tempat</p>
              </div>

              {/* Isi Surat — langsung pratinjau lengkap dengan titik dua sejajar & dapat diedit langsung */}
              <div
                className={`${spCls.bodyMt} ${spCls.bodySpaceY} ${spCls.sheetLeading} text-slate-900`}
              >
                {parsedBodyBlocks.map((block, bIdx) => {
                  const blockKey = `${previewRev}-${editingId || 'new'}-${draft.kategori}-${selectedStudentId}-${bIdx}`;
                  if (block.type === 'paragraph') {
                    return (
                      <p
                        key={blockKey}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => handleUpdateParagraphBlock(bIdx, e.currentTarget.innerText)}
                        className="whitespace-pre-line text-justify rounded px-1 -mx-1 transition-colors focus:bg-emerald-50/50 focus:outline-none focus:ring-1 focus:ring-emerald-400/60 print:bg-transparent print:ring-0"
                      >
                        {block.text}
                      </p>
                    );
                  }

                  return (
                    <div
                      key={blockKey}
                      className={`${spCls.kvMy} pl-4 grid grid-cols-[164px_16px_1fr] ${spCls.kvGapY}`}
                    >
                      {block.rows.map((row, rIdx) => (
                        <Fragment key={`${blockKey}-r-${rIdx}`}>
                          <span className="text-slate-900">{row.label}</span>
                          <span className="text-center text-slate-900">:</span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleUpdateKvRowValue(bIdx, rIdx, e.currentTarget.innerText)
                            }
                            className="rounded px-1 -mx-1 text-slate-900 transition-colors focus:bg-emerald-50/50 focus:outline-none focus:ring-1 focus:ring-emerald-400/60 print:bg-transparent print:ring-0"
                          >
                            {row.value || '-'}
                          </span>
                        </Fragment>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Signature Block */}
              <div className={`${spCls.sigMt} ml-auto w-72`}>
                <p>
                  {activeSchool.kecamatan || 'Gapura'}, {formatTanggalIndo(draft.tanggalSurat)}
                </p>
                <p>Kepala Madrasah,</p>
                <div className="h-16" />
                <p className="font-bold underline">
                  {draft.penandatangan || activeSchool.kepalaMadrasah}
                </p>
                <p className="text-[0.88em] text-slate-700">NIP. {activeSchool.nipKepala || '-'}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SAVED AGENDA LIST BELOW */}
      <section className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Daftar Arsip &amp; Agenda Surat Keluar</h2>
            <p className="text-xs text-slate-500">
              Klik ikon edit atau pratinjau untuk memuat surat ke editor &amp; kop surat di atas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[210px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari surat tersimpan..."
                className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter Kategori"
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#0F5132] focus:outline-none"
            >
              <option value="Semua">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['Semua', 'Konsep', 'Terkirim', 'Diarsipkan'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Send className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              {letters.length === 0 ? 'Belum Ada Surat Tersimpan' : 'Surat Tidak Ditemukan'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Gunakan editor dan tombol Simpan ke Agenda di atas untuk mengarsipkan surat keluar.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3">No</th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('nomorSurat')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Nomor Surat
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('tanggalSurat')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Tanggal
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('tujuan')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Tujuan &amp; Perihal
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Status
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l, idx) => (
                  <tr
                    key={l.id}
                    className={`hover:bg-slate-50/70 ${editingId === l.id ? 'bg-emerald-50/40' : ''}`}
                  >
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {l.nomorSurat}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {formatTanggalIndo(l.tanggalSurat)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">{l.tujuan}</div>
                      <div className="max-w-md text-xs text-slate-600">{l.perihal}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        Kategori: {l.kategori} · Penandatangan: {l.penandatangan || '-'}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
                      <span className={statusColor(l.status)}>{l.status}</span>
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => loadLetterIntoStudio(l)}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-[#0F5132] hover:bg-emerald-100"
                          title="Buka di Studio Editor & Pratinjau"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit / Pratinjau
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(l)}
                          className="rounded-md p-1.5 text-red-700 hover:bg-red-50"
                          title="Ekspor ke PDF"
                        >
                          <FileDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(l)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Hapus Surat"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Surat Keluar"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus surat keluar "${deleteTarget.perihal}" (${deleteTarget.nomorSurat})?`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
            if (editingId === deleteTarget.id) {
              setEditingId(null);
            }
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
