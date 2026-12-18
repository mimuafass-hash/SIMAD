import {DEFAULT_MADRASAH_DATA} from '../data/defaultData';
import {MadrasahDatabase} from '../types/madrasah';

const STORAGE_KEY = 'simad_offline_madrasah_v2';

export function loadMadrasahData(): MadrasahDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_MADRASAH_DATA;
    }
    const parsed = JSON.parse(raw) as Partial<MadrasahDatabase>;
    if (!parsed || !parsed.school || !Array.isArray(parsed.students) || !Array.isArray(parsed.teachers)) {
      return DEFAULT_MADRASAH_DATA;
    }
    const defaultStudentMap = new Map(DEFAULT_MADRASAH_DATA.students.map((s) => [s.id, s]));
    const hydratedStudents = parsed.students.map((s) => {
      const def = defaultStudentMap.get(s.id);
      return {
        ...s,
        nik: s.nik ?? def?.nik ?? '',
        namaAyah: s.namaAyah ?? def?.namaAyah ?? '',
        namaIbu: s.namaIbu ?? def?.namaIbu ?? '',
      };
    });
    return {
      school: {...DEFAULT_MADRASAH_DATA.school, ...parsed.school},
      students: hydratedStudents,
      teachers: parsed.teachers,
      incomingLetters: Array.isArray(parsed.incomingLetters)
        ? parsed.incomingLetters
        : DEFAULT_MADRASAH_DATA.incomingLetters,
      outgoingLetters: Array.isArray(parsed.outgoingLetters)
        ? parsed.outgoingLetters
        : DEFAULT_MADRASAH_DATA.outgoingLetters,
      activityDocs: Array.isArray(parsed.activityDocs)
        ? parsed.activityDocs
        : DEFAULT_MADRASAH_DATA.activityDocs,
      activityPhotoPages:
        Array.isArray(parsed.activityPhotoPages) && parsed.activityPhotoPages.length > 0
          ? parsed.activityPhotoPages
          : DEFAULT_MADRASAH_DATA.activityPhotoPages,
      orgStructure: Array.isArray(parsed.orgStructure)
        ? parsed.orgStructure
        : DEFAULT_MADRASAH_DATA.orgStructure,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return DEFAULT_MADRASAH_DATA;
  }
}

export function saveMadrasahData(data: MadrasahDatabase): void {
  try {
    const payload: MadrasahDatabase = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.error('Gagal menyimpan data lokal:', err);
  }
}

export function resetMadrasahData(): MadrasahDatabase {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MADRASAH_DATA));
  } catch (err) {
    console.error('Gagal mereset data lokal:', err);
  }
  return DEFAULT_MADRASAH_DATA;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function formatTanggalIndo(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11 || isNaN(day)) return isoDate;
  return `${day} ${bulan[monthIdx]} ${parts[0]}`;
}
