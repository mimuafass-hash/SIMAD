import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {JenisKelamin, StatusGuru, StatusKepegawaian, Teacher} from '../types/madrasah';
import {formatTanggalIndo, generateId} from '../utils/storage';
import {ConfirmDialog} from './ConfirmDialog';

interface TeachersViewProps {
  schoolName: string;
  teachers: Teacher[];
  onAdd: (teacher: Teacher) => void;
  onUpdate: (teacher: Teacher) => void;
  onDelete: (id: string) => void;
  onExportCsv: () => void;
}

const EMPTY_TEACHER_FORM: Omit<Teacher, 'id'> = {
  nipOrNuptk: '',
  nama: '',
  jenisKelamin: 'L',
  tempatLahir: '',
  tanggalLahir: '',
  pendidikanTerakhir: 'S1',
  jabatan: 'Guru Mapel',
  mataPelajaran: '',
  statusKepegawaian: 'GTY',
  sertifikasi: 'Belum',
  telepon: '',
  email: '',
  alamat: '',
  tahunMulaiTugas: String(new Date().getFullYear()),
  status: 'Aktif',
};

type SortKey = 'nama' | 'nipOrNuptk' | 'statusKepegawaian' | 'jabatan';

export function TeachersView({
  schoolName,
  teachers,
  onAdd,
  onUpdate,
  onDelete,
  onExportCsv,
}: TeachersViewProps) {
  const [search, setSearch] = useState('');
  const [kepegawaianFilter, setKepegawaianFilter] = useState<'Semua' | StatusKepegawaian>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusGuru>('Semua');
  const [sortKey, setSortKey] = useState<SortKey>('nama');
  const [sortAsc, setSortAsc] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [form, setForm] = useState<Omit<Teacher, 'id'>>(EMPTY_TEACHER_FORM);

  const [detailTeacher, setDetailTeacher] = useState<Teacher | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers
      .filter((t) => {
        if (statusFilter !== 'Semua' && t.status !== statusFilter) return false;
        if (kepegawaianFilter !== 'Semua' && t.statusKepegawaian !== kepegawaianFilter) return false;
        if (q) {
          const hay = `${t.nama} ${t.nipOrNuptk} ${t.jabatan} ${t.mataPelajaran}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const valA = a[sortKey] || '';
        const valB = b[sortKey] || '';
        const cmp = valA.localeCompare(valB, 'id');
        return sortAsc ? cmp : -cmp;
      });
  }, [teachers, search, kepegawaianFilter, statusFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const openAddModal = () => {
    setEditingTeacher(null);
    setForm(EMPTY_TEACHER_FORM);
    setFormOpen(true);
  };

  const openEditModal = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    const {id: _id, ...rest} = teacher;
    setForm(rest);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeacher) {
      onUpdate({id: editingTeacher.id, ...form});
    } else {
      onAdd({id: generateId('tch'), ...form});
    }
    setFormOpen(false);
  };

  const resetFilters = () => {
    setSearch('');
    setKepegawaianFilter('Semua');
    setStatusFilter('Semua');
  };

  const statusColorClass = (status: StatusGuru) => {
    if (status === 'Aktif') return 'text-[#16A34A]';
    if (status === 'Cuti') return 'text-[#D97706]';
    return 'text-slate-500';
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  return (
    <div className="space-y-5">
      {/* Header & Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Data Guru &amp; Tenaga Kependidikan</h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{schoolName}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{teachers.filter((t) => t.status === 'Aktif').length} Aktif</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>
                {teachers.filter((t) => t.sertifikasi === 'Sudah').length} Tersertifikasi
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{teachers.length} Total pegawai</span>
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
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Tambah Guru
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="no-print mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, NIP/NUPTK, jabatan, atau mapel..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15"
              />
            </div>

            <select
              aria-label="Filter Status Kepegawaian"
              value={kepegawaianFilter}
              onChange={(e) =>
                setKepegawaianFilter(e.target.value as 'Semua' | StatusKepegawaian)
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0F5132] focus:outline-none"
            >
              <option value="Semua">Semua Status Kepegawaian</option>
              <option value="PNS">PNS</option>
              <option value="PPPK">PPPK</option>
              <option value="GTY">GTY (Guru Tetap Yayasan)</option>
              <option value="GTT">GTT (Guru Tidak Tetap)</option>
              <option value="Tendik">Tendik (Tenaga Kependidikan)</option>
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
            {(['Semua', 'Aktif', 'Cuti', 'Pensiun'] as const).map((st) => (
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

      {/* Data Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filteredTeachers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <UserCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {teachers.length === 0 ? 'Belum Ada Data Guru' : 'Data Tidak Ditemukan'}
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {teachers.length === 0
                ? 'Mulai tambahkan data pendidik dan tenaga kependidikan untuk menyimpan NIP/NUPTK, mapel, dan status kepegawaian.'
                : 'Tidak ada guru atau tendik yang sesuai dengan filter pencarian.'}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {teachers.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset Filter
                </button>
              )}
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3D26]"
              >
                <Plus className="h-4 w-4" />
                Tambah Guru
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
                      onClick={() => toggleSort('nipOrNuptk')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      NIP / NUPTK
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('nama')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Nama &amp; Pendidikan
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3 text-center">L/P</th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('jabatan')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Jabatan &amp; Mapel
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('statusKepegawaian')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Kepegawaian
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Kontak</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="no-print py-3 pl-3 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {t.nipOrNuptk || '-'}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">{t.nama}</div>
                      <div className="text-xs text-slate-500">{t.pendidikanTerakhir}</div>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs font-medium text-slate-700">
                      {t.jenisKelamin}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <div className="font-medium text-slate-900">{t.jabatan}</div>
                      <div className="text-slate-500">{t.mataPelajaran || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{t.statusKepegawaian}</div>
                      <div className="text-slate-500">Sertifikasi: {t.sertifikasi}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <div className="font-mono text-slate-800 tabular-nums">{t.telepon || '-'}</div>
                      <div className="max-w-[180px] truncate text-slate-500">{t.email || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
                      <span className={statusColorClass(t.status)}>{t.status}</span>
                    </td>
                    <td className="no-print py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailTeacher(t)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          title="Lihat Detail"
                          aria-label={`Lihat detail ${t.nama}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(t)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F5132]"
                          title="Ubah Data"
                          aria-label={`Ubah data ${t.nama}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                          title="Hapus Data"
                          aria-label={`Hapus data ${t.nama}`}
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
        {filteredTeachers.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500 tabular-nums">
            Menampilkan {filteredTeachers.length} dari {teachers.length} data guru &amp; tendik
          </div>
        )}
      </section>

      {/* Add / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingTeacher ? 'Ubah Data Guru / Tendik' : 'Tambah Guru / Tendik Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">
                    Nama Lengkap &amp; Gelar *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({...form, nama: e.target.value})}
                    placeholder="Contoh: Muhammad Ridwan, S.Pd."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    NIP / NUPTK / PegID
                  </label>
                  <input
                    type="text"
                    value={form.nipOrNuptk}
                    onChange={(e) => setForm({...form, nipOrNuptk: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Jenis Kelamin *</label>
                  <select
                    value={form.jenisKelamin}
                    onChange={(e) =>
                      setForm({...form, jenisKelamin: e.target.value as JenisKelamin})
                    }
                    className={inputClass}
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Tempat Lahir</label>
                  <input
                    type="text"
                    value={form.tempatLahir}
                    onChange={(e) => setForm({...form, tempatLahir: e.target.value})}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={form.tanggalLahir}
                    onChange={(e) => setForm({...form, tanggalLahir: e.target.value})}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Pendidikan Terakhir
                  </label>
                  <input
                    type="text"
                    value={form.pendidikanTerakhir}
                    onChange={(e) => setForm({...form, pendidikanTerakhir: e.target.value})}
                    placeholder="Contoh: S1 PGMI"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Jabatan / Tugas Utama *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.jabatan}
                    onChange={(e) => setForm({...form, jabatan: e.target.value})}
                    placeholder="Contoh: Guru Kelas V-A"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Mata Pelajaran Diampu
                  </label>
                  <input
                    type="text"
                    value={form.mataPelajaran}
                    onChange={(e) => setForm({...form, mataPelajaran: e.target.value})}
                    placeholder="Contoh: Matematika & IPAS"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Status Kepegawaian *
                  </label>
                  <select
                    value={form.statusKepegawaian}
                    onChange={(e) =>
                      setForm({...form, statusKepegawaian: e.target.value as StatusKepegawaian})
                    }
                    className={inputClass}
                  >
                    <option value="PNS">PNS</option>
                    <option value="PPPK">PPPK</option>
                    <option value="GTY">GTY</option>
                    <option value="GTT">GTT</option>
                    <option value="Tendik">Tendik</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Status Sertifikasi
                  </label>
                  <select
                    value={form.sertifikasi}
                    onChange={(e) =>
                      setForm({...form, sertifikasi: e.target.value as 'Sudah' | 'Belum'})
                    }
                    className={inputClass}
                  >
                    <option value="Sudah">Sudah Sertifikasi</option>
                    <option value="Belum">Belum Sertifikasi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Tahun Mulai Tugas
                  </label>
                  <input
                    type="text"
                    value={form.tahunMulaiTugas}
                    onChange={(e) => setForm({...form, tahunMulaiTugas: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">No. HP / WhatsApp</label>
                  <input
                    type="text"
                    value={form.telepon}
                    onChange={(e) => setForm({...form, telepon: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Status Tugas *</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({...form, status: e.target.value as StatusGuru})}
                    className={inputClass}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Cuti">Cuti</option>
                    <option value="Pensiun">Pensiun</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">Alamat</label>
                  <textarea
                    rows={2}
                    value={form.alamat}
                    onChange={(e) => setForm({...form, alamat: e.target.value})}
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
                  {editingTeacher ? 'Simpan Perubahan' : 'Simpan Guru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailTeacher && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{detailTeacher.nama}</h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                  NIP / NUPTK: {detailTeacher.nipOrNuptk || '-'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTeacher(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup detail"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Jabatan</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{detailTeacher.jabatan}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Mata Pelajaran</dt>
                <dd className="mt-0.5 text-slate-900">{detailTeacher.mataPelajaran || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Kepegawaian</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {detailTeacher.statusKepegawaian} · Sertifikasi: {detailTeacher.sertifikasi}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Status</dt>
                <dd className={`mt-0.5 font-semibold ${statusColorClass(detailTeacher.status)}`}>
                  {detailTeacher.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Pendidikan Terakhir</dt>
                <dd className="mt-0.5 text-slate-900">{detailTeacher.pendidikanTerakhir}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Mulai Tugas</dt>
                <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  Tahun {detailTeacher.tahunMulaiTugas}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Tempat, Tanggal Lahir</dt>
                <dd className="mt-0.5 text-slate-900 tabular-nums">
                  {detailTeacher.tempatLahir || '-'}, {formatTanggalIndo(detailTeacher.tanggalLahir)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">No. HP / WA</dt>
                <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  {detailTeacher.telepon || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="mt-0.5 text-slate-900">{detailTeacher.email || '-'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Alamat</dt>
                <dd className="mt-0.5 text-slate-900">{detailTeacher.alamat || '-'}</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  const target = detailTeacher;
                  setDetailTeacher(null);
                  openEditModal(target);
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Ubah Data
              </button>
              <button
                type="button"
                onClick={() => setDetailTeacher(null)}
                className="rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3D26]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Guru / Tendik"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus data "${deleteTarget.nama}"? Tindakan ini tidak dapat dibatalkan.`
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
