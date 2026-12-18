import {Edit3, Network, Plus, Printer, Search, Trash2, UserCheck, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {OrgLevel, OrgMember, SchoolProfile, Teacher} from '../types/madrasah';
import {generateId} from '../utils/storage';
import {ConfirmDialog} from './ConfirmDialog';

interface OrgStructureViewProps {
  school: SchoolProfile;
  teachers: Teacher[];
  members: OrgMember[];
  onAdd: (member: OrgMember) => void;
  onUpdate: (member: OrgMember) => void;
  onDelete: (id: string) => void;
}

const LEVEL_LABELS: Record<OrgLevel, string> = {
  komite: 'Yayasan & Komite',
  pimpinan: 'Pimpinan Madrasah',
  administrasi: 'Tata Usaha & Keuangan',
  wakil: 'Wakil / Koordinator Bidang',
  pendidik: 'Dewan Guru & Wali Kelas',
};

const LEVEL_OPTIONS: Array<{value: 'Semua' | OrgLevel; label: string}> = [
  {value: 'Semua', label: 'Semua'},
  {value: 'komite', label: 'Yayasan/Komite'},
  {value: 'pimpinan', label: 'Pimpinan'},
  {value: 'administrasi', label: 'Tata Usaha'},
  {value: 'wakil', label: 'Koordinator'},
  {value: 'pendidik', label: 'Dewan Guru'},
];

const EMPTY_FORM: Omit<OrgMember, 'id'> = {
  jabatan: '',
  nama: '',
  nipOrNuptk: '-',
  level: 'pendidik',
  atasan: 'Kepala Madrasah',
  tugasPokok: '',
  telepon: '',
  urutan: 1,
};

export function OrgStructureView({
  school,
  teachers,
  members,
  onAdd,
  onUpdate,
  onDelete,
}: OrgStructureViewProps) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'Semua' | OrgLevel>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<OrgMember | null>(null);
  const [form, setForm] = useState<Omit<OrgMember, 'id'>>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<OrgMember | null>(null);

  const sortedMembers = useMemo(
    () =>
      [...members].sort((a, b) => {
        if ((a.urutan || 0) !== (b.urutan || 0)) return (a.urutan || 0) - (b.urutan || 0);
        return a.jabatan.localeCompare(b.jabatan, 'id');
      }),
    [members]
  );

  const komiteNodes = useMemo(
    () => sortedMembers.filter((m) => m.level === 'komite'),
    [sortedMembers]
  );
  const pimpinanNodes = useMemo(
    () => sortedMembers.filter((m) => m.level === 'pimpinan'),
    [sortedMembers]
  );
  const adminNodes = useMemo(
    () => sortedMembers.filter((m) => m.level === 'administrasi'),
    [sortedMembers]
  );
  const wakilNodes = useMemo(
    () => sortedMembers.filter((m) => m.level === 'wakil'),
    [sortedMembers]
  );
  const pendidikNodes = useMemo(
    () => sortedMembers.filter((m) => m.level === 'pendidik'),
    [sortedMembers]
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedMembers.filter((m) => {
      if (levelFilter !== 'Semua' && m.level !== levelFilter) return false;
      if (q) {
        const hay = `${m.jabatan} ${m.nama} ${m.nipOrNuptk || ''} ${m.tugasPokok || ''} ${m.atasan || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedMembers, search, levelFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      urutan: sortedMembers.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (member: OrgMember) => {
    setEditing(member);
    setForm({
      jabatan: member.jabatan,
      nama: member.nama,
      nipOrNuptk: member.nipOrNuptk || '-',
      level: member.level,
      atasan: member.atasan || '',
      tugasPokok: member.tugasPokok || '',
      telepon: member.telepon || '',
      urutan: member.urutan || 1,
    });
    setModalOpen(true);
  };

  const handlePickTeacher = (teacherId: string) => {
    const found = teachers.find((t) => t.id === teacherId);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      nama: found.nama,
      nipOrNuptk: found.nipOrNuptk || '-',
      telepon: found.telepon || prev.telepon,
      jabatan: prev.jabatan.trim() ? prev.jabatan : found.jabatan,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      onUpdate({id: editing.id, ...form});
    } else {
      onAdd({id: generateId('org'), ...form});
    }
    setModalOpen(false);
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  const renderChartNode = (node: OrgMember, variant: 'pimpinan' | 'komite' | 'standard') => {
    const isPimpinan = variant === 'pimpinan';
    const isKomite = variant === 'komite';

    return (
      <div
        key={node.id}
        className={`group relative rounded-lg border text-left transition-colors ${
          isPimpinan
            ? 'border-[#0F5132] bg-white shadow-xs'
            : isKomite
              ? 'border-dashed border-emerald-400 bg-emerald-50/40'
              : 'border-slate-300 bg-white hover:border-emerald-400'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-2 px-3.5 py-2 border-b ${
            isPimpinan
              ? 'border-[#0F5132] bg-[#0F5132] text-white rounded-t-[7px]'
              : isKomite
                ? 'border-emerald-200 bg-emerald-100/70 text-emerald-950 rounded-t-[7px]'
                : 'border-slate-200 bg-slate-50 text-slate-800 rounded-t-[7px]'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wide truncate">
            {node.jabatan}
          </span>
          <div className="no-print flex items-center gap-0.5 opacity-85 group-hover:opacity-100 shrink-0">
            <button
              type="button"
              onClick={() => openEdit(node)}
              className={`rounded p-1 transition-colors ${
                isPimpinan
                  ? 'text-emerald-100 hover:bg-white/15 hover:text-white'
                  : 'text-slate-500 hover:bg-white hover:text-[#0F5132]'
              }`}
              title="Ubah Jabatan"
            >
              <Edit3 className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(node)}
              className={`rounded p-1 transition-colors ${
                isPimpinan
                  ? 'text-emerald-100 hover:bg-white/15 hover:text-white'
                  : 'text-slate-500 hover:bg-red-50 hover:text-red-600'
              }`}
              title="Hapus Jabatan"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="px-3.5 py-2.5">
          <div className="text-sm font-bold text-slate-900 leading-snug">{node.nama}</div>
          {node.nipOrNuptk && node.nipOrNuptk !== '-' && (
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
              NIP/NUPTK: {node.nipOrNuptk}
            </div>
          )}
          {node.tugasPokok && (
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 line-clamp-2 print:line-clamp-none">
              {node.tugasPokok}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Struktur Organisasi Madrasah</h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              <span>{school.namaMadrasah}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>Tahun Ajaran {school.tahunAjaran}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{sortedMembers.length} Jabatan Struktural</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              Cetak Bagan A4
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Tambah Jabatan
            </button>
          </div>
        </div>
      </section>

      {/* Printable Official Organizational Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 print:border-0 print:p-0">
        <div className="border-b-2 border-emerald-900 pb-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            {school.yayasan || 'YAYASAN MAMBAUL ULUM'}
          </p>
          <h2 className="mt-0.5 font-official text-xl font-bold uppercase tracking-wide text-slate-900">
            Bagan Struktur Organisasi {school.namaMadrasah}
          </h2>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            <span>Tahun Ajaran {school.tahunAjaran}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
            <span className="font-mono">NSM {school.nsm}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
            <span className="font-mono">NPSN {school.npsn}</span>
          </p>
        </div>

        {sortedMembers.length === 0 ? (
          <div className="py-12 text-center">
            <Network className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-600">
              Belum ada data struktur organisasi. Klik Tambah Jabatan untuk memulai.
            </p>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center">
            {/* Tier 1: Yayasan & Komite Madrasah (Garis Koordinasi) */}
            {komiteNodes.length > 0 && (
              <div className="w-full max-w-3xl">
                <div className="mb-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Pembina &amp; Komite Madrasah (Garis Koordinasi)
                </div>
                <div
                  className={`grid gap-4 ${
                    komiteNodes.length === 1 ? 'mx-auto max-w-sm grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {komiteNodes.map((n) => renderChartNode(n, 'komite'))}
                </div>
                <div className="mx-auto h-6 w-px border-l-2 border-dashed border-emerald-400" />
              </div>
            )}

            {/* Tier 2: Kepala Madrasah */}
            {pimpinanNodes.length > 0 && (
              <div className="w-full max-w-md">
                <div className="space-y-3">
                  {pimpinanNodes.map((n) => renderChartNode(n, 'pimpinan'))}
                </div>
              </div>
            )}

            {/* Vertical Spine down to Tata Usaha & Wakil */}
            {(adminNodes.length > 0 || wakilNodes.length > 0 || pendidikNodes.length > 0) && (
              <div className="mx-auto h-6 w-0.5 bg-slate-300" />
            )}

            {/* Tier 3: Staff Administrasi (Tata Usaha & Bendahara) */}
            {adminNodes.length > 0 && (
              <div className="w-full max-w-3xl">
                <div className="mx-auto hidden h-0.5 w-1/2 bg-slate-300 sm:block" />
                <div className="mb-1.5 mt-1 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Unit Tata Usaha, Operator &amp; Keuangan
                </div>
                <div
                  className={`grid gap-4 ${
                    adminNodes.length === 1 ? 'mx-auto max-w-sm grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {adminNodes.map((n) => renderChartNode(n, 'standard'))}
                </div>
                {(wakilNodes.length > 0 || pendidikNodes.length > 0) && (
                  <div className="mx-auto h-6 w-0.5 bg-slate-300" />
                )}
              </div>
            )}

            {/* Tier 4: Wakil Kepala / Koordinator Bidang */}
            {wakilNodes.length > 0 && (
              <div className="w-full">
                <div className="mx-auto hidden h-0.5 w-2/3 bg-slate-300 md:block" />
                <div className="mb-1.5 mt-1 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Koordinator Bidang / Wakil Kepala Madrasah
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {wakilNodes.map((n) => renderChartNode(n, 'standard'))}
                </div>
                {pendidikNodes.length > 0 && <div className="mx-auto h-6 w-0.5 bg-slate-300" />}
              </div>
            )}

            {/* Tier 5: Dewan Guru & Wali Kelas */}
            {pendidikNodes.length > 0 && (
              <div className="w-full">
                <div className="mx-auto hidden h-0.5 w-3/4 bg-slate-300 lg:block" />
                <div className="mb-1.5 mt-1 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Dewan Guru &amp; Wali Kelas
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {pendidikNodes.map((n) => renderChartNode(n, 'standard'))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Complete Editable Directory Table */}
      <section className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Daftar Jabatan &amp; Uraian Tugas</h2>
            <p className="text-xs text-slate-500">
              Kelola susunan jabatan struktural, wali kelas, dan uraian tugas pokok madrasah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[210px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari jabatan, nama, tugas..."
                className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLevelFilter(opt.value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    levelFilter === opt.value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-3">Urut</th>
                <th className="px-3 py-3">Jabatan</th>
                <th className="px-3 py-3">Nama Pejabat</th>
                <th className="px-3 py-3">Garis Koordinasi</th>
                <th className="px-3 py-3">Uraian Tugas Pokok</th>
                <th className="py-3 pl-3 pr-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-xs text-slate-500">
                    Tidak ada jabatan yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredList.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {m.urutan}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-slate-900">{m.jabatan}</div>
                      <div className="text-[11px] text-emerald-800">{LEVEL_LABELS[m.level]}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-900">{m.nama}</div>
                      <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {m.nipOrNuptk && m.nipOrNuptk !== '-' ? m.nipOrNuptk : '-'}
                        {m.telepon ? ` · ${m.telepon}` : ''}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">{m.atasan || '-'}</td>
                    <td className="max-w-sm px-3 py-2.5 text-xs text-slate-600">
                      {m.tugasPokok || '-'}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#0F5132]"
                          title="Ubah Jabatan"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(m)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Hapus Jabatan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editing ? 'Ubah Jabatan Struktur Organisasi' : 'Tambah Jabatan Struktur Organisasi'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {teachers.length > 0 && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
                    <UserCheck className="h-3.5 w-3.5" />
                    Isi Cepat dari Database Guru &amp; Tendik (Opsional)
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) => handlePickTeacher(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#0F5132] focus:outline-none"
                  >
                    <option value="">-- Pilih guru/tendik untuk mengisi otomatis --</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nama} ({t.jabatan})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Nama Jabatan *</label>
                  <input
                    type="text"
                    required
                    value={form.jabatan}
                    onChange={(e) => setForm({...form, jabatan: e.target.value})}
                    placeholder="Contoh: Waka Kurikulum / Wali Kelas II-A"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Tingkat / Bagian Bagan *
                  </label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({...form, level: e.target.value as OrgLevel})}
                    className={inputClass}
                  >
                    <option value="komite">Yayasan &amp; Komite Madrasah</option>
                    <option value="pimpinan">Pimpinan Madrasah (Kepala)</option>
                    <option value="administrasi">Tata Usaha &amp; Keuangan</option>
                    <option value="wakil">Wakil / Koordinator Bidang</option>
                    <option value="pendidik">Dewan Guru &amp; Wali Kelas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Nama Pejabat / Pemegang Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({...form, nama: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">NIP / NUPTK</label>
                  <input
                    type="text"
                    value={form.nipOrNuptk || ''}
                    onChange={(e) => setForm({...form, nipOrNuptk: e.target.value})}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Garis Koordinasi / Atasan
                  </label>
                  <input
                    type="text"
                    value={form.atasan || ''}
                    onChange={(e) => setForm({...form, atasan: e.target.value})}
                    placeholder="Kepala Madrasah"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Urutan</label>
                    <input
                      type="number"
                      min={1}
                      value={form.urutan}
                      onChange={(e) =>
                        setForm({...form, urutan: parseInt(e.target.value, 10) || 1})
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">No. HP / WA</label>
                    <input
                      type="text"
                      value={form.telepon || ''}
                      onChange={(e) => setForm({...form, telepon: e.target.value})}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">
                    Uraian Tugas Pokok
                  </label>
                  <textarea
                    rows={2}
                    value={form.tugasPokok || ''}
                    onChange={(e) => setForm({...form, tugasPokok: e.target.value})}
                    placeholder="Ringkasan tugas dan tanggung jawab jabatan..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F5132] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
                >
                  {editing ? 'Simpan Perubahan' : 'Simpan Jabatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Jabatan Struktur Organisasi"
        message={
          deleteTarget
            ? `Hapus jabatan "${deleteTarget.jabatan}" (${deleteTarget.nama}) dari bagan struktur organisasi?`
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
