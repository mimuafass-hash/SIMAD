import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  Mail,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {SifatSurat, StatusSuratMasuk, SuratMasuk} from '../types/madrasah';
import {formatTanggalIndo, generateId} from '../utils/storage';
import {ConfirmDialog} from './ConfirmDialog';

interface IncomingLettersViewProps {
  schoolName: string;
  letters: SuratMasuk[];
  onAdd: (letter: SuratMasuk) => void;
  onUpdate: (letter: SuratMasuk) => void;
  onDelete: (id: string) => void;
  onExportCsv: () => void;
}

const EMPTY_FORM: Omit<SuratMasuk, 'id'> = {
  nomorAgenda: '',
  nomorSurat: '',
  tanggalSurat: '',
  tanggalDiterima: new Date().toISOString().slice(0, 10),
  pengirim: '',
  perihal: '',
  kategori: 'Dinas Kemenag',
  sifat: 'Biasa',
  disposisi: 'Kepala Madrasah',
  status: 'Belum Diproses',
  keterangan: '',
};

type SortKey = 'tanggalDiterima' | 'nomorAgenda' | 'pengirim' | 'status';

export function IncomingLettersView({
  schoolName,
  letters,
  onAdd,
  onUpdate,
  onDelete,
  onExportCsv,
}: IncomingLettersViewProps) {
  const [search, setSearch] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusSuratMasuk>('Semua');
  const [sortKey, setSortKey] = useState<SortKey>('tanggalDiterima');
  const [sortAsc, setSortAsc] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SuratMasuk | null>(null);
  const [form, setForm] = useState<Omit<SuratMasuk, 'id'>>(EMPTY_FORM);

  const [detailItem, setDetailItem] = useState<SuratMasuk | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SuratMasuk | null>(null);

  const categories = useMemo(() => {
    const base = ['Dinas Kemenag', 'Yayasan', 'Pemerintah Daerah', 'Wali Murid', 'Lainnya'];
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
          const hay =
            `${l.nomorAgenda} ${l.nomorSurat} ${l.pengirim} ${l.perihal} ${l.disposisi}`.toLowerCase();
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

  const openAdd = () => {
    setEditingItem(null);
    const nextNum = String(letters.length + 1).padStart(3, '0');
    setForm({
      ...EMPTY_FORM,
      nomorAgenda: `${nextNum}/SM/${new Date().getFullYear()}`,
      tanggalDiterima: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  };

  const openEdit = (item: SuratMasuk) => {
    setEditingItem(item);
    const {id: _id, ...rest} = item;
    setForm(rest);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      onUpdate({id: editingItem.id, ...form});
    } else {
      onAdd({id: generateId('sm'), ...form});
    }
    setFormOpen(false);
  };

  const statusColor = (status: StatusSuratMasuk) => {
    if (status === 'Diarsipkan') return 'text-[#16A34A]';
    if (status === 'Sudah Disposisi') return 'text-[#0F5132]';
    return 'text-[#D97706]';
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Agenda Surat Masuk</h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{schoolName}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>
                {letters.filter((l) => l.status === 'Belum Diproses').length} Belum Diproses
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{letters.length} Total surat masuk</span>
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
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
              Catat Surat Masuk
            </button>
          </div>
        </div>

        <div className="no-print mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nomor surat, pengirim, perihal..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15"
              />
            </div>

            <select
              aria-label="Filter Kategori"
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0F5132] focus:outline-none"
            >
              <option value="Semua">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
            {(['Semua', 'Belum Diproses', 'Sudah Disposisi', 'Diarsipkan'] as const).map((st) => (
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
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {letters.length === 0 ? 'Belum Ada Surat Masuk' : 'Surat Tidak Ditemukan'}
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {letters.length === 0
                ? 'Mulai catat surat masuk dari Kemenag, Yayasan, atau instansi lain agar tertib arsip.'
                : 'Tidak ada surat masuk yang sesuai dengan filter pencarian.'}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {letters.length > 0 && (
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
                Catat Surat Masuk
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
                      onClick={() => toggleSort('nomorAgenda')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Agenda &amp; Nomor Surat
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('tanggalDiterima')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Tanggal
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('pengirim')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Pengirim &amp; Perihal
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Disposisi</th>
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
                {filtered.map((l, idx) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">
                      <div className="font-semibold text-slate-900">{l.nomorAgenda}</div>
                      <div className="text-slate-500">{l.nomorSurat || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs tabular-nums whitespace-nowrap">
                      <div className="font-medium text-slate-800">
                        Terima: {formatTanggalIndo(l.tanggalDiterima)}
                      </div>
                      <div className="text-slate-500">Surat: {formatTanggalIndo(l.tanggalSurat)}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">{l.pengirim}</div>
                      <div className="max-w-md text-xs text-slate-600">{l.perihal}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {l.kategori} · Sifat: {l.sifat}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">{l.disposisi || '-'}</td>
                    <td className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
                      <span className={statusColor(l.status)}>{l.status}</span>
                    </td>
                    <td className="no-print py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailItem(l)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          title="Lihat Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(l)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F5132]"
                          title="Ubah Surat"
                        >
                          <Edit3 className="h-4 w-4" />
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
        {filtered.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500 tabular-nums">
            Menampilkan {filtered.length} dari {letters.length} surat masuk
          </div>
        )}
      </section>

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingItem ? 'Ubah Surat Masuk' : 'Catat Surat Masuk Baru'}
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
                <div>
                  <label className="block text-xs font-medium text-slate-600">Nomor Agenda *</label>
                  <input
                    type="text"
                    required
                    value={form.nomorAgenda}
                    onChange={(e) => setForm({...form, nomorAgenda: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Nomor Surat *</label>
                  <input
                    type="text"
                    required
                    value={form.nomorSurat}
                    onChange={(e) => setForm({...form, nomorSurat: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Tanggal Surat</label>
                  <input
                    type="date"
                    value={form.tanggalSurat}
                    onChange={(e) => setForm({...form, tanggalSurat: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Tanggal Diterima *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggalDiterima}
                    onChange={(e) => setForm({...form, tanggalDiterima: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">
                    Instansi / Pengirim *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.pengirim}
                    onChange={(e) => setForm({...form, pengirim: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">Perihal *</label>
                  <input
                    type="text"
                    required
                    value={form.perihal}
                    onChange={(e) => setForm({...form, perihal: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Kategori</label>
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
                  <label className="block text-xs font-medium text-slate-600">Sifat Surat</label>
                  <select
                    value={form.sifat}
                    onChange={(e) => setForm({...form, sifat: e.target.value as SifatSurat})}
                    className={inputClass}
                  >
                    <option value="Biasa">Biasa</option>
                    <option value="Penting">Penting</option>
                    <option value="Segera">Segera</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Disposisi Kepada</label>
                  <input
                    type="text"
                    value={form.disposisi}
                    onChange={(e) => setForm({...form, disposisi: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({...form, status: e.target.value as StatusSuratMasuk})}
                    className={inputClass}
                  >
                    <option value="Belum Diproses">Belum Diproses</option>
                    <option value="Sudah Disposisi">Sudah Disposisi</option>
                    <option value="Diarsipkan">Diarsipkan</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">Keterangan</label>
                  <textarea
                    rows={2}
                    value={form.keterangan}
                    onChange={(e) => setForm({...form, keterangan: e.target.value})}
                    className={inputClass}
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
                  {editingItem ? 'Simpan Perubahan' : 'Simpan Surat'}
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
                <h2 className="text-lg font-semibold text-slate-900">{detailItem.pengirim}</h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                  Agenda {detailItem.nomorAgenda} · No. {detailItem.nomorSurat}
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
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Perihal</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{detailItem.perihal}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tanggal Surat</dt>
                <dd className="mt-0.5 text-slate-900 tabular-nums">
                  {formatTanggalIndo(detailItem.tanggalSurat)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tanggal Diterima</dt>
                <dd className="mt-0.5 text-slate-900 tabular-nums">
                  {formatTanggalIndo(detailItem.tanggalDiterima)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Kategori &amp; Sifat</dt>
                <dd className="mt-0.5 text-slate-900">
                  {detailItem.kategori} · {detailItem.sifat}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Status</dt>
                <dd className={`mt-0.5 font-semibold ${statusColor(detailItem.status)}`}>
                  {detailItem.status}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Disposisi</dt>
                <dd className="mt-0.5 text-slate-900">{detailItem.disposisi || '-'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Keterangan</dt>
                <dd className="mt-0.5 text-slate-900">{detailItem.keterangan || '-'}</dd>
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
        title="Hapus Data Surat Masuk"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus surat masuk "${deleteTarget.perihal}" (${deleteTarget.nomorAgenda})?`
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
