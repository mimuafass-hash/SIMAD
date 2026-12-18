import {jsPDF} from 'jspdf';
import {getTemplateByCategory, parseLetterBodyBlocks} from '../data/letterTemplates';
import {SchoolProfile, SuratKeluar} from '../types/madrasah';
import {formatTanggalIndo} from './storage';

export const KOP_SURAT_IMAGE_PATH =
  '/assets/aistudio/Gemini_Generated_Image_068dede7202604b5_7960afd5.jpg';

export type KopMode = 'image' | 'text';
export type LetterSpacingPreset = 'rapat' | 'standar' | 'lega';

export interface LetterSpacingConfig {
  id: LetterSpacingPreset;
  label: string;
  shortLabel: string;
  lineHeightCss: number;
  paragraphGapPx: number;
  kvRowGapPx: number;
  sectionGapPx: number;
  signatureGapPx: number;
  pdfLineHeightMm: number;
  pdfParaGapMm: number;
  docLineHeight: number;
  docParaGapPt: number;
}

export const LETTER_SPACING_CONFIGS: Record<LetterSpacingPreset, LetterSpacingConfig> = {
  rapat: {
    id: 'rapat',
    label: 'Rapat (1.15)',
    shortLabel: '1.15',
    lineHeightCss: 1.2,
    paragraphGapPx: 8,
    kvRowGapPx: 2,
    sectionGapPx: 12,
    signatureGapPx: 22,
    pdfLineHeightMm: 5.3,
    pdfParaGapMm: 2.8,
    docLineHeight: 1.2,
    docParaGapPt: 6.5,
  },
  standar: {
    id: 'standar',
    label: 'Standar A4 (1.35)',
    shortLabel: '1.35',
    lineHeightCss: 1.38,
    paragraphGapPx: 11,
    kvRowGapPx: 4,
    sectionGapPx: 16,
    signatureGapPx: 28,
    pdfLineHeightMm: 6.2,
    pdfParaGapMm: 3.8,
    docLineHeight: 1.38,
    docParaGapPt: 9,
  },
  lega: {
    id: 'lega',
    label: 'Lega (1.55)',
    shortLabel: '1.55',
    lineHeightCss: 1.58,
    paragraphGapPx: 14,
    kvRowGapPx: 6,
    sectionGapPx: 20,
    signatureGapPx: 34,
    pdfLineHeightMm: 7.1,
    pdfParaGapMm: 4.8,
    docLineHeight: 1.55,
    docParaGapPt: 11.5,
  },
};

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchImageDataUrl(
  src: string
): Promise<{dataUrl: string; width: number; height: number} | null> {
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
    if (!dataUrl) return null;
    const dims = await new Promise<{width: number; height: number}>((resolve) => {
      const img = new Image();
      img.onload = () =>
        resolve({width: img.naturalWidth || 1600, height: img.naturalHeight || 400});
      img.onerror = () => resolve({width: 1600, height: 400});
      img.src = dataUrl;
    });
    return {dataUrl, ...dims};
  } catch {
    return null;
  }
}

export async function exportLetterToPdf(
  letter: Omit<SuratKeluar, 'id'> & {id?: string},
  school: SchoolProfile,
  kopMode: KopMode = 'image',
  spacingPreset: LetterSpacingPreset = 'standar'
): Promise<void> {
  const sp = LETTER_SPACING_CONFIGS[spacingPreset] || LETTER_SPACING_CONFIGS.standar;
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 18;
  const contentWidth = pageWidth - marginX * 2;
  let y = 14;

  if (kopMode === 'image') {
    const kopAsset = await fetchImageDataUrl(KOP_SURAT_IMAGE_PATH);
    if (kopAsset) {
      const imgWidth = contentWidth;
      const imgHeight = (kopAsset.height / kopAsset.width) * imgWidth;
      doc.addImage(kopAsset.dataUrl, 'JPEG', marginX, 12, imgWidth, imgHeight);
      y = 12 + imgHeight + 6;
    } else {
      y = drawTextKop(doc, school, pageWidth, marginX, y);
    }
  } else {
    y = drawTextKop(doc, school, pageWidth, marginX, y);
  }

  doc.setFont('times', 'normal');
  doc.setFontSize(13);

  const metaRows: Array<[string, string]> = [
    ['Nomor', letter.nomorSurat || '-'],
    ['Lampiran', letter.lampiran || '-'],
    ['Perihal', letter.perihal || '-'],
  ];

  metaRows.forEach(([label, val], index) => {
    doc.setFont('times', 'normal');
    doc.text(label, marginX, y);
    doc.text(':', marginX + 25, y);
    if (index === 2) {
      doc.setFont('times', 'bold');
      const wrapped = doc.splitTextToSize(val, contentWidth - 29);
      doc.text(wrapped, marginX + 29, y);
      y += wrapped.length * sp.pdfLineHeightMm;
    } else {
      doc.text(val, marginX + 29, y);
      y += sp.pdfLineHeightMm;
    }
  });

  y += 4.5;
  doc.setFont('times', 'normal');
  doc.text('Kepada Yth.', marginX, y);
  y += sp.pdfLineHeightMm;
  doc.setFont('times', 'bold');
  const tujuanLines = doc.splitTextToSize(letter.tujuan || '-', contentWidth);
  doc.text(tujuanLines, marginX, y);
  y += tujuanLines.length * sp.pdfLineHeightMm;
  doc.setFont('times', 'normal');
  doc.text('Di Tempat', marginX, y);
  y += 7;

  const rawBody = letter.isiSurat || getTemplateByCategory(letter.kategori).buildIsiSurat(school);
  const bodyBlocks = parseLetterBodyBlocks(rawBody);
  const lineHeight = sp.pdfLineHeightMm;

  for (const block of bodyBlocks) {
    if (block.type === 'paragraph') {
      const paraLines = block.text.split('\n');
      for (const line of paraLines) {
        if (line.trim() === '') {
          y += sp.pdfParaGapMm * 0.7;
          continue;
        }
        const wrappedLines = doc.splitTextToSize(line, contentWidth);
        for (const wLine of wrappedLines) {
          if (y > pageHeight - 34) {
            doc.addPage('a4', 'portrait');
            y = 18;
          }
          doc.text(wLine, marginX, y);
          y += lineHeight;
        }
      }
      y += sp.pdfParaGapMm;
    } else {
      const labelX = marginX + 5;
      const colonX = marginX + 50;
      const valX = marginX + 54;
      const valWidth = contentWidth - 54;
      for (const row of block.rows) {
        const wrappedVal = doc.splitTextToSize(row.value || '-', valWidth);
        if (y + wrappedVal.length * lineHeight > pageHeight - 32) {
          doc.addPage('a4', 'portrait');
          y = 18;
        }
        doc.text(row.label, labelX, y);
        doc.text(':', colonX, y);
        doc.text(wrappedVal, valX, y);
        y += wrappedVal.length * lineHeight;
      }
      y += sp.pdfParaGapMm + 0.5;
    }
  }

  if (y > pageHeight - 48) {
    doc.addPage('a4', 'portrait');
    y = 20;
  } else {
    y += 7;
  }

  const sigX = 118;
  const tglText = formatTanggalIndo(letter.tanggalSurat);
  doc.setFont('times', 'normal');
  doc.text(`${school.kecamatan || 'Gapura'}, ${tglText}`, sigX, y);
  y += lineHeight;
  doc.text('Kepala Madrasah,', sigX, y);
  y += 20;

  const signerName = letter.penandatangan || school.kepalaMadrasah || '-';
  doc.setFont('times', 'bold');
  doc.text(signerName, sigX, y);
  const nameWidth = doc.getTextWidth(signerName);
  doc.setLineWidth(0.3);
  doc.line(sigX, y + 0.8, sigX + nameWidth, y + 0.8);
  y += 5.5;
  doc.setFont('times', 'normal');
  doc.setFontSize(11.5);
  doc.text(`NIP. ${school.nipKepala || '-'}`, sigX, y);

  const slug = (letter.perihal || letter.kategori || 'surat-keluar')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 42);
  doc.save(`surat-${slug}.pdf`);
}

function drawTextKop(
  doc: jsPDF,
  school: SchoolProfile,
  pageWidth: number,
  marginX: number,
  startY: number
): number {
  let y = startY;
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.text((school.yayasan || 'YAYASAN MAMBAUL ULUM').toUpperCase(), pageWidth / 2, y, {
    align: 'center',
  });
  y += 5.5;
  doc.setFontSize(15);
  doc.text((school.namaMadrasah || 'MIS MAMBAUL ULUM GAPURA').toUpperCase(), pageWidth / 2, y, {
    align: 'center',
  });
  y += 5;
  doc.setFont('times', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `NSM: ${school.nsm} · NPSN: ${school.npsn} · Akreditasi: ${school.akreditasi}`,
    pageWidth / 2,
    y,
    {align: 'center'}
  );
  y += 4.2;
  doc.text(
    `${school.alamat}, Kec. ${school.kecamatan}, ${school.kabupaten} ${school.kodePos} · Email: ${school.email}`,
    pageWidth / 2,
    y,
    {align: 'center'}
  );
  y += 3.2;
  doc.setLineWidth(0.8);
  doc.line(marginX, y, pageWidth - marginX, y);
  doc.setLineWidth(0.25);
  doc.line(marginX, y + 1.1, pageWidth - marginX, y + 1.1);
  return y + 6.5;
}

export async function exportLetterToDoc(
  letter: Omit<SuratKeluar, 'id'> & {id?: string},
  school: SchoolProfile,
  kopMode: KopMode = 'image',
  spacingPreset: LetterSpacingPreset = 'standar'
): Promise<void> {
  const sp = LETTER_SPACING_CONFIGS[spacingPreset] || LETTER_SPACING_CONFIGS.standar;
  const rawBody = letter.isiSurat || getTemplateByCategory(letter.kategori).buildIsiSurat(school);
  const safeIsi = parseLetterBodyBlocks(rawBody)
    .map((block) => {
      if (block.type === 'paragraph') {
        return `<p style="margin:0 0 ${sp.docParaGapPt}pt 0;line-height:${sp.docLineHeight};text-align:justify;">${escapeHtml(block.text).replace(/\n/g, '<br/>')}</p>`;
      }
      const rowsHtml = block.rows
        .map(
          (r) =>
            `<tr><td width="170" style="padding:1.5pt 4pt 1.5pt 14pt;vertical-align:top;line-height:${sp.docLineHeight};">${escapeHtml(r.label)}</td><td width="14" style="padding:1.5pt 4pt;vertical-align:top;text-align:center;line-height:${sp.docLineHeight};">:</td><td style="padding:1.5pt 4pt;vertical-align:top;line-height:${sp.docLineHeight};">${escapeHtml(r.value || '-')}</td></tr>`
        )
        .join('');
      return `<table style="width:100%;border-collapse:collapse;margin:4pt 0 ${sp.docParaGapPt}pt 0;font-size:13pt;">${rowsHtml}</table>`;
    })
    .join('');

  let kopHtml = '';
  if (kopMode === 'image') {
    const kopAsset = await fetchImageDataUrl(KOP_SURAT_IMAGE_PATH);
    if (kopAsset) {
      kopHtml = `<div style="margin-bottom:12pt;text-align:center;"><img src="${kopAsset.dataUrl}" alt="Kop Surat" style="width:100%;max-width:650px;height:auto;" /></div>`;
    }
  }

  if (!kopHtml) {
    kopHtml = `<div class="kop">
      <h2>${escapeHtml(school.yayasan || 'YAYASAN MAMBAUL ULUM')}</h2>
      <h1>${escapeHtml(school.namaMadrasah)}</h1>
      <p>NSM: ${escapeHtml(school.nsm)} &middot; NPSN: ${escapeHtml(school.npsn)} &middot; Akreditasi: ${escapeHtml(school.akreditasi)}</p>
      <p>${escapeHtml(school.alamat)}, Kec. ${escapeHtml(school.kecamatan)}, ${escapeHtml(school.kabupaten)} ${escapeHtml(school.kodePos)} &middot; Telp. ${escapeHtml(school.telepon)}</p>
    </div>`;
  }

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(letter.perihal)}</title>
<style>
  @page WordSection1 { size: 21cm 29.7cm; margin: 1.4cm 1.8cm 1.4cm 1.8cm; mso-header-margin: 0.8cm; mso-footer-margin: 0.8cm; }
  div.WordSection1 { page: WordSection1; }
  body { font-family: Cambria, "Times New Roman", Times, serif; font-size: 13pt; line-height: ${sp.docLineHeight}; color: #000; }
  .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 8pt; margin-bottom: 14pt; }
  .kop h2 { margin: 0; font-size: 13pt; text-transform: uppercase; letter-spacing: 0.5px; }
  .kop h1 { margin: 2pt 0; font-size: 16pt; text-transform: uppercase; }
  .kop p { margin: 2pt 0 0; font-size: 10pt; }
  .meta { width: 100%; margin-bottom: 12pt; border-collapse: collapse; font-size: 13pt; }
  .meta td { padding: 1.5pt 4pt; vertical-align: top; line-height: ${sp.docLineHeight}; }
  .ttd { margin-top: 22pt; width: 260px; margin-left: auto; line-height: ${sp.docLineHeight}; font-size: 13pt; }
</style>
</head>
<body>
<div class="WordSection1">
  ${kopHtml}
  <table class="meta">
    <tr><td width="96">Nomor</td><td width="14">:</td><td>${escapeHtml(letter.nomorSurat)}</td></tr>
    <tr><td>Lampiran</td><td>:</td><td>${escapeHtml(letter.lampiran || '-')}</td></tr>
    <tr><td>Perihal</td><td>:</td><td><strong>${escapeHtml(letter.perihal)}</strong></td></tr>
  </table>
  <p style="margin:0 0 10pt 0;line-height:${sp.docLineHeight};">Kepada Yth.<br/><strong>${escapeHtml(letter.tujuan)}</strong><br/>Di Tempat</p>
  <div style="margin-top:8pt;">${safeIsi}</div>
  <div class="ttd">
    <p style="margin:0;">${escapeHtml(school.kecamatan || 'Gapura')}, ${escapeHtml(formatTanggalIndo(letter.tanggalSurat))}<br/>Kepala Madrasah,</p>
    <br/><br/><br/>
    <p style="margin:0;"><strong><u>${escapeHtml(letter.penandatangan || school.kepalaMadrasah)}</u></strong><br/>NIP. ${escapeHtml(school.nipKepala || '-')}</p>
  </div>
</div>
</body>
</html>`;

  const blob = new Blob(['\uFEFF', html], {type: 'application/msword;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = (letter.perihal || letter.kategori || 'surat-keluar')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 42);
  link.href = url;
  link.download = `surat-${slug}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
