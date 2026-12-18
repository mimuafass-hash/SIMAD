import {
  Download,
  FileCode2,
  FileSpreadsheet,
  HardDrive,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {useRef, useState} from 'react';
import {MadrasahDatabase} from '../types/madrasah';
import {ConfirmDialog} from './ConfirmDialog';

interface BackupExportViewProps {
  data: MadrasahDatabase;
  onDownloadOfflineHtml: () => void;
  onExportJson: () => void;
  onExportStudentsCsv: () => void;
  onExportTeachersCsv: () => void;
  onExportIncomingCsv: () => void;
  onExportOutgoingCsv: () => void;
  onExportActivitiesCsv: () => void;
  onImportJson: (imported: MadrasahDatabase) => void;
  onResetDefault: () => void;
  onError: (msg: string) => void;
}

export function BackupExportView({
  data,
  onDownloadOfflineHtml,
  onExportJson,
  onExportStudentsCsv,
  onExportTeachersCsv,
  onExportIncomingCsv,
  onExportOutgoingCsv,
  onExportActivitiesCsv,
  onImportJson,
  onResetDefault,
  onError,
}: BackupExportViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<MadrasahDatabase>;
        if (!parsed || !parsed.school || !Array.isArray(parsed.students) || !Array.isArray(parsed.teachers)) {
          onError('Format file JSON tidak sesuai struktur data SIMAD.');
          return;
        }
        onImportJson({
          school: parsed.school,
          students: parsed.students,
          teachers: parsed.teachers,
          incomingLetters: Array.isArray(parsed.incomingLetters) ? parsed.incomingLetters : [],
          outgoingLetters: Array.isArray(parsed.outgoingLetters) ? parsed.outgoingLetters : [],
          activityDocs: Array.isArray(parsed.activityDocs) ? parsed.activityDocs : [],
          activityPhotoPages:
            Array.isArray(parsed.activityPhotoPages) && parsed.activityPhotoPages.length > 0
              ? parsed.activityPhotoPages
              : undefined,
          orgStructure: Array.isArray(parsed.orgStructure) ? parsed.orgStructure : undefined,
          updatedAt: new Date().toISOString(),
        });
      } catch {
        onError('Gagal membaca file JSON. Pastikan file tidak rusak.');
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Standalone Offline HTML Highlight */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132]">
              <FileCode2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Aplikasi HTML Offline Mandiri untuk PC Desktop
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Unduh seluruh aplikasi beserta Data Sekolah, {data.students.length} Data Siswa,{' '}
                {data.teachers.length} Data Guru, {data.incomingLetters.length} Surat Masuk,{' '}
                {data.outgoingLetters.length} Surat Keluar, dan {data.activityDocs.length} Dokumen Kegiatan
                ke dalam satu file <span className="font-mono text-slate-800">.html</span>.
                File dapat disimpan di desktop komputer dan dibuka langsung menggunakan browser
                (Chrome, Edge, atau Firefox) tanpa koneksi internet.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDownloadOfflineHtml}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F5132] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            <Download className="h-4 w-4" />
            Unduh Aplikasi HTML Offline (.html)
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-slate-800">1. Simpan ke Desktop PC</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Pindahkan file <span className="font-mono">.html</span> yang diunduh ke folder
              Dokumen atau Desktop komputer tata usaha madrasah.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">2. Buka Tanpa Internet</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Klik dua kali file tersebut untuk membuka aplikasi lengkap Data Sekolah, Siswa, dan
              Guru kapan saja secara offline.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">3. Penyimpanan Lokal Browser</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Perubahan data tersimpan otomatis di penyimpanan lokal PC dan dapat dicadangkan ke
              file JSON kapan saja.
            </p>
          </div>
        </div>
      </section>

      {/* JSON & CSV Backup Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <HardDrive className="h-5 w-5 text-[#0F5132]" />
            <h2 className="text-base font-semibold text-slate-900">Cadangan &amp; Pemulihan Data (JSON)</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Gunakan format JSON untuk memindahkan seluruh database madrasah antar komputer atau
            sebagai arsip berkala di flashdisk.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 text-slate-500" />
              Ekspor Backup JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Upload className="h-4 w-4 text-slate-500" />
              Impor / Pulihkan JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-5 w-5 text-[#0F5132]" />
            <h2 className="text-base font-semibold text-slate-900">Ekspor Lembar Kerja (CSV / Excel)</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Unduh tabel Data Siswa, Guru, Persuratan, atau Dokumen Kegiatan dalam format CSV (UTF-8)
            agar mudah dibuka di Microsoft Excel atau LibreOffice Calc.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportStudentsCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              CSV Siswa ({data.students.length})
            </button>
            <button
              type="button"
              onClick={onExportTeachersCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              CSV Guru ({data.teachers.length})
            </button>
            <button
              type="button"
              onClick={onExportIncomingCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              CSV Surat Masuk ({data.incomingLetters.length})
            </button>
            <button
              type="button"
              onClick={onExportOutgoingCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              CSV Surat Keluar ({data.outgoingLetters.length})
            </button>
            <button
              type="button"
              onClick={onExportActivitiesCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              CSV Kegiatan ({data.activityDocs.length})
            </button>
          </div>
        </div>
      </section>

      {/* Reset Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Atur Ulang ke Data Awal</h2>
            <p className="mt-1 text-sm text-slate-500">
              Mengembalikan seluruh Data Sekolah, Siswa, dan Guru di browser ini ke data contoh
              bawaan. Pastikan sudah membuat backup JSON terlebih dahulu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Data Awal
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Atur Ulang Seluruh Data Madrasah?"
        message="Semua perubahan pada Data Sekolah, Siswa, dan Guru yang tersimpan di browser ini akan digantikan oleh data contoh bawaan."
        confirmLabel="Ya, Reset Data"
        onConfirm={() => {
          onResetDefault();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
