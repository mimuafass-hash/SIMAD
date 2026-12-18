import {SchoolProfile, Student} from '../types/madrasah';
import {formatTanggalIndo} from '../utils/storage';

export type OutgoingLetterCategory =
  | 'Undangan'
  | 'Keterangan'
  | 'Tugas'
  | 'Permohonan'
  | 'Pemberitahuan'
  | 'Lainnya';

export interface LetterKeyValueRow {
  label: string;
  value: string;
}

export type LetterBodyBlock =
  | {type: 'paragraph'; text: string}
  | {type: 'kv'; rows: LetterKeyValueRow[]};

const KV_LINE_REGEX = /^(-?\s*[A-Za-z][A-Za-z0-9\s.,/()]{1,28}?)\s*:\s*(.+)$/;

export function parseLetterBodyBlocks(rawText: string): LetterBodyBlock[] {
  const lines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .split('\n');
  const blocks: LetterBodyBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    if (lines[i].trim() === '') {
      i++;
      continue;
    }

    const kvMatch = lines[i].match(KV_LINE_REGEX);
    const nextKvMatch = i + 1 < lines.length ? lines[i + 1].match(KV_LINE_REGEX) : null;

    if (kvMatch && nextKvMatch) {
      const rows: LetterKeyValueRow[] = [];
      while (i < lines.length) {
        const m = lines[i].match(KV_LINE_REGEX);
        if (!m) break;
        rows.push({label: m[1].trim(), value: m[2].trim()});
        i++;
      }
      blocks.push({type: 'kv', rows});
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length && lines[i].trim() !== '') {
      const m = lines[i].match(KV_LINE_REGEX);
      const nextM = i + 1 < lines.length ? lines[i + 1].match(KV_LINE_REGEX) : null;
      if (m && nextM) break;
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({type: 'paragraph', text: paraLines.join('\n')});
    }
  }

  return blocks;
}

export function serializeLetterBodyBlocks(blocks: LetterBodyBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === 'paragraph') {
        return block.text.trim();
      }
      const maxLabelLen = block.rows.reduce((max, r) => Math.max(max, r.label.length), 17);
      return block.rows
        .map((r) => `${r.label.padEnd(maxLabelLen, ' ')} : ${r.value}`)
        .join('\n');
    })
    .filter(Boolean)
    .join('\n\n');
}

export interface OutgoingLetterTemplate {
  kategori: OutgoingLetterCategory;
  label: string;
  kodeArsip: string;
  ringkasan: string;
  tujuanDefault: string;
  perihalDefault: string;
  lampiranDefault: string;
  pengolahDefault: string;
  keteranganDefault: string;
  buildIsiSurat: (school: SchoolProfile, student?: Student) => string;
}

export function formatStudentIdentityLines(student?: Student): string {
  if (!student) {
    return [
      'Nama Siswa        : [Nama Lengkap Siswa]',
      'NISN / NIS        : [Nomor NISN / NIS]',
      'NIK               : [16 Digit NIK Siswa]',
      'Tempat, Tgl Lahir : [Kabupaten, DD Bulan YYYY]',
      'Jenis Kelamin     : [Laki-laki / Perempuan]',
      'Kelas             : [Kelas I - VI]',
      'Status Keaktifan  : [Aktif / Lulus / Mutasi]',
      'Nama Ayah         : [Nama Ayah Kandung]',
      'Nama Ibu          : [Nama Ibu Kandung]',
      'Alamat            : [Alamat Lengkap Siswa]',
    ].join('\n');
  }

  const ttl = `${student.tempatLahir || '-'}, ${
    student.tanggalLahir ? formatTanggalIndo(student.tanggalLahir) : '-'
  }`;
  const jk = student.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan';
  const nisnText = student.nisn
    ? student.nis
      ? `${student.nisn} / ${student.nis}`
      : student.nisn
    : student.nis || '-';

  return [
    `Nama Siswa        : ${student.nama}`,
    `NISN / NIS        : ${nisnText}`,
    `NIK               : ${student.nik || '-'}`,
    `Tempat, Tgl Lahir : ${ttl}`,
    `Jenis Kelamin     : ${jk}`,
    `Kelas             : ${student.kelas || '-'}`,
    `Status Keaktifan  : ${student.status}`,
    `Nama Ayah         : ${student.namaAyah || student.namaWali || '-'}`,
    `Nama Ibu          : ${student.namaIbu || '-'}`,
    `Alamat            : ${student.alamat || '-'}`,
  ].join('\n');
}

export function buildKeteranganSiswaIsiSurat(school: SchoolProfile, student?: Student): string {
  const statusKalimat = student
    ? student.status === 'Aktif'
      ? `adalah benar-benar peserta didik berstatus Aktif pada ${school.namaMadrasah} Tahun Ajaran ${school.tahunAjaran} Semester ${school.semester} dan berkelakuan baik.`
      : student.status === 'Lulus'
        ? `adalah benar-benar peserta didik pada ${school.namaMadrasah} yang telah dinyatakan Lulus.`
        : `adalah benar-benar peserta didik yang tercatat pada ${school.namaMadrasah} dengan status Mutasi.`
    : `adalah benar-benar peserta didik aktif pada ${school.namaMadrasah} Tahun Ajaran ${school.tahunAjaran} Semester ${school.semester} dan berkelakuan baik.`;

  return `Yang bertanda tangan di bawah ini, Kepala ${school.namaMadrasah} Kecamatan ${school.kecamatan} Kabupaten ${school.kabupaten}, menerangkan dengan sesungguhnya bahwa:

${formatStudentIdentityLines(student)}

Yang bersangkutan ${statusKalimat}

Demikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.`;
}

export function buildStudentSyncPayload(
  kategori: string,
  school: SchoolProfile,
  student: Student,
  currentIsiSurat: string
): {tujuan?: string; perihal?: string; isiSurat: string} {
  if (kategori === 'Keterangan') {
    return {
      tujuan: `${student.nama} (Kelas ${student.kelas}) / Instansi Terkait`,
      perihal: `Surat Keterangan Siswa ${student.status} - ${student.nama}`,
      isiSurat: buildKeteranganSiswaIsiSurat(school, student),
    };
  }

  const identityBlock = `Data Peserta Didik:\n${formatStudentIdentityLines(student)}`;
  const markerRegex = /\n*\n?Data Peserta Didik:\n[\s\S]*?(?=\n\nDemikian|\n\nWassalamu|$)/;

  if (kategori === 'Undangan' || kategori === 'Pemberitahuan') {
    const baseText = currentIsiSurat.trim() || getTemplateByCategory(kategori).buildIsiSurat(school, student);
    const hasBlock = /Data Peserta Didik:/.test(baseText);
    const updatedText = hasBlock
      ? baseText.replace(markerRegex, `\n\n${identityBlock}`)
      : `${baseText.replace(/\n*(Demikian|Wassalamu)/, `\n\n${identityBlock}\n\n$1`)}`;

    return {
      tujuan: `Bapak/Ibu ${student.namaAyah || student.namaWali || 'Orang Tua/Wali'} (Wali dari ${student.nama} - Kelas ${student.kelas})`,
      isiSurat: updatedText,
    };
  }

  const baseText = currentIsiSurat.trim() || getTemplateByCategory(kategori).buildIsiSurat(school, student);
  const hasBlock = /Data Peserta Didik:/.test(baseText);
  const updatedText = hasBlock
    ? baseText.replace(markerRegex, `\n\n${identityBlock}`)
    : `${baseText}\n\n${identityBlock}`;

  return {
    isiSurat: updatedText,
  };
}

export const OUTGOING_LETTER_TEMPLATES: OutgoingLetterTemplate[] = [
  {
    kategori: 'Undangan',
    label: 'Surat Undangan',
    kodeArsip: 'UND',
    ringkasan: 'Undangan rapat wali murid, komite, atau kegiatan madrasah.',
    tujuanDefault: 'Bapak/Ibu Orang Tua/Wali Murid Kelas I - VI',
    perihalDefault: 'Undangan Rapat Koordinasi dan Sosialisasi Program Madrasah',
    lampiranDefault: '-',
    pengolahDefault: 'Tata Usaha',
    keteranganDefault: 'Template undangan resmi siap edit.',
    buildIsiSurat: (school) =>
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Dengan memohon rahmat dan ridho Allah SWT, kami mengharap kehadiran Bapak/Ibu dalam acara yang insyaAllah akan dilaksanakan pada:

Hari / Tanggal : [Senin, ... Desember ${new Date().getFullYear()}]
Waktu          : [08.00 WIB - Selesai]
Tempat         : Aula ${school.namaMadrasah}
Acara          : [Rapat Koordinasi Program Madrasah Tahun Ajaran ${school.tahunAjaran}]

Mengingat pentingnya acara tersebut, dimohon Bapak/Ibu hadir tepat pada waktunya.

Demikian surat undangan ini kami sampaikan. Atas perhatian dan kehadirannya, kami ucapkan terima kasih.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`,
  },
  {
    kategori: 'Keterangan',
    label: 'Surat Keterangan',
    kodeArsip: 'KET',
    ringkasan: 'Keterangan siswa aktif, kelakuan baik, atau sinkron data siswa.',
    tujuanDefault: 'Yang Bersangkutan / Instansi Tujuan',
    perihalDefault: 'Surat Keterangan Siswa Aktif Madrasah',
    lampiranDefault: '-',
    pengolahDefault: 'Tata Usaha / Kesiswaan',
    keteranganDefault: 'Template surat keterangan tersinkron dengan database siswa.',
    buildIsiSurat: (school, student) => buildKeteranganSiswaIsiSurat(school, student),
  },
  {
    kategori: 'Tugas',
    label: 'Surat Tugas',
    kodeArsip: 'ST',
    ringkasan: 'Penugasan guru/operator mengikuti bimtek, diklat, atau lomba.',
    tujuanDefault: '[Nama Guru / Pegawai yang Ditugaskan]',
    perihalDefault: 'Surat Tugas Mengikuti Kegiatan Dinas / Pelatihan',
    lampiranDefault: '-',
    pengolahDefault: 'Tata Usaha',
    keteranganDefault: 'Template surat tugas guru dan tenaga kependidikan.',
    buildIsiSurat: (school) =>
      `Yang bertanda tangan di bawah ini, Kepala ${school.namaMadrasah}, menugaskan kepada:

Nama Lengkap  : [Nama Guru / Tenaga Kependidikan]
NIP / NUPTK   : [Nomor NIP / NUPTK]
Jabatan       : [Guru Kelas / Guru Mapel / Operator Madrasah]
Unit Kerja    : ${school.namaMadrasah}

Untuk melaksanakan tugas mengikuti kegiatan:
Nama Kegiatan : [Bimbingan Teknis / Rapat Koordinasi / Pendampingan Lomba]
Hari / Tgl    : [Hari, DD Bulan YYYY]
Waktu         : [08.00 WIB - Selesai]
Tempat        : [Lokasi Pelaksanaan Kegiatan]

Setelah selesai melaksanakan tugas, yang bersangkutan diharapkan menyampaikan laporan hasil kegiatan kepada Kepala Madrasah.

Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.`,
  },
  {
    kategori: 'Permohonan',
    label: 'Surat Permohonan',
    kodeArsip: 'PMH',
    ringkasan: 'Permohonan bantuan, izin kegiatan, narasumber, atau sarpras.',
    tujuanDefault: '[Pimpinan Instansi / Ketua Yayasan / Kepala Kankemenag]',
    perihalDefault: 'Permohonan [Bantuan Sarana Prasarana / Izin Kegiatan]',
    lampiranDefault: '1 (satu) berkas',
    pengolahDefault: 'Waka Sarpras & TU',
    keteranganDefault: 'Template surat permohonan resmi.',
    buildIsiSurat: (school) =>
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Salam silaturahim kami sampaikan, semoga Bapak/Ibu senantiasa dalam lindungan Allah SWT serta sukses dalam menjalankan aktivitas sehari-hari.

Sehubungan dengan upaya peningkatan mutu layanan pendidikan di ${school.namaMadrasah} Tahun Ajaran ${school.tahunAjaran}, bersama ini kami mengajukan permohonan:
- Jenis Permohonan : [Bantuan Sarana Prasarana / Izin Pelaksanaan Kegiatan / Pengiriman Narasumber]
- Keperluan        : [Uraikan maksud dan tujuan permohonan secara singkat]
- Rencana Waktu    : [Tanggal / Bulan Pelaksanaan]

Sebagai bahan pertimbangan, bersama surat ini kami lampirkan rincian pendukung yang diperlukan.

Demikian surat permohonan ini kami sampaikan. Atas perhatian, dukungan, dan perkenan Bapak/Ibu, kami ucapkan terima kasih.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`,
  },
  {
    kategori: 'Pemberitahuan',
    label: 'Surat Pemberitahuan',
    kodeArsip: 'PBT',
    ringkasan: 'Edaran jadwal ujian, libur madrasah, atau pembagian rapor.',
    tujuanDefault: 'Seluruh Bapak/Ibu Orang Tua/Wali Murid Kelas I - VI',
    perihalDefault: 'Pemberitahuan Jadwal Kegiatan Akademik Madrasah',
    lampiranDefault: '-',
    pengolahDefault: 'Waka Kurikulum & TU',
    keteranganDefault: 'Template surat pemberitahuan wali murid.',
    buildIsiSurat: (school) =>
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Dengan hormat, sehubungan dengan agenda akademik ${school.namaMadrasah} Semester ${school.semester} Tahun Ajaran ${school.tahunAjaran}, bersama ini kami sampaikan pemberitahuan kepada seluruh Bapak/Ibu Orang Tua/Wali Murid sebagai berikut:

1. Pelaksanaan kegiatan [Penilaian Akhir Semester / Pembagian Rapor / Libur Awal Ramadhan] dimulai pada tanggal [DD Bulan YYYY].
2. Jam masuk peserta didik selama kegiatan berlangsung pukul [07.00 WIB s.d. 11.00 WIB].
3. Dimohon kepada Bapak/Ibu Wali Murid untuk memantau kehadiran, kedisiplinan, dan persiapan belajar putra-putrinya di rumah.

Demikian pemberitahuan ini kami sampaikan untuk menjadi maklum dan perhatian bersama.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`,
  },
  {
    kategori: 'Lainnya',
    label: 'Surat Umum / Lainnya',
    kodeArsip: 'UMM',
    ringkasan: 'Format dasar surat resmi madrasah untuk keperluan umum lainnya.',
    tujuanDefault: '[Nama Penerima / Pihak Terkait]',
    perihalDefault: '[Perihal Surat Resmi Madrasah]',
    lampiranDefault: '-',
    pengolahDefault: 'Tata Usaha',
    keteranganDefault: 'Template dasar surat resmi madrasah.',
    buildIsiSurat: (school) =>
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Dengan hormat, bersama surat ini kami dari ${school.namaMadrasah} menyampaikan hal sebagai berikut:

[Tuliskan isi pokok surat secara jelas, singkat, dan resmi pada bagian ini.]

Demikian surat ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami sampaikan terima kasih.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`,
  },
];

export function getTemplateByCategory(kategori: string): OutgoingLetterTemplate {
  return (
    OUTGOING_LETTER_TEMPLATES.find((t) => t.kategori === kategori) ||
    OUTGOING_LETTER_TEMPLATES[OUTGOING_LETTER_TEMPLATES.length - 1]
  );
}

export function buildNomorSuratByCategory(
  indexNumber: number,
  kategori: string,
  tanggalSurat: string
): string {
  const tpl = getTemplateByCategory(kategori);
  const dateObj = tanggalSurat ? new Date(tanggalSurat) : new Date();
  const monthIdx = Number.isNaN(dateObj.getTime()) ? new Date().getMonth() : dateObj.getMonth();
  const year = Number.isNaN(dateObj.getTime()) ? new Date().getFullYear() : dateObj.getFullYear();
  const romanMonths = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const seq = String(indexNumber).padStart(3, '0');
  return `${seq}/MIS-MU/${tpl.kodeArsip}/${romanMonths[monthIdx]}/${year}`;
}
