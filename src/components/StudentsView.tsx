import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {JenisKelamin, StatusSiswa, Student} from '../types/madrasah';
import {formatTanggalIndo, generateId} from '../utils/storage';
import {ConfirmDialog} from './ConfirmDialog';

interface StudentsViewProps {
  schoolName: string;
  students: Student[];
  onAdd: (student: Student) => void;
  onUpdate: (student: Student) => void;
  onDelete: (id: string) => void;
  onExportCsv: () => void;
}

const EMPTY_STUDENT_FORM: Omit<Student, 'id'> = {
  nisn: '',
  nis: '',
  nik: '',
  nama: '',
  jenisKelamin: 'L',
  tempatLahir: '',
  tanggalLahir: '',
  kelas: 'I-A',
  tahunMasuk: String(new Date().getFullYear()),
  namaAyah: '',
  namaIbu: '',
  namaWali: '',
  teleponWali: '',
  alamat: '',
  status: 'Aktif',
};

type SortKey = 'nama' | 'nisn' | 'kelas' | 'status';

export function StudentsView({
  schoolName,
  students,
  onAdd,
  onUpdate,
  onDelete,
  onExportCsv,
}: StudentsViewProps) {
  const [search, setSearch] = useState('');
  const [kelasFilter, setKelasFilter] = useState('Semua');
  const [genderFilter, setGenderFilter] = useState<'Semua' | JenisKelamin>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusSiswa>('Semua');
  const [sortKey, setSortKey] = useState<SortKey>('kelas');
  const [sortAsc, setSortAsc] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<Omit<Student, 'id'>>(EMPTY_STUDENT_FORM);

  const [detailStudent, setDetailStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const classOptions = useMemo(() => {
    const set = new Set<string>(students.map((s) => s.kelas).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        if (statusFilter !== 'Semua' && s.status !== statusFilter) return false;
        if (kelasFilter !== 'Semua' && s.kelas !== kelasFilter) return false;
        if (genderFilter !== 'Semua' && s.jenisKelamin !== genderFilter) return false;
        if (q) {
          const hay =
            `${s.nama} ${s.nisn} ${s.nis} ${s.nik || ''} ${s.namaAyah || ''} ${s.namaIbu || ''} ${s.namaWali} ${s.kelas}`.toLowerCase();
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
  }, [students, search, kelasFilter, genderFilter, statusFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(EMPTY_STUDENT_FORM);
    setFormOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    const {id: _id, ...rest} = student;
    setForm({
      ...EMPTY_STUDENT_FORM,
      ...rest,
      nik: rest.nik || '',
      namaAyah: rest.namaAyah || '',
      namaIbu: rest.namaIbu || '',
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      onUpdate({id: editingStudent.id, ...form});
    } else {
      onAdd({id: generateId('std'), ...form});
    }
    setFormOpen(false);
  };

  const resetFilters = () => {
    setSearch('');
    setKelasFilter('Semua');
    setGenderFilter('Semua');
    setStatusFilter('Semua');
  };

  const statusColorClass = (status: StatusSiswa) => {
    if (status === 'Aktif') return 'text-[#16A34A]';
    if (status === 'Lulus') return 'text-slate-700';
    return 'text-[#D97706]';
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  return (
    <div className="space-y-5">
      {/* Header & Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Data Peserta Didik (Siswa)</h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{schoolName}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{students.filter((s) => s.status === 'Aktif').length} Aktif</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{students.length} Total tercatat</span>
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
              Tambah Siswa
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
                placeholder="Cari nama, NISN, NIK, atau orang tua..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15"
              />
            </div>

            <select
              aria-label="Filter Kelas"
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0F5132] focus:outline-none"
            >
              <option value="Semua">Semua Kelas</option>
              {classOptions.map((kls) => (
                <option key={kls} value={kls}>
                  Kelas {kls}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Jenis Kelamin"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as 'Semua' | JenisKelamin)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0F5132] focus:outline-none"
            >
              <option value="Semua">L &amp; P</option>
              <option value="L">Laki-laki (L)</option>
              <option value="P">Perempuan (P)</option>
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
            {(['Semua', 'Aktif', 'Lulus', 'Mutasi'] as const).map((st) => (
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
        {filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {students.length === 0 ? 'Belum Ada Data Siswa' : 'Data Tidak Ditemukan'}
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {students.length === 0
                ? 'Mulai tambahkan data peserta didik untuk menyimpan catatan NISN, kelas, dan wali murid secara offline.'
                : 'Tidak ada siswa yang sesuai dengan kata kunci atau filter yang dipilih.'}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {students.length > 0 && (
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
                Tambah Siswa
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
                      onClick={() => toggleSort('nisn')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      NISN / NIS
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('nama')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Nama Lengkap
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3 text-center">L/P</th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('kelas')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      Kelas
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Tempat, Tgl Lahir</th>
                  <th className="px-3 py-3">Wali Murid</th>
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
                {filteredStudents.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">
                      <div className="font-medium text-slate-900">{s.nisn || '-'}</div>
                      <div className="text-slate-500">NIS {s.nis || '-'}</div>
                      <div className="text-[11px] text-slate-400">NIK {s.nik || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">{s.nama}</div>
                      <div className="max-w-[240px] truncate text-xs text-slate-500">
                        {s.alamat}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs font-medium text-slate-700">
                      {s.jenisKelamin}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {s.kelas}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700 tabular-nums">
                      <div>{s.tempatLahir || '-'}</div>
                      <div className="text-slate-500">{formatTanggalIndo(s.tanggalLahir)}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <div className="font-medium text-slate-800">
                        {s.namaAyah || s.namaWali || '-'} / {s.namaIbu || '-'}
                      </div>
                      <div className="font-mono text-slate-500 tabular-nums">
                        {s.teleponWali || '-'}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
                      <span className={statusColorClass(s.status)}>{s.status}</span>
                    </td>
                    <td className="no-print py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailStudent(s)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          title="Lihat Detail"
                          aria-label={`Lihat detail ${s.nama}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F5132]"
                          title="Ubah Data"
                          aria-label={`Ubah data ${s.nama}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                          title="Hapus Data"
                          aria-label={`Hapus data ${s.nama}`}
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
        {filteredStudents.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500 tabular-nums">
            Menampilkan {filteredStudents.length} dari {students.length} data siswa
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
                {editingStudent ? 'Ubah Data Siswa' : 'Tambah Siswa Baru'}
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
                    Nama Lengkap Siswa *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({...form, nama: e.target.value})}
                    placeholder="Contoh: Muhammad Zidan Al-Farizi"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">NISN</label>
                  <input
                    type="text"
                    value={form.nisn}
                    onChange={(e) => setForm({...form, nisn: e.target.value})}
                    placeholder="10 digit NISN"
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">NIS Lokal</label>
                  <input
                    type="text"
                    value={form.nis}
                    onChange={(e) => setForm({...form, nis: e.target.value})}
                    placeholder="Nomor Induk Madrasah"
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">NIK (Nomor Induk Kependudukan)</label>
                  <input
                    type="text"
                    value={form.nik || ''}
                    onChange={(e) => setForm({...form, nik: e.target.value})}
                    placeholder="16 digit NIK sesuai KK"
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
                  <label className="block text-xs font-medium text-slate-600">Kelas / Rombel *</label>
                  <input
                    type="text"
                    required
                    value={form.kelas}
                    onChange={(e) => setForm({...form, kelas: e.target.value})}
                    placeholder="Contoh: V-A atau VII-B"
                    className={inputClass}
                  />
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
                  <label className="block text-xs font-medium text-slate-600">Tahun Masuk</label>
                  <input
                    type="text"
                    value={form.tahunMasuk}
                    onChange={(e) => setForm({...form, tahunMasuk: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Status Siswa *</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({...form, status: e.target.value as StatusSiswa})}
                    className={inputClass}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Lulus">Lulus</option>
                    <option value="Mutasi">Mutasi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Nama Ayah Kandung</label>
                  <input
                    type="text"
                    value={form.namaAyah || ''}
                    onChange={(e) => setForm({...form, namaAyah: e.target.value})}
                    placeholder="Nama lengkap ayah"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Nama Ibu Kandung</label>
                  <input
                    type="text"
                    value={form.namaIbu || ''}
                    onChange={(e) => setForm({...form, namaIbu: e.target.value})}
                    placeholder="Nama lengkap ibu"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">Nama Wali Murid</label>
                  <input
                    type="text"
                    value={form.namaWali}
                    onChange={(e) => setForm({...form, namaWali: e.target.value})}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">No. HP Wali</label>
                  <input
                    type="text"
                    value={form.teleponWali}
                    onChange={(e) => setForm({...form, teleponWali: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">Alamat Tempat Tinggal</label>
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
                  {editingStudent ? 'Simpan Perubahan' : 'Simpan Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{detailStudent.nama}</h2>
                <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                  NISN {detailStudent.nisn || '-'} · NIS {detailStudent.nis || '-'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailStudent(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup detail"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Kelas / Rombel</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{detailStudent.kelas}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Status Keaktifan</dt>
                <dd className={`mt-0.5 font-semibold ${statusColorClass(detailStudent.status)}`}>
                  {detailStudent.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">NIK</dt>
                <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  {detailStudent.nik || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Jenis Kelamin</dt>
                <dd className="mt-0.5 text-slate-900">
                  {detailStudent.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tempat, Tanggal Lahir</dt>
                <dd className="mt-0.5 text-slate-900 tabular-nums">
                  {detailStudent.tempatLahir || '-'}, {formatTanggalIndo(detailStudent.tanggalLahir)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tahun Masuk</dt>
                <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  {detailStudent.tahunMasuk}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Nama Ayah</dt>
                <dd className="mt-0.5 text-slate-900">{detailStudent.namaAyah || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Nama Ibu</dt>
                <dd className="mt-0.5 text-slate-900">{detailStudent.namaIbu || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Wali Murid</dt>
                <dd className="mt-0.5 text-slate-900">{detailStudent.namaWali || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">No. HP Wali</dt>
                <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  {detailStudent.teleponWali || '-'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Alamat</dt>
                <dd className="mt-0.5 text-slate-900">{detailStudent.alamat || '-'}</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  const target = detailStudent;
                  setDetailStudent(null);
                  openEditModal(target);
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Ubah Data
              </button>
              <button
                type="button"
                onClick={() => setDetailStudent(null)}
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
        title="Hapus Data Siswa"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus data siswa "${deleteTarget.nama}" (NISN ${deleteTarget.nisn || '-'})? Tindakan ini tidak dapat dibatalkan.`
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
