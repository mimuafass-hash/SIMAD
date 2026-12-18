/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileCode2,
  FolderKanban,
  LayoutDashboard,
  Mail,
  Menu,
  Network,
  School,
  Send,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {ActivityDocsView} from './components/ActivityDocsView';
import {BackupExportView} from './components/BackupExportView';
import {ActiveTab, DashboardView} from './components/DashboardView';
import {IncomingLettersView} from './components/IncomingLettersView';
import {OrgStructureView} from './components/OrgStructureView';
import {OutgoingLettersView} from './components/OutgoingLettersView';
import {SchoolProfileView} from './components/SchoolProfileView';
import {StudentsView} from './components/StudentsView';
import {TeachersView} from './components/TeachersView';
import {DEFAULT_MADRASAH_DATA} from './data/defaultData';
import {
  ActivityPhotoPage,
  DokumenKegiatan,
  MadrasahDatabase,
  OrgMember,
  SchoolProfile,
  Student,
  SuratKeluar,
  SuratMasuk,
  Teacher,
} from './types/madrasah';
import {
  downloadStandaloneOfflineHtml,
  exportActivityDocsToCsv,
  exportIncomingLettersToCsv,
  exportJsonBackup,
  exportOutgoingLettersToCsv,
  exportStudentsToCsv,
  exportTeachersToCsv,
} from './utils/exportHelpers';
import {loadMadrasahData, resetMadrasahData, saveMadrasahData} from './utils/storage';

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof LayoutDashboard;
  tintClass: string;
}> = [
  {
    id: 'dashboard',
    label: 'Ringkasan',
    icon: LayoutDashboard,
    tintClass: 'border-emerald-200/80 bg-emerald-50/75 text-emerald-950 hover:bg-emerald-100/80',
  },
  {
    id: 'org',
    label: 'Struktur Organisasi',
    icon: Network,
    tintClass: 'border-emerald-200/80 bg-emerald-50/75 text-emerald-950 hover:bg-emerald-100/80',
  },
  {
    id: 'school',
    label: 'Data Sekolah',
    icon: School,
    tintClass: 'border-green-200/80 bg-green-50/75 text-green-950 hover:bg-green-100/80',
  },
  {
    id: 'students',
    label: 'Data Siswa',
    icon: Users,
    tintClass: 'border-teal-200/80 bg-teal-50/75 text-teal-950 hover:bg-teal-100/80',
  },
  {
    id: 'teachers',
    label: 'Data Guru & Tendik',
    icon: UserCheck,
    tintClass: 'border-emerald-200/80 bg-emerald-50/75 text-emerald-950 hover:bg-emerald-100/80',
  },
  {
    id: 'incoming',
    label: 'Surat Masuk',
    icon: Mail,
    tintClass: 'border-emerald-200/80 bg-emerald-50/60 text-emerald-950 hover:bg-emerald-100/75',
  },
  {
    id: 'outgoing',
    label: 'Surat Keluar',
    icon: Send,
    tintClass: 'border-green-200/80 bg-green-50/60 text-green-950 hover:bg-green-100/75',
  },
  {
    id: 'activities',
    label: 'Dokumen Kegiatan',
    icon: FolderKanban,
    tintClass: 'border-teal-200/80 bg-teal-50/60 text-teal-950 hover:bg-teal-100/75',
  },
  {
    id: 'backup',
    label: 'HTML Offline & Cadangan',
    icon: FileCode2,
    tintClass: 'border-emerald-200/70 bg-emerald-50/45 text-emerald-900 hover:bg-emerald-100/70',
  },
];

const BREADCRUMB_TITLES: Record<ActiveTab, string> = {
  dashboard: 'Ringkasan',
  org: 'Struktur Organisasi',
  school: 'Data Sekolah',
  students: 'Data Siswa',
  teachers: 'Data Guru & Tendik',
  incoming: 'Surat Masuk',
  outgoing: 'Surat Keluar',
  activities: 'Dokumen Kegiatan',
  backup: 'HTML Offline & Cadangan',
};

export default function App() {
  const [data, setData] = useState<MadrasahDatabase>(() => loadMadrasahData());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveMadrasahData(data);
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({message, type});
  };

  const handleSaveSchool = (updated: SchoolProfile) => {
    setData((prev) => ({...prev, school: updated}));
    notify('Profil dan data sekolah berhasil disimpan.');
  };

  const handleAddStudent = (student: Student) => {
    setData((prev) => ({...prev, students: [student, ...prev.students]}));
    notify(`Data siswa "${student.nama}" berhasil ditambahkan.`);
  };

  const handleUpdateStudent = (student: Student) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === student.id ? student : s)),
    }));
    notify(`Data siswa "${student.nama}" berhasil diperbarui.`);
  };

  const handleDeleteStudent = (id: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));
    notify('Data siswa berhasil dihapus.');
  };

  const handleAddTeacher = (teacher: Teacher) => {
    setData((prev) => ({...prev, teachers: [teacher, ...prev.teachers]}));
    notify(`Data guru "${teacher.nama}" berhasil ditambahkan.`);
  };

  const handleUpdateTeacher = (teacher: Teacher) => {
    setData((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === teacher.id ? teacher : t)),
    }));
    notify(`Data guru "${teacher.nama}" berhasil diperbarui.`);
  };

  const handleDeleteTeacher = (id: string) => {
    setData((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((t) => t.id !== id),
    }));
    notify('Data guru berhasil dihapus.');
  };

  const handleAddIncoming = (letter: SuratMasuk) => {
    setData((prev) => ({...prev, incomingLetters: [letter, ...prev.incomingLetters]}));
    notify(`Surat masuk "${letter.nomorSurat}" berhasil dicatat.`);
  };

  const handleUpdateIncoming = (letter: SuratMasuk) => {
    setData((prev) => ({
      ...prev,
      incomingLetters: prev.incomingLetters.map((item) => (item.id === letter.id ? letter : item)),
    }));
    notify(`Surat masuk "${letter.nomorSurat}" berhasil diperbarui.`);
  };

  const handleDeleteIncoming = (id: string) => {
    setData((prev) => ({
      ...prev,
      incomingLetters: prev.incomingLetters.filter((item) => item.id !== id),
    }));
    notify('Data surat masuk berhasil dihapus.');
  };

  const handleAddOutgoing = (letter: SuratKeluar) => {
    setData((prev) => ({...prev, outgoingLetters: [letter, ...prev.outgoingLetters]}));
    notify(`Surat keluar "${letter.nomorSurat}" berhasil dicatat.`);
  };

  const handleUpdateOutgoing = (letter: SuratKeluar) => {
    setData((prev) => ({
      ...prev,
      outgoingLetters: prev.outgoingLetters.map((item) => (item.id === letter.id ? letter : item)),
    }));
    notify(`Surat keluar "${letter.nomorSurat}" berhasil diperbarui.`);
  };

  const handleDeleteOutgoing = (id: string) => {
    setData((prev) => ({
      ...prev,
      outgoingLetters: prev.outgoingLetters.filter((item) => item.id !== id),
    }));
    notify('Data surat keluar berhasil dihapus.');
  };

  const handleAddActivity = (doc: DokumenKegiatan) => {
    setData((prev) => ({...prev, activityDocs: [doc, ...prev.activityDocs]}));
    notify(`Dokumen kegiatan "${doc.namaKegiatan}" berhasil ditambahkan.`);
  };

  const handleUpdateActivity = (doc: DokumenKegiatan) => {
    setData((prev) => ({
      ...prev,
      activityDocs: prev.activityDocs.map((item) => (item.id === doc.id ? doc : item)),
    }));
    notify(`Dokumen kegiatan "${doc.namaKegiatan}" berhasil diperbarui.`);
  };

  const handleDeleteActivity = (id: string) => {
    setData((prev) => ({
      ...prev,
      activityDocs: prev.activityDocs.filter((item) => item.id !== id),
    }));
    notify('Dokumen kegiatan berhasil dihapus.');
  };

  const activityPhotoPages: ActivityPhotoPage[] =
    data.activityPhotoPages && data.activityPhotoPages.length > 0
      ? data.activityPhotoPages
      : (DEFAULT_MADRASAH_DATA.activityPhotoPages ?? []);

  const handleSavePhotoPages = (pages: ActivityPhotoPage[], feedback?: string) => {
    setData((prev) => ({
      ...prev,
      activityPhotoPages: pages,
    }));
    if (feedback) {
      notify(feedback);
    }
  };

  const orgMembers: OrgMember[] = data.orgStructure ?? DEFAULT_MADRASAH_DATA.orgStructure ?? [];

  const handleAddOrgMember = (member: OrgMember) => {
    setData((prev) => ({
      ...prev,
      orgStructure: [...(prev.orgStructure ?? orgMembers), member],
    }));
    notify(`Jabatan "${member.jabatan}" berhasil ditambahkan ke struktur organisasi.`);
  };

  const handleUpdateOrgMember = (member: OrgMember) => {
    setData((prev) => ({
      ...prev,
      orgStructure: (prev.orgStructure ?? orgMembers).map((m) =>
        m.id === member.id ? member : m
      ),
    }));
    notify(`Jabatan "${member.jabatan}" berhasil diperbarui.`);
  };

  const handleDeleteOrgMember = (id: string) => {
    setData((prev) => ({
      ...prev,
      orgStructure: (prev.orgStructure ?? orgMembers).filter((m) => m.id !== id),
    }));
    notify('Jabatan berhasil dihapus dari struktur organisasi.');
  };

  const handleDownloadOfflineHtml = async () => {
    await downloadStandaloneOfflineHtml(data);
    notify('File aplikasi HTML offline berhasil diunduh.');
  };

  const handleExportJson = () => {
    exportJsonBackup(data);
    notify('Backup database JSON berhasil diunduh.');
  };

  const handleExportStudentsCsv = () => {
    exportStudentsToCsv(data.students, data.school.namaMadrasah);
    notify('Data siswa berhasil diekspor ke CSV.');
  };

  const handleExportTeachersCsv = () => {
    exportTeachersToCsv(data.teachers, data.school.namaMadrasah);
    notify('Data guru berhasil diekspor ke CSV.');
  };

  const handleExportIncomingCsv = () => {
    exportIncomingLettersToCsv(data.incomingLetters, data.school.namaMadrasah);
    notify('Data surat masuk berhasil diekspor ke CSV.');
  };

  const handleExportOutgoingCsv = () => {
    exportOutgoingLettersToCsv(data.outgoingLetters, data.school.namaMadrasah);
    notify('Data surat keluar berhasil diekspor ke CSV.');
  };

  const handleExportActivitiesCsv = () => {
    exportActivityDocsToCsv(data.activityDocs, data.school.namaMadrasah);
    notify('Data dokumen kegiatan berhasil diekspor ke CSV.');
  };

  const handleImportJson = (imported: MadrasahDatabase) => {
    setData(imported);
    notify('Database madrasah berhasil dipulihkan dari file JSON.');
  };

  const handleResetDefault = () => {
    const fresh = resetMadrasahData();
    setData(fresh);
    notify('Database dikembalikan ke data awal bawaan.');
  };

  const navigateTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-sky-200 bg-sky-100 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold tracking-tight text-slate-900">
              SIMAD Terintegrasi
            </p>
            <p className="truncate text-xs font-bold text-slate-600">MI MAMBAUL ULUM</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Tutup navigasi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-2 bg-teal-900 p-3" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors whitespace-nowrap ${item.tintClass} ${
                  isActive ? 'font-semibold ring-2 ring-emerald-300/90 shadow-xs' : 'font-medium'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-[#146C43]" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="text-xs text-slate-500">
            <p className="font-medium text-slate-700">
              TA {data.school.tahunAjaran} · {data.school.semester}
            </p>
            <p className="mt-1 font-mono tabular-nums">
              {data.students.filter((s) => s.status === 'Aktif').length} Siswa ·{' '}
              {data.teachers.filter((t) => t.status === 'Aktif').length} Guru
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Penyimpanan lokal browser</p>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract */}
        <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-8 border-b border-slate-200 bg-white px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Buka navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden text-slate-400 sm:inline whitespace-nowrap">Madrasah</span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">/</span>
              <span className="truncate font-semibold text-slate-900">
                {BREADCRUMB_TITLES[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadOfflineHtml}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F5132] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh HTML Offline
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 bg-yellow-50 p-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              data={data}
              onNavigate={navigateTo}
              onDownloadOfflineHtml={handleDownloadOfflineHtml}
            />
          )}

          {activeTab === 'org' && (
            <OrgStructureView
              school={data.school}
              teachers={data.teachers}
              members={orgMembers}
              onAdd={handleAddOrgMember}
              onUpdate={handleUpdateOrgMember}
              onDelete={handleDeleteOrgMember}
            />
          )}

          {activeTab === 'school' && (
            <SchoolProfileView school={data.school} onSave={handleSaveSchool} />
          )}

          {activeTab === 'students' && (
            <StudentsView
              schoolName={data.school.namaMadrasah}
              students={data.students}
              onAdd={handleAddStudent}
              onUpdate={handleUpdateStudent}
              onDelete={handleDeleteStudent}
              onExportCsv={handleExportStudentsCsv}
            />
          )}

          {activeTab === 'teachers' && (
            <TeachersView
              schoolName={data.school.namaMadrasah}
              teachers={data.teachers}
              onAdd={handleAddTeacher}
              onUpdate={handleUpdateTeacher}
              onDelete={handleDeleteTeacher}
              onExportCsv={handleExportTeachersCsv}
            />
          )}

          {activeTab === 'incoming' && (
            <IncomingLettersView
              schoolName={data.school.namaMadrasah}
              letters={data.incomingLetters}
              onAdd={handleAddIncoming}
              onUpdate={handleUpdateIncoming}
              onDelete={handleDeleteIncoming}
              onExportCsv={handleExportIncomingCsv}
            />
          )}

          {activeTab === 'outgoing' && (
            <OutgoingLettersView
              school={data.school}
              onSaveSchool={handleSaveSchool}
              students={data.students}
              letters={data.outgoingLetters}
              onAdd={handleAddOutgoing}
              onUpdate={handleUpdateOutgoing}
              onDelete={handleDeleteOutgoing}
              onExportCsv={handleExportOutgoingCsv}
              onNotify={notify}
            />
          )}

          {activeTab === 'activities' && (
            <ActivityDocsView
              schoolName={data.school.namaMadrasah}
              docs={data.activityDocs}
              photoPages={activityPhotoPages}
              onSavePhotoPages={handleSavePhotoPages}
              onAdd={handleAddActivity}
              onUpdate={handleUpdateActivity}
              onDelete={handleDeleteActivity}
              onExportCsv={handleExportActivitiesCsv}
              onError={(msg) => notify(msg, 'error')}
            />
          )}

          {activeTab === 'backup' && (
            <BackupExportView
              data={data}
              onDownloadOfflineHtml={handleDownloadOfflineHtml}
              onExportJson={handleExportJson}
              onExportStudentsCsv={handleExportStudentsCsv}
              onExportTeachersCsv={handleExportTeachersCsv}
              onExportIncomingCsv={handleExportIncomingCsv}
              onExportOutgoingCsv={handleExportOutgoingCsv}
              onExportActivitiesCsv={handleExportActivitiesCsv}
              onImportJson={handleImportJson}
              onResetDefault={handleResetDefault}
              onError={(msg) => notify(msg, 'error')}
            />
          )}
        </main>
      </div>

      {/* Non-blocking Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-slate-900 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
