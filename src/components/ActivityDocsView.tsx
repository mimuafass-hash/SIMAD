import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  FolderKanban,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Paperclip,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useMemo, useRef, useState} from 'react';
import {
  ActivityPhotoPage,
  ActivityPhotoSlot,
  DokumenKegiatan,
  StatusKegiatan,
} from '../types/madrasah';
import {formatTanggalIndo, generateId} from '../utils/storage';
import {ConfirmDialog} from './ConfirmDialog';

interface ActivityDocsViewProps {
  schoolName: string;
  docs: DokumenKegiatan[];
  photoPages: ActivityPhotoPage[];
  onSavePhotoPages: (pages: ActivityPhotoPage[], feedback?: string) => void;
  onAdd: (doc: DokumenKegiatan) => void;
  onUpdate: (doc: DokumenKegiatan) => void;
  onDelete: (id: string) => void;
  onExportCsv: () => void;
  onError: (msg: string) => void;
}

function createEmptyPhotoPage(): ActivityPhotoPage {
  const pageId = generateId('photo-page');
  return {
    id: pageId,
    judulHalaman: '',
    tanggal: '',
    slots: [
      {id: `${pageId}-1`, imageDataUrl: '', fileName: '', caption: '', fitMode: 'contain'},
      {id: `${pageId}-2`, imageDataUrl: '', fileName: '', caption: '', fitMode: 'contain'},
      {id: `${pageId}-3`, imageDataUrl: '', fileName: '', caption: '', fitMode: 'contain'},
    ],
  };
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1280;
        let {width, height} = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas tidak tersedia'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca file gambar'));
    };
    img.src = objectUrl;
  });
}

const EMPTY_FORM: Omit<DokumenKegiatan, 'id'> = {
  namaKegiatan: '',
  tanggalKegiatan: new Date().toISOString().slice(0, 10),
  tempat: '',
  penanggungJawab: '',
  kategori: 'Akademik',
  peserta: '',
  ringkasan: '',
  status: 'Terlaksana',
  lampiranNama: '',
  lampiranDataUrl: '',
};

type SortKey = 'tanggalKegiatan' | 'namaKegiatan' | 'kategori' | 'status';

export function ActivityDocsView({
  schoolName,
  docs,
  photoPages,
  onSavePhotoPages,
  onAdd,
  onUpdate,
  onDelete,
  onExportCsv,
  onError,
}: ActivityDocsViewProps) {
  const [subTab, setSubTab] = useState<'photos' | 'docs'>('photos');
  const [dragTargetKey, setDragTargetKey] = useState<string | null>(null);
  const photoInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [search, setSearch] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusKegiatan>('Semua');
  const [sortKey, setSortKey] = useState<SortKey>('tanggalKegiatan');
  const [sortAsc, setSortAsc] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DokumenKegiatan | null>(null);
  const [form, setForm] = useState<Omit<DokumenKegiatan, 'id'>>(EMPTY_FORM);

  const [detailItem, setDetailItem] = useState<DokumenKegiatan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DokumenKegiatan | null>(null);

  const totalPhotoCount = useMemo(
    () =>
      photoPages.reduce(
        (acc, page) => acc + page.slots.filter((slot) => Boolean(slot.imageDataUrl)).length,
        0
      ),
    [photoPages]
  );

  const updateSlot = (
    pageId: string,
    slotIndex: 0 | 1 | 2,
    updater: (slot: ActivityPhotoSlot) => ActivityPhotoSlot,
    feedback?: string
  ) => {
    const nextPages = photoPages.map((page) => {
      if (page.id !== pageId) return page;
      const nextSlots: [ActivityPhotoSlot, ActivityPhotoSlot, ActivityPhotoSlot] = [
        slotIndex === 0 ? updater(page.slots[0]) : page.slots[0],
        slotIndex === 1 ? updater(page.slots[1]) : page.slots[1],
        slotIndex === 2 ? updater(page.slots[2]) : page.slots[2],
      ];
      return {...page, slots: nextSlots};
    });
    onSavePhotoPages(nextPages, feedback);
  };

  const handleInsertPhotoFile = async (
    pageId: string,
    slotIndex: 0 | 1 | 2,
    file?: File | null
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Format file harus berupa gambar (JPG, PNG, WEBP, atau BMP).');
      return;
    }
    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      updateSlot(
        pageId,
        slotIndex,
        (slot) => ({
          ...slot,
          imageDataUrl: compressedDataUrl,
          fileName: file.name,
        }),
        `Foto "${file.name}" berhasil dimasukkan ke Kotak ${slotIndex + 1}.`
      );
    } catch {
      onError('Gagal memuat gambar dari penyimpanan. Silakan coba file lain.');
    }
  };

  const handleAddPhotoPage = () => {
    onSavePhotoPages(
      [...photoPages, createEmptyPhotoPage()],
      `Halaman kosong baru (3 kotak) ditambahkan.`
    );
  };

  const handleUpdatePageMeta = (
    pageId: string,
    field: 'judulHalaman' | 'tanggal',
    value: string
  ) => {
    onSavePhotoPages(
      photoPages.map((page) => (page.id === pageId ? {...page, [field]: value} : page))
    );
  };

  const handleClearPhotoPage = (pageId: string) => {
    onSavePhotoPages(
      photoPages.map((page) => {
        if (page.id !== pageId) return page;
        return {
          ...page,
          judulHalaman: '',
          tanggal: '',
          slots: [
            {...page.slots[0], imageDataUrl: '', fileName: '', caption: ''},
            {...page.slots[1], imageDataUrl: '', fileName: '', caption: ''},
            {...page.slots[2], imageDataUrl: '', fileName: '', caption: ''},
          ],
        };
      }),
      'Semua foto pada halaman ini telah dikosongkan.'
    );
  };

  const handleDeletePhotoPage = (pageId: string) => {
    if (photoPages.length <= 1) {
      handleClearPhotoPage(pageId);
      return;
    }
    onSavePhotoPages(
      photoPages.filter((page) => page.id !== pageId),
      'Halaman foto kegiatan dihapus.'
    );
  };

  const categories = useMemo(() => {
    const base = ['Akademik', 'Keagamaan', 'Kesiswaan', 'Rapat & Dinas', 'Sarpras', 'Lainnya'];
    const extra = docs.map((d) => d.kategori).filter((k) => k && !base.includes(k));
    return [...base, ...Array.from(new Set(extra))];
  }, [docs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs
      .filter((d) => {
        if (statusFilter !== 'Semua' && d.status !== statusFilter) return false;
        if (kategoriFilter !== 'Semua' && d.kategori !== kategoriFilter) return false;
        if (q) {
          const hay =
            `${d.namaKegiatan} ${d.tempat} ${d.penanggungJawab} ${d.ringkasan} ${d.lampiranNama || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = (a[sortKey] || '').localeCompare(b[sortKey] || '', 'id');
        return sortAsc ? cmp : -cmp;
      });
  }, [docs, search, kategoriFilter, statusFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((p) => !p);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const openAdd = () => {
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      tanggalKegiatan: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  };

  const openEdit = (item: DokumenKegiatan) => {
    setEditingItem(item);
    const {id: _id, ...rest} = item;
    setForm({
      ...EMPTY_FORM,
      ...rest,
    });
    setFormOpen(true);
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 400 * 1024) {
      setForm((prev) => ({...prev, lampiranNama: file.name, lampiranDataUrl: ''}));
      onError(
        `Nama file "${file.name}" dicatat sebagai referensi (lampiran > 400KB tidak disematkan ke penyimpanan browser).`
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        lampiranNama: file.name,
        lampiranDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      onUpdate({id: editingItem.id, ...form});
    } else {
      onAdd({id: generateId('doc'), ...form});
    }
    setFormOpen(false);
  };

  const statusColor = (status: StatusKegiatan) => {
    if (status === 'Laporan Selesai') return 'text-[#16A34A]';
    if (status === 'Terlaksana') return 'text-[#0F5132]';
    return 'text-[#D97706]';
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  return (
    <div className="space-y-5">
      <section className="no-print rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Dokumen &amp; Foto Kegiatan</h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{schoolName}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>
                {photoPages.length} Halaman Foto ({totalPhotoCount}/{photoPages.length * 3} kotak terisi)
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{docs.length} Arsip kegiatan</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {subTab === 'photos' ? (
              <>
                <button
                  type="button"
                  onClick={handleAddPhotoPage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <FilePlus2 className="h-4 w-4 text-slate-500" />
                  Tambah Halaman (3 Kotak)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
                >
                  <Printer className="h-4 w-4" />
                  Cetak Foto (A4)
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 text-slate-500" />
                  Ekspor CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Printer className="h-4 w-4 text-slate-500" />
                  Cetak
                </button>
                <button
                  type="button"
                  onClick={openAdd}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Dokumen
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSubTab('photos')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'photos'
                  ? 'bg-white text-[#0F5132] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Halaman Foto Kegiatan (3 Kotak)
            </button>
            <button
              type="button"
              onClick={() => setSubTab('docs')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'docs'
                  ? 'bg-white text-[#0F5132] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              Arsip Dokumen Kegiatan ({docs.length})
            </button>
          </div>

          {subTab === 'photos' && (
            <p className="text-xs text-slate-500">
              1 halaman A4 dibagi menjadi 3 kotak bersusun vertikal. Klik atau seret foto dari penyimpanan komputer Anda.
            </p>
          )}
        </div>

        {subTab === 'docs' && (
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-[240px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama kegiatan, tempat, penanggung jawab..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15"
                />
              </div>

              <select
                aria-label="Filter Bidang Kegiatan"
                value={kategoriFilter}
                onChange={(e) => setKategoriFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0F5132] focus:outline-none"
              >
                <option value="Semua">Semua Bidang</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
              {(['Semua', 'Terjadwal', 'Terlaksana', 'Laporan Selesai'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
        )}
      </section>

      {subTab === 'photos' && (
        <div className="space-y-6">
          {photoPages.map((page, pageIndex) => {
            const hasPageMeta = Boolean(page.judulHalaman.trim() || page.tanggal?.trim());
            return (
              <section key={page.id} className="space-y-2">
                <div className="no-print mx-auto flex max-w-[210mm] items-center justify-between gap-3 px-1">
                  <span className="text-xs font-semibold text-slate-600">
                    Halaman {pageIndex + 1} dari {photoPages.length} · Ukuran A4 (3 Kotak Vertikal)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleClearPhotoPage(page.id)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    >
                      Kosongkan Halaman
                    </button>
                    {photoPages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeletePhotoPage(page.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus Halaman
                      </button>
                    )}
                  </div>
                </div>

                <div className="print-photo-sheet rounded-xl border border-slate-200 bg-white shadow-sm">
                  {/* Optional Page Header - prints only if filled */}
                  <div
                    className={`mb-3 flex flex-col gap-2 border-b border-slate-200 pb-2 sm:flex-row sm:items-center sm:justify-between ${
                      hasPageMeta ? '' : 'print:hidden'
                    }`}
                  >
                    <input
                      type="text"
                      value={page.judulHalaman}
                      onChange={(e) =>
                        handleUpdatePageMeta(page.id, 'judulHalaman', e.target.value)
                      }
                      placeholder="Judul Dokumentasi Kegiatan (opsional)..."
                      className="w-full bg-transparent text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none print:border-0"
                    />
                    <input
                      type="text"
                      value={page.tanggal || ''}
                      onChange={(e) => handleUpdatePageMeta(page.id, 'tanggal', e.target.value)}
                      placeholder="Tanggal (opsional)"
                      className="w-full shrink-0 bg-transparent text-xs text-slate-600 placeholder:text-slate-400 focus:outline-none sm:w-44 sm:text-right print:border-0"
                    />
                  </div>

                  {/* 3 Vertically Stacked Photo Boxes */}
                  <div className="flex flex-col gap-3.5">
                    {([0, 1, 2] as const).map((slotIdx) => {
                      const slot = page.slots[slotIdx];
                      const slotKey = `${page.id}-${slotIdx}`;
                      const isDragging = dragTargetKey === slotKey;
                      const hasImage = Boolean(slot.imageDataUrl);
                      const hasCaption = Boolean(slot.caption?.trim());

                      return (
                        <div
                          key={slot.id}
                          className="print-photo-box flex flex-col overflow-hidden rounded-lg"
                        >
                          <input
                            ref={(el) => {
                              photoInputRefs.current[slotKey] = el;
                            }}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              handleInsertPhotoFile(page.id, slotIdx, file);
                              e.target.value = '';
                            }}
                          />

                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragTargetKey !== slotKey) setDragTargetKey(slotKey);
                            }}
                            onDragLeave={() => {
                              if (dragTargetKey === slotKey) setDragTargetKey(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragTargetKey(null);
                              const file = e.dataTransfer.files?.[0];
                              handleInsertPhotoFile(page.id, slotIdx, file);
                            }}
                            className={`print-photo-frame relative flex h-[230px] sm:h-[248px] w-full items-center justify-center overflow-hidden rounded-lg transition-colors ${
                              hasImage
                                ? 'border border-slate-300 bg-white print:border-slate-400'
                                : isDragging
                                  ? 'border-2 border-dashed border-[#0F5132] bg-emerald-50/70'
                                  : 'border-2 border-dashed border-slate-300 bg-slate-50/50 hover:border-emerald-500/60 hover:bg-emerald-50/20 print:border print:border-solid print:border-slate-400 print:bg-white'
                            }`}
                          >
                            {hasImage ? (
                              <>
                                <img
                                  src={slot.imageDataUrl}
                                  alt={slot.caption || `Foto Kegiatan ${slotIdx + 1}`}
                                  className={`h-full w-full ${
                                    slot.fitMode === 'cover' ? 'object-cover' : 'object-contain'
                                  }`}
                                />
                                <div className="no-print absolute right-2.5 top-2.5 flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/95 p-1 shadow-sm backdrop-blur-xs">
                                  <button
                                    type="button"
                                    onClick={() => photoInputRefs.current[slotKey]?.click()}
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                                    title="Ganti foto dari drive penyimpanan"
                                  >
                                    <RefreshCw className="h-3 w-3" />
                                    Ganti
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSlot(page.id, slotIdx, (s) => ({
                                        ...s,
                                        fitMode: s.fitMode === 'cover' ? 'contain' : 'cover',
                                      }))
                                    }
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                                    title={
                                      slot.fitMode === 'cover'
                                        ? 'Tampilkan utuh (Contain)'
                                        : 'Penuhi kotak (Cover)'
                                    }
                                  >
                                    {slot.fitMode === 'cover' ? (
                                      <Minimize2 className="h-3 w-3" />
                                    ) : (
                                      <Maximize2 className="h-3 w-3" />
                                    )}
                                    {slot.fitMode === 'cover' ? 'Utuh' : 'Penuh'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSlot(
                                        page.id,
                                        slotIdx,
                                        (s) => ({
                                          ...s,
                                          imageDataUrl: '',
                                          fileName: '',
                                        }),
                                        `Foto di Kotak ${slotIdx + 1} dihapus.`
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
                                    title="Hapus foto dari kotak"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    Hapus
                                  </button>
                                </div>
                              </>
                            ) : (
                              <div className="no-print flex flex-col items-center justify-center px-4 text-center">
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-xs ring-1 ring-slate-200">
                                  <Upload className="h-5 w-5" />
                                </div>
                                <p className="mt-2.5 text-xs font-semibold text-slate-700">
                                  Kotak Foto {slotIdx + 1}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                  Klik tombol di bawah atau seret gambar dari drive penyimpanan
                                </p>
                                <button
                                  type="button"
                                  onClick={() => photoInputRefs.current[slotKey]?.click()}
                                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F5132] shadow-2xs transition-colors hover:bg-emerald-50"
                                >
                                  <ImageIcon className="h-3.5 w-3.5" />
                                  Insert Picture
                                </button>
                              </div>
                            )}
                          </div>

                          <input
                            type="text"
                            value={slot.caption || ''}
                            onChange={(e) =>
                              updateSlot(page.id, slotIdx, (s) => ({
                                ...s,
                                caption: e.target.value,
                              }))
                            }
                            placeholder={`Keterangan Foto ${slotIdx + 1} (opsional)...`}
                            className={`mt-1 w-full bg-transparent px-1 py-0.5 text-center text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none ${
                              hasCaption ? '' : 'print:hidden'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}

          <div className="no-print flex justify-center pt-1">
            <button
              type="button"
              onClick={handleAddPhotoPage}
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-[#0F5132] hover:bg-emerald-50/40 hover:text-[#0F5132]"
            >
              <Plus className="h-4 w-4" />
              Tambah Halaman Kosong Baru (3 Kotak)
            </button>
          </div>
        </div>
      )}

      {subTab === 'docs' && (
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <FolderKanban className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {docs.length === 0 ? 'Belum Ada Dokumen Kegiatan' : 'Dokumen Tidak Ditemukan'}
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {docs.length === 0
                ? 'Simpan catatan notulen, laporan kegiatan madrasah, dan referensi berkas dokumentasi.'
                : 'Tidak ada dokumen kegiatan yang sesuai dengan filter pencarian.'}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {docs.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setKategoriFilter('Semua');
                    setStatusFilter('Semua');
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset Filter
                </button>
              )}
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3D26]"
              >
                <Plus className="h-4 w-4" />
                Tambah Dokumen
              </button>
            </div>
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
                      onClick={() => toggleSort('tanggalKegiatan')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Tanggal
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('namaKegiatan')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Nama Kegiatan &amp; Tempat
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('kategori')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Bidang
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Penanggung Jawab</th>
                  <th className="px-3 py-3">Berkas Arsip</th>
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
                  <th className="no-print py-3 pl-3 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {formatTanggalIndo(d.tanggalKegiatan)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">{d.namaKegiatan}</div>
                      <div className="text-xs text-slate-500">{d.tempat || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700 whitespace-nowrap">
                      {d.kategori}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      <div>{d.penanggungJawab || '-'}</div>
                      <div className="text-slate-400">{d.peserta || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {d.lampiranNama ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-700">
                          <Paperclip className="h-3 w-3 text-slate-400" />
                          <span className="max-w-[150px] truncate">{d.lampiranNama}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
                      <span className={statusColor(d.status)}>{d.status}</span>
                    </td>
                    <td className="no-print py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailItem(d)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          title="Lihat Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(d)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F5132]"
                          title="Ubah Dokumen"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Hapus Dokumen"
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
        {filtered.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500 tabular-nums">
            Menampilkan {filtered.length} dari {docs.length} dokumen kegiatan
          </div>
        )}
      </section>
      )}

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingItem ? 'Ubah Dokumen Kegiatan' : 'Tambah Dokumen Kegiatan'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">
                    Nama Kegiatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.namaKegiatan}
                    onChange={(e) => setForm({...form, namaKegiatan: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggalKegiatan}
                    onChange={(e) => setForm({...form, tanggalKegiatan: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Bidang Kegiatan</label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({...form, kategori: e.target.value})}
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
                  <label className="block text-xs font-medium text-slate-600">Tempat</label>
                  <input
                    type="text"
                    value={form.tempat}
                    onChange={(e) => setForm({...form, tempat: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Penanggung Jawab
                  </label>
                  <input
                    type="text"
                    value={form.penanggungJawab}
                    onChange={(e) => setForm({...form, penanggungJawab: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Peserta</label>
                  <input
                    type="text"
                    value={form.peserta}
                    onChange={(e) => setForm({...form, peserta: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({...form, status: e.target.value as StatusKegiatan})}
                    className={inputClass}
                  >
                    <option value="Terjadwal">Terjadwal</option>
                    <option value="Terlaksana">Terlaksana</option>
                    <option value="Laporan Selesai">Laporan Selesai</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">
                    Ringkasan / Notulen Kegiatan
                  </label>
                  <textarea
                    rows={3}
                    value={form.ringkasan}
                    onChange={(e) => setForm({...form, ringkasan: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Nama Berkas / Referensi File
                  </label>
                  <input
                    type="text"
                    value={form.lampiranNama || ''}
                    onChange={(e) => setForm({...form, lampiranNama: e.target.value})}
                    placeholder="Contoh: Laporan-Kegiatan.pdf"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Sematkan File Lokal (Opsional, maks 400KB)
                  </label>
                  <input
                    type="file"
                    onChange={handleFileAttach}
                    className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-200 file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3D26]"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Simpan Dokumen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{detailItem.namaKegiatan}</h2>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {formatTanggalIndo(detailItem.tanggalKegiatan)} · {detailItem.kategori}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Tempat</dt>
                <dd className="mt-0.5 text-slate-900">{detailItem.tempat || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Status</dt>
                <dd className={`mt-0.5 font-semibold ${statusColor(detailItem.status)}`}>
                  {detailItem.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Penanggung Jawab</dt>
                <dd className="mt-0.5 text-slate-900">{detailItem.penanggungJawab || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Peserta</dt>
                <dd className="mt-0.5 text-slate-900">{detailItem.peserta || '-'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Ringkasan Kegiatan</dt>
                <dd className="mt-0.5 leading-relaxed text-slate-900">
                  {detailItem.ringkasan || '-'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Berkas Arsip</dt>
                <dd className="mt-1 flex items-center gap-3">
                  <span className="font-mono text-xs text-slate-800">
                    {detailItem.lampiranNama || 'Tidak ada berkas'}
                  </span>
                  {detailItem.lampiranDataUrl && detailItem.lampiranNama && (
                    <a
                      href={detailItem.lampiranDataUrl}
                      download={detailItem.lampiranNama}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-[#0F5132] hover:bg-emerald-100"
                    >
                      <Download className="h-3 w-3" />
                      Unduh Berkas
                    </a>
                  )}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  const target = detailItem;
                  setDetailItem(null);
                  openEdit(target);
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Ubah Data
              </button>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3D26]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Dokumen Kegiatan"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus dokumen kegiatan "${deleteTarget.namaKegiatan}"?`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
