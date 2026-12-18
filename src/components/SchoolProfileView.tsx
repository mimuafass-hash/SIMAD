import {Edit3, Plus, Printer, Save, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  AkreditasiSekolah,
  JenjangMadrasah,
  SchoolProfile,
  StatusSekolah,
} from '../types/madrasah';
import {MadrasahEmblem} from './MadrasahEmblem';

interface SchoolProfileViewProps {
  school: SchoolProfile;
  onSave: (updated: SchoolProfile) => void;
}

export function SchoolProfileView({school, onSave}: SchoolProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<SchoolProfile>(school);
  const [newMisi, setNewMisi] = useState('');

  useEffect(() => {
    setForm(school);
  }, [school]);

  const handleField = <K extends keyof SchoolProfile>(key: K, value: SchoolProfile[K]) => {
    setForm((prev) => ({...prev, [key]: value}));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setForm(school);
    setNewMisi('');
    setIsEditing(false);
  };

  const addMisiItem = () => {
    const trimmed = newMisi.trim();
    if (!trimmed) return;
    handleField('misi', [...form.misi, trimmed]);
    setNewMisi('');
  };

  const updateMisiItem = (index: number, value: string) => {
    const next = [...form.misi];
    next[index] = value;
    handleField('misi', next);
  };

  const removeMisiItem = (index: number) => {
    handleField(
      'misi',
      form.misi.filter((_, i) => i !== index)
    );
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none focus:ring-2 focus:ring-[#0F5132]/15';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Card */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="bg-gradient-to-r from-[#0F5132] via-[#146C43] to-[#198754] p-6 text-white">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <img
                src="/assets/aistudio/images_45770de5.png"
                alt="Logo Yayasan Mambaul Ulum"
                referrerPolicy="no-referrer"
                className="h-14 w-14 shrink-0 object-contain drop-shadow-sm"
              />
              <div className="min-w-0">
                <h1 className="font-official text-[22px] font-bold uppercase tracking-wide text-white sm:text-[26px]">
                  {school.namaMadrasah.toUpperCase()}
                </h1>
                <p className="mt-1 text-[13px] text-emerald-100">
                  <span>Jenjang {school.jenjang}</span>
                  <span className="mx-2 text-emerald-300/70" aria-hidden="true">·</span>
                  <span>{school.statusSekolah}</span>
                  <span className="mx-2 text-emerald-300/70" aria-hidden="true">·</span>
                  <span>Akreditasi {school.akreditasi}</span>
                  <span className="mx-2 text-emerald-300/70" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">NSM {school.nsm}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/70 px-6 py-3">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <X className="h-4 w-4" />
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
              >
                <Save className="h-4 w-4" />
                Simpan Perubahan
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Printer className="h-4 w-4 text-slate-500" />
                Cetak Profil
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
              >
                <Edit3 className="h-4 w-4" />
                Ubah Data Sekolah
              </button>
            </>
          )}
        </div>
      </section>

      {/* Section 1: Identitas Resmi & Legalitas */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
          Identitas Resmi &amp; Legalitas Madrasah
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-500">Nama Madrasah</label>
            {isEditing ? (
              <input
                type="text"
                required
                value={form.namaMadrasah}
                onChange={(e) => handleField('namaMadrasah', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm font-medium text-slate-900">{school.namaMadrasah}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Jenjang Pendidikan</label>
            {isEditing ? (
              <select
                value={form.jenjang}
                onChange={(e) => handleField('jenjang', e.target.value as JenjangMadrasah)}
                className={inputClass}
              >
                <option value="RA">RA (Raudhatul Athfal)</option>
                <option value="MI">MI (Madrasah Ibtidaiyah)</option>
                <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                <option value="MA">MA (Madrasah Aliyah)</option>
              </select>
            ) : (
              <p className="mt-1 text-sm font-medium text-slate-900">{school.jenjang}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Status Madrasah</label>
            {isEditing ? (
              <select
                value={form.statusSekolah}
                onChange={(e) => handleField('statusSekolah', e.target.value as StatusSekolah)}
                className={inputClass}
              >
                <option value="Negeri">Negeri</option>
                <option value="Swasta">Swasta</option>
              </select>
            ) : (
              <p className="mt-1 text-sm font-medium text-slate-900">{school.statusSekolah}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">NSM (Nomor Statistik Madrasah)</label>
            {isEditing ? (
              <input
                type="text"
                required
                value={form.nsm}
                onChange={(e) => handleField('nsm', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                {school.nsm}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">NPSN</label>
            {isEditing ? (
              <input
                type="text"
                required
                value={form.npsn}
                onChange={(e) => handleField('npsn', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                {school.npsn}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500">Akreditasi</label>
              {isEditing ? (
                <select
                  value={form.akreditasi}
                  onChange={(e) => handleField('akreditasi', e.target.value as AkreditasiSekolah)}
                  className={inputClass}
                >
                  <option value="A">A (Unggul)</option>
                  <option value="B">B (Baik)</option>
                  <option value="C">C (Cukup)</option>
                  <option value="Belum Terakreditasi">Belum</option>
                </select>
              ) : (
                <p className="mt-1 text-sm font-semibold text-[#0F5132]">{school.akreditasi}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500">Tahun Akreditasi</label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.tahunAkreditasi}
                  onChange={(e) => handleField('tahunAkreditasi', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              ) : (
                <p className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                  {school.tahunAkreditasi}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Kurikulum Berlaku</label>
            {isEditing ? (
              <input
                type="text"
                value={form.kurikulum}
                onChange={(e) => handleField('kurikulum', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.kurikulum}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Yayasan / Penyelenggara</label>
            {isEditing ? (
              <input
                type="text"
                value={form.yayasan}
                onChange={(e) => handleField('yayasan', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.yayasan || '-'}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Tahun Berdiri</label>
            {isEditing ? (
              <input
                type="text"
                value={form.tahunBerdiri}
                onChange={(e) => handleField('tahunBerdiri', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.tahunBerdiri}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">SK Pendirian</label>
            {isEditing ? (
              <input
                type="text"
                value={form.skPendirian}
                onChange={(e) => handleField('skPendirian', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900">{school.skPendirian || '-'}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">SK Izin Operasional</label>
            {isEditing ? (
              <input
                type="text"
                value={form.skOperasional}
                onChange={(e) => handleField('skOperasional', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900">{school.skOperasional || '-'}</p>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Kepemimpinan, Akademik & Sarana */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
          Kepemimpinan, Periode Akademik &amp; Sarana Prasarana
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-500">Nama Kepala Madrasah</label>
            {isEditing ? (
              <input
                type="text"
                required
                value={form.kepalaMadrasah}
                onChange={(e) => handleField('kepalaMadrasah', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm font-medium text-slate-900">{school.kepalaMadrasah}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">NIP / NUPTK Kepala Madrasah</label>
            {isEditing ? (
              <input
                type="text"
                value={form.nipKepala}
                onChange={(e) => handleField('nipKepala', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.nipKepala || '-'}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500">Tahun Ajaran</label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.tahunAjaran}
                  onChange={(e) => handleField('tahunAjaran', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              ) : (
                <p className="mt-1 font-mono text-sm font-medium text-slate-900 tabular-nums">
                  {school.tahunAjaran}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500">Semester</label>
              {isEditing ? (
                <select
                  value={form.semester}
                  onChange={(e) => handleField('semester', e.target.value as 'Ganjil' | 'Genap')}
                  className={inputClass}
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              ) : (
                <p className="mt-1 text-sm text-slate-900">{school.semester}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Luas Tanah</label>
            {isEditing ? (
              <input
                type="text"
                value={form.luasTanah}
                onChange={(e) => handleField('luasTanah', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.luasTanah}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Luas Bangunan</label>
            {isEditing ? (
              <input
                type="text"
                value={form.luasBangunan}
                onChange={(e) => handleField('luasBangunan', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.luasBangunan}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Jumlah Ruang Kelas</label>
            {isEditing ? (
              <input
                type="number"
                min={0}
                value={form.jumlahRuangKelas}
                onChange={(e) =>
                  handleField('jumlahRuangKelas', Math.max(0, parseInt(e.target.value || '0', 10)))
                }
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.jumlahRuangKelas} Ruang
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Alamat & Kontak */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
          Alamat &amp; Kontak Resmi
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-medium text-slate-500">Alamat Jalan / Dusun</label>
            {isEditing ? (
              <input
                type="text"
                required
                value={form.alamat}
                onChange={(e) => handleField('alamat', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.alamat}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Desa / Kelurahan</label>
            {isEditing ? (
              <input
                type="text"
                value={form.kelurahan}
                onChange={(e) => handleField('kelurahan', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.kelurahan}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Kecamatan</label>
            {isEditing ? (
              <input
                type="text"
                value={form.kecamatan}
                onChange={(e) => handleField('kecamatan', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.kecamatan}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Kabupaten / Kota</label>
            {isEditing ? (
              <input
                type="text"
                value={form.kabupaten}
                onChange={(e) => handleField('kabupaten', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.kabupaten}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Provinsi</label>
            {isEditing ? (
              <input
                type="text"
                value={form.provinsi}
                onChange={(e) => handleField('provinsi', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.provinsi}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Kode Pos</label>
            {isEditing ? (
              <input
                type="text"
                value={form.kodePos}
                onChange={(e) => handleField('kodePos', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.kodePos}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Nomor Telepon</label>
            {isEditing ? (
              <input
                type="text"
                value={form.telepon}
                onChange={(e) => handleField('telepon', e.target.value)}
                className={`${inputClass} font-mono`}
              />
            ) : (
              <p className="mt-1 font-mono text-sm text-slate-900 tabular-nums">
                {school.telepon}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Email Resmi</label>
            {isEditing ? (
              <input
                type="email"
                value={form.email}
                onChange={(e) => handleField('email', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Website</label>
            {isEditing ? (
              <input
                type="text"
                value={form.website}
                onChange={(e) => handleField('website', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-900">{school.website || '-'}</p>
            )}
          </div>
        </div>
      </section>

      {/* Section 4: Visi & Misi */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
          Visi &amp; Misi Madrasah
        </h2>
        <div className="mt-5 space-y-6">
          <div>
            <label className="block text-xs font-medium text-slate-500">Visi Madrasah</label>
            {isEditing ? (
              <textarea
                rows={3}
                value={form.visi}
                onChange={(e) => handleField('visi', e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{school.visi}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Misi Madrasah</label>
            {isEditing ? (
              <div className="mt-2 space-y-2.5">
                {form.misi.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateMisiItem(idx, e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeMisiItem(idx)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Hapus poin misi"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2 pt-1">
                  <span className="w-6" />
                  <input
                    type="text"
                    placeholder="Tambah poin misi baru..."
                    value={newMisi}
                    onChange={(e) => setNewMisi(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMisiItem();
                      }
                    }}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F5132] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addMisiItem}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah
                  </button>
                </div>
              </div>
            ) : (
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                {school.misi.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
    </form>
  );
}
