import { PDFDocument, StandardFonts, type PDFImage } from 'pdf-lib';
import { drawPdfBrandFooter, drawPdfBrandMasthead, pdfBrand, pdfBrandLayout } from './pdf-brand';
import { toWinAnsiSafeText } from './pdf-safe-text';

type ToolPdfSection = {
  heading?: string;
  paragraphs: string[];
} | {
  heading: string;
  table: { columns: { label: string; numeric?: boolean }[]; rows: string[][] };
};

export async function createBrandedToolPdf(
  title: string,
  sections: ToolPdfSection[],
  logoBytes?: ArrayBuffer,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const display = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const { margin, top, bottom, titleSize, sectionSize, bodySize, bodyLeading } = pdfBrandLayout;
  const [width, height] = [595.28, 841.89];
  const contentWidth = width - margin * 2;
  let logo: PDFImage | null = null;
  try {
    if (!logoBytes && typeof window !== 'undefined') {
      const response = await fetch('/images/logo.png');
      if (response.ok) logoBytes = await response.arrayBuffer();
    }
    if (logoBytes) logo = await pdf.embedPng(logoBytes);
  } catch {
    // The masthead includes a text fallback if the logo is unavailable.
  }

  let page = pdf.addPage([width, height]);
  let cursor = drawPdfBrandMasthead(page, bold, logo) - titleSize * .84;
  page.drawText(title, { x: margin, y: cursor, font: display, size: titleSize, color: pdfBrand.deep });
  cursor -= 25;

  function reserveSpace(required: number) {
    if (cursor - required >= bottom) return false;
    page = pdf.addPage([width, height]);
    cursor = height - top;
    return true;
  }

  for (const section of sections) {
    const { heading } = section;
    if (heading) {
      reserveSpace(24 + bodyLeading * 2);
      page.drawText(heading, { x: margin, y: cursor, font: bold, size: sectionSize, color: pdfBrand.deep });
      cursor -= 5;
      page.drawLine({
        start: { x: margin, y: cursor }, end: { x: width - margin, y: cursor },
        thickness: .6, color: pdfBrand.border,
      });
      cursor -= 14;
    }

    if ('table' in section) {
      const { columns, rows } = section.table;
      const columnWidth = contentWidth / columns.length;
      const drawCell = (value: string, index: number, isHeading = false) => {
        const text = toWinAnsiSafeText(value);
        const numeric = columns[index].numeric;
        const emphasised = isHeading || (numeric && index === columns.length - 1);
        const font = emphasised ? bold : regular;
        const size = isHeading ? 9 : Math.min(10, bodySize);
        const left = margin + index * columnWidth + 7;
        const right = margin + (index + 1) * columnWidth - 7;
        const textWidth = font.widthOfTextAtSize(text, size);
        const fittedSize = textWidth > right - left ? size * (right - left) / textWidth : size;
        const x = numeric ? right - font.widthOfTextAtSize(text, fittedSize) : left;
        page.drawText(text, { x, y: cursor, font, size: fittedSize, color: emphasised ? pdfBrand.deep : pdfBrand.ink });
      };
      const drawHeader = () => {
        page.drawRectangle({ x: margin, y: cursor - 8, width: contentWidth, height: 23, color: pdfBrand.soft });
        columns.forEach(({ label }, index) => drawCell(label, index, true));
        cursor -= 22;
      };
      drawHeader();
      for (const row of rows) {
        if (reserveSpace(21)) {
          cursor -= 15;
          drawHeader();
        }
        row.forEach((value, index) => drawCell(value, index));
        page.drawLine({
          start: { x: margin, y: cursor - 6 }, end: { x: width - margin, y: cursor - 6 },
          thickness: .45, color: pdfBrand.border,
        });
        cursor -= 21;
      }
      cursor -= 6;
      continue;
    }

    for (const paragraph of section.paragraphs) {
      const text = toWinAnsiSafeText(paragraph);
      const lines = text.split('\n').flatMap((segment) => {
        const wrapped: string[] = [];
        let line = '';
        for (const word of segment.split(/\s+/)) {
          const next = line ? line + ' ' + word : word;
          if (regular.widthOfTextAtSize(next, bodySize) <= contentWidth) {
            line = next;
            continue;
          }
          if (line) wrapped.push(line);
          line = '';
          for (const character of word) {
            if (regular.widthOfTextAtSize(line + character, bodySize) > contentWidth) {
              wrapped.push(line);
              line = '';
            }
            line += character;
          }
        }
        return [...wrapped, line];
      });

      reserveSpace(Math.min(2, lines.length) * bodyLeading);
      for (const line of lines) {
        reserveSpace(bodyLeading);
        page.drawText(line, { x: margin, y: cursor, font: regular, size: bodySize, color: pdfBrand.ink });
        cursor -= bodyLeading;
      }
      cursor -= 3;
    }
    cursor -= 6;
  }

  const pages = pdf.getPages();
  pages.forEach((item, index) => drawPdfBrandFooter(item, regular, index + 1, pages.length));
  return pdf.save();
}
