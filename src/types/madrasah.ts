export type JenjangMadrasah = 'RA' | 'MI' | 'MTs' | 'MA';
export type StatusSekolah = 'Negeri' | 'Swasta';
export type AkreditasiSekolah = 'A' | 'B' | 'C' | 'Belum Terakreditasi';
export type JenisKelamin = 'L' | 'P';
export type StatusSiswa = 'Aktif' | 'Lulus' | 'Mutasi';
export type StatusKepegawaian = 'PNS' | 'PPPK' | 'GTY' | 'GTT' | 'Tendik';
export type StatusGuru = 'Aktif' | 'Cuti' | 'Pensiun';

export type SifatSurat = 'Biasa' | 'Penting' | 'Segera';
export type StatusSuratMasuk = 'Belum Diproses' | 'Sudah Disposisi' | 'Diarsipkan';
export type StatusSuratKeluar = 'Konsep' | 'Terkirim' | 'Diarsipkan';
export type StatusKegiatan = 'Terjadwal' | 'Terlaksana' | 'Laporan Selesai';

export interface SchoolProfile {
  namaMadrasah: string;
  jenjang: JenjangMadrasah;
  statusSekolah: StatusSekolah;
  nsm: string;
  npsn: string;
  akreditasi: AkreditasiSekolah;
  tahunAkreditasi: string;
  kurikulum: string;
  tahunBerdiri: string;
  skPendirian: string;
  skOperasional: string;
  yayasan: string;
  kepalaMadrasah: string;
  nipKepala: string;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  telepon: string;
  email: string;
  website: string;
  tahunAjaran: string;
  semester: 'Ganjil' | 'Genap';
  luasTanah: string;
  luasBangunan: string;
  jumlahRuangKelas: number;
  visi: string;
  misi: string[];
}

export interface Student {
  id: string;
  nisn: string;
  nis: string;
  nik?: string;
  nama: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: string;
  kelas: string;
  tahunMasuk: string;
  namaAyah?: string;
  namaIbu?: string;
  namaWali: string;
  teleponWali: string;
  alamat: string;
  status: StatusSiswa;
}

export interface Teacher {
  id: string;
  nipOrNuptk: string;
  nama: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: string;
  pendidikanTerakhir: string;
  jabatan: string;
  mataPelajaran: string;
  statusKepegawaian: StatusKepegawaian;
  sertifikasi: 'Sudah' | 'Belum';
  telepon: string;
  email: string;
  alamat: string;
  tahunMulaiTugas: string;
  status: StatusGuru;
}

export interface SuratMasuk {
  id: string;
  nomorAgenda: string;
  nomorSurat: string;
  tanggalSurat: string;
  tanggalDiterima: string;
  pengirim: string;
  perihal: string;
  kategori: string;
  sifat: SifatSurat;
  disposisi: string;
  status: StatusSuratMasuk;
  keterangan: string;
}

export interface SuratKeluar {
  id: string;
  nomorSurat: string;
  tanggalSurat: string;
  tujuan: string;
  perihal: string;
  kategori: string;
  lampiran?: string;
  isiSurat?: string;
  penandatangan: string;
  pengolah: string;
  status: StatusSuratKeluar;
  keterangan: string;
}

export interface DokumenKegiatan {
  id: string;
  namaKegiatan: string;
  tanggalKegiatan: string;
  tempat: string;
  penanggungJawab: string;
  kategori: string;
  peserta: string;
  ringkasan: string;
  status: StatusKegiatan;
  lampiranNama?: string;
  lampiranDataUrl?: string;
}

export interface ActivityPhotoSlot {
  id: string;
  imageDataUrl: string;
  fileName?: string;
  caption?: string;
  fitMode?: 'contain' | 'cover';
}

export interface ActivityPhotoPage {
  id: string;
  judulHalaman: string;
  tanggal?: string;
  slots: [ActivityPhotoSlot, ActivityPhotoSlot, ActivityPhotoSlot];
}

export type OrgLevel = 'komite' | 'pimpinan' | 'administrasi' | 'wakil' | 'pendidik';

export interface OrgMember {
  id: string;
  jabatan: string;
  nama: string;
  nipOrNuptk?: string;
  level: OrgLevel;
  atasan?: string;
  tugasPokok?: string;
  telepon?: string;
  urutan: number;
}

export interface MadrasahDatabase {
  school: SchoolProfile;
  students: Student[];
  teachers: Teacher[];
  incomingLetters: SuratMasuk[];
  outgoingLetters: SuratKeluar[];
  activityDocs: DokumenKegiatan[];
  activityPhotoPages?: ActivityPhotoPage[];
  orgStructure?: OrgMember[];
  updatedAt: string;
}
