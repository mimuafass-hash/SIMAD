import {ArrowRight, Download, GraduationCap, School, UserCheck, Users} from 'lucide-react';
import {useState} from 'react';
import {MadrasahDatabase} from '../types/madrasah';
import {MadrasahEmblem} from './MadrasahEmblem';

export type ActiveTab =
  | 'dashboard'
  | 'org'
  | 'school'
  | 'students'
  | 'teachers'
  | 'incoming'
  | 'outgoing'
  | 'activities'
  | 'backup';

const SCHOOL_BANNER_SRC = '/assets/aistudio/5fe4e5d1-107f-49eb-82b7-e66df7c53067_52d8f965.png';
const LOGO_YAYASAN_SRC = '/assets/aistudio/images_45770de5.png';
const LOGO_MADRASAH_MAJU_SRC =
  '/assets/aistudio/Download_logo_Madrasah_Maju__Bermutu__Mendunia_Kemenag_16ee360b.png';

interface DashboardViewProps {
  data: MadrasahDatabase;
  onNavigate: (tab: ActiveTab) => void;
  onDownloadOfflineHtml: () => void;
}

export function DashboardView({data, onNavigate, onDownloadOfflineHtml}: DashboardViewProps) {
  const {school, students, teachers} = data;
  const [bannerError, setBannerError] = useState(false);
  const [yayasanLogoError, setYayasanLogoError] = useState(false);
  const [madrasahMajuLogoError, setMadrasahMajuLogoError] = useState(false);

  const activeStudents = students.filter((s) => s.status === 'Aktif');
  const maleStudents = activeStudents.filter((s) => s.jenisKelamin === 'L').length;
  const femaleStudents = activeStudents.filter((s) => s.jenisKelamin === 'P').length;

  const activeTeachers = teachers.filter((t) => t.status === 'Aktif');
  const certifiedTeachers = activeTeachers.filter((t) => t.sertifikasi === 'Sudah').length;

  // Group active students by class
  const classMap = new Map<string, {l: number; p: number; total: number}>();
  for (const s of activeStudents) {
    const key = s.kelas || 'Belum Diatur';
    const current = classMap.get(key) || {l: 0, p: 0, total: 0};
    if (s.jenisKelamin === 'L') current.l += 1;
    else current.p += 1;
    current.total += 1;
    classMap.set(key, current);
  }
  const classRows = Array.from(classMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  // Group active teachers by employment status
  const empStatuses: Array<'PNS' | 'PPPK' | 'GTY' | 'GTT' | 'Tendik'> = [
    'PNS',
    'PPPK',
    'GTY',
    'GTT',
    'Tendik',
  ];
  const empRows = empStatuses.map((status) => {
    const matched = activeTeachers.filter((t) => t.statusKepegawaian === status);
    return {
      status,
      l: matched.filter((t) => t.jenisKelamin === 'L').length,
      p: matched.filter((t) => t.jenisKelamin === 'P').length,
      total: matched.length,
    };
  });

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Compact Hero Card: Colored Identitas Sekolah ABOVE School Image */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Identitas Sekolah: Logo Yayasan di Kiri, Nama & Identitas, Logo Madrasah Maju di Pojok Kanan sejajar judul */}
        <div className="bg-gradient-to-r from-[#0F5132] via-[#146C43] to-[#198754] px-5 py-4 text-white">
          <div className="flex items-start gap-3.5">
            {!yayasanLogoError ? (
              <img
                src={LOGO_YAYASAN_SRC}
                alt="Logo Yayasan Mambaul Ulum"
                referrerPolicy="no-referrer"
                onError={() => setYayasanLogoError(true)}
                className="h-14 w-14 shrink-0 object-contain drop-shadow-sm"
              />
            ) : (
              <MadrasahEmblem className="h-14 w-14 shrink-0" />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <h1 className="font-official text-[21px] font-bold uppercase leading-snug tracking-wide text-white sm:text-[25px]">
                  {school.namaMadrasah.toUpperCase()}
                </h1>
                {!madrasahMajuLogoError && (
                  <img
                    src={LOGO_MADRASAH_MAJU_SRC}
                    alt="Madrasah Maju Bermutu Mendunia"
                    referrerPolicy="no-referrer"
                    onError={() => setMadrasahMajuLogoError(true)}
                    className="h-8 w-auto max-w-[156px] shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(255,255,255,0.45)] sm:h-9"
                  />
                )}
              </div>
              <p className="mt-0.5 text-[13px] text-emerald-100">
                <span>Jenjang {school.jenjang}</span>
                <span className="mx-1.5 text-emerald-300/70" aria-hidden="true">·</span>
                <span>Status {school.statusSekolah}</span>
                <span className="mx-1.5 text-emerald-300/70" aria-hidden="true">·</span>
                <span>Akreditasi {school.akreditasi} ({school.tahunAkreditasi})</span>
                <span className="mx-1.5 text-emerald-300/70" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">NSM {school.nsm}</span>
                <span className="mx-1.5 text-emerald-300/70" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">NPSN {school.npsn}</span>
              </p>
              <p className="mt-0.5 text-[13px] text-emerald-50/90">
                {school.alamat}, {school.kecamatan}, {school.kabupaten}, {school.provinsi}
              </p>
            </div>
          </div>
        </div>

        {/* Gambar Madrasah di Bawah Identitas Sekolah */}
        {!bannerError ? (
          <div className="w-full border-t border-emerald-900/15 bg-slate-100">
            <img
              src={SCHOOL_BANNER_SRC}
              alt={`Lingkungan ${school.namaMadrasah}`}
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="block h-auto w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-36 w-full items-center justify-center border-t border-slate-200 bg-emerald-50 px-6 text-[#0F5132]">
            <p className="font-display text-base font-semibold uppercase tracking-wide">
              {school.namaMadrasah.toUpperCase()}
            </p>
          </div>
        )}

        {/* Quick Actions Strip */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-2.5">
          <p className="text-xs text-slate-600">
            Tahun Ajaran <span className="font-mono font-semibold text-slate-900">{school.tahunAjaran}</span> · Semester {school.semester}
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('school')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-medium text-[#0F5132] transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0"
            >
              <School className="h-3.5 w-3.5" />
              Profil Sekolah
            </button>
            <button
              type="button"
              onClick={onDownloadOfflineHtml}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh HTML Offline
            </button>
          </div>
        </div>
      </section>

      {/* Compact KPI Grid */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-green-200 bg-green-100/70 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Siswa Aktif</span>
            <Users className="h-3.5 w-3.5 text-[#0F5132]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {activeStudents.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-600 tabular-nums">
            {maleStudents} L · {femaleStudents} P · {students.length} Total
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-100/70 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Guru &amp; Tendik</span>
            <UserCheck className="h-3.5 w-3.5 text-[#0F5132]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {activeTeachers.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-600 tabular-nums">
            {certifiedTeachers} Sertifikasi · {teachers.length} Pegawai
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-100/70 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Rombel</span>
            <GraduationCap className="h-3.5 w-3.5 text-[#0F5132]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {classRows.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-600 tabular-nums">
            {school.jumlahRuangKelas} Ruang kelas
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-100/70 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Tahun Ajaran</span>
            <School className="h-3.5 w-3.5 text-[#0F5132]" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {school.tahunAjaran}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            Semester {school.semester}
          </p>
        </div>
      </section>

      {/* Compact Two-Column Breakdown Tables */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Students by Class */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between rounded-t-xl border-b border-sky-200 bg-sky-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Rekapitulasi Siswa per Kelas</h2>
              <p className="text-[11px] text-slate-500">Peserta didik berstatus Aktif</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
            >
              Kelola Siswa
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 font-medium text-slate-500">
                  <th className="px-4 py-2">Kelas / Rombel</th>
                  <th className="px-3 py-2 text-right">L</th>
                  <th className="px-3 py-2 text-right">P</th>
                  <th className="px-4 py-2 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                      Belum ada data siswa aktif.
                    </td>
                  </tr>
                ) : (
                  classRows.map(([kelas, counts]) => (
                    <tr key={kelas} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2 font-medium text-slate-900">{kelas}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-600 tabular-nums">
                        {counts.l}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-600 tabular-nums">
                        {counts.p}
                      </td>
                      <td className="px-4 py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {counts.total}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {classRows.length > 0 && (
                <tfoot>
                  <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                    <td className="bg-yellow-100 px-4 py-2">Total Siswa Aktif</td>
                    <td className="bg-yellow-100 px-3 py-2 text-right font-mono tabular-nums">{maleStudents}</td>
                    <td className="bg-yellow-100 px-3 py-2 text-right font-mono tabular-nums">{femaleStudents}</td>
                    <td className="bg-yellow-100 px-4 py-2 text-right font-mono tabular-nums">
                      {activeStudents.length}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* Teachers by Status */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between rounded-t-xl border-b border-sky-200 bg-sky-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Rekapitulasi Guru &amp; Tendik</h2>
              <p className="text-[11px] text-slate-500">Status kepegawaian aktif</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('teachers')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap shrink-0"
            >
              Kelola Guru
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 font-medium text-slate-500">
                  <th className="px-4 py-2">Kepegawaian</th>
                  <th className="px-3 py-2 text-right">L</th>
                  <th className="px-3 py-2 text-right">P</th>
                  <th className="px-4 py-2 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {empRows.map((row) => (
                  <tr key={row.status} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2 font-medium text-slate-900">
                      {row.status === 'PNS'
                        ? 'PNS/ASN/PPPK'
                        : row.status === 'PPPK'
                          ? 'SERTIF Inpassing'
                          : row.status === 'GTY'
                            ? 'SERTIF Non Inpassing'
                            : row.status === 'GTT'
                              ? 'Guru Tetap Yayasan (GTY)'
                              : 'Tenaga Kependidikan'}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600 tabular-nums">
                      {row.l}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600 tabular-nums">
                      {row.p}
                    </td>
                    <td className="px-4 py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                  <td className="bg-yellow-100 px-4 py-2">Total Pegawai Aktif</td>
                  <td className="bg-yellow-100 px-3 py-2 text-right font-mono tabular-nums">
                    {activeTeachers.filter((t) => t.jenisKelamin === 'L').length}
                  </td>
                  <td className="bg-yellow-100 px-3 py-2 text-right font-mono tabular-nums">
                    {activeTeachers.filter((t) => t.jenisKelamin === 'P').length}
                  </td>
                  <td className="bg-yellow-100 px-4 py-2 text-right font-mono tabular-nums">
                    {activeTeachers.length}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      {/* Compact Leadership & Quick Contact Strip */}
      <section className="rounded-xl border border-sky-200 bg-sky-100 px-5 py-3.5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <p className="text-[11px] font-medium text-slate-600">Kepala Madrasah</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-900">{school.kepalaMadrasah}</p>
            <p className="font-mono text-[11px] text-slate-600 tabular-nums">
              NIP {school.nipKepala || '-'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">Yayasan / Penyelenggara</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-900">{school.yayasan || '-'}</p>
            <p className="font-mono text-[11px] text-slate-600 tabular-nums">
              Berdiri Tahun {school.tahunBerdiri}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">Kontak Resmi</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {school.telepon}
            </p>
            <p className="text-[11px] text-slate-600">{school.email}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
