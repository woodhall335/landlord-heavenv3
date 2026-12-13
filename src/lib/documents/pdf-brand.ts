import { PDFHexString, PDFName, rgb, type PDFDocument, type PDFFont, type PDFImage, type PDFPage } from 'pdf-lib';

// Match the HTML print palette for documents drawn directly with pdf-lib.
function pdfColor(hex: number) {
  return rgb(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
}

export const pdfBrand = {
  ink: pdfColor(0x20172f),
  deep: pdfColor(0x26113f),
  purple: pdfColor(0x7c3aed),
  muted: pdfColor(0x615a76),
  soft: pdfColor(0xf6f2fa),
  paper: pdfColor(0xfaf8fc),
  border: pdfColor(0xe2d8eb),
  borderStrong: pdfColor(0xcbb6de),
  amberSoft: pdfColor(0xfff1d4),
  amber: pdfColor(0xc87010),
  white: pdfColor(0xffffff),
};

// Match the A4 masthead and footer in brand.css for programmatically drawn PDFs.
export const pdfBrandLayout = {
  margin: 48.2,
  top: 45.4,
  bottom: 54,
  titleSize: 27,
  sectionSize: 12,
  bodySize: 10.5,
  bodyLeading: 15,
};

export function drawPdfBrandMasthead(page: PDFPage, bold: PDFFont, logo: PDFImage | null): number {
  const { width, height } = page.getSize();
  const { margin, top } = pdfBrandLayout;
  const logoTop = height - top;
  if (logo) {
    const size = logo.scaleToFit(132, 25);
    page.drawImage(logo, { x: margin, y: logoTop - (25 + size.height) / 2, ...size });
  } else {
    page.drawText('Landlord Heaven', { x: margin, y: logoTop - 17, font: bold, size: 10, color: pdfBrand.deep });
  }
  const rule = logoTop - 32;
  page.drawLine({
    start: { x: margin, y: rule },
    end: { x: width - margin, y: rule },
    thickness: .6,
    color: pdfBrand.borderStrong,
  });
  page.drawLine({ start: { x: margin, y: rule }, end: { x: margin + 32, y: rule }, thickness: 2, color: pdfBrand.purple });
  return rule - 18;
}

export function drawPdfBrandFooter(page: PDFPage, font: PDFFont, index: number, total: number, label = 'Landlord Heaven'): void {
  const { width } = page.getSize();
  const { margin } = pdfBrandLayout;
  const counter = `Page ${index} of ${total}`;
  page.drawLine({
    start: { x: margin, y: pdfBrandLayout.bottom },
    end: { x: width - margin, y: pdfBrandLayout.bottom },
    thickness: .5,
    color: pdfBrand.border,
  });
  const style = { y: 38, font, size: 8, color: pdfBrand.muted };
  page.drawText(label, { ...style, x: margin });
  page.drawText(counter, { ...style, x: width - margin - font.widthOfTextAtSize(counter, style.size) });
}

export function addPdfSectionBookmarks(
  pdf: PDFDocument,
  sections: readonly { title: string; page: PDFPage; y?: number }[],
): void {
  if (sections.length === 0) return;
  const { context } = pdf;
  const root = context.nextRef();
  const references = sections.map(() => context.nextRef());
  sections.forEach(({ title, page, y }, index) => {
    context.assign(references[index], context.obj({
      Title: PDFHexString.fromText(title),
      Parent: root,
      Dest: y === undefined
        ? [page.ref, PDFName.of('Fit')]
        : [page.ref, PDFName.of('XYZ'), null, Math.min(page.getHeight(), y + 18), null],
      ...(index > 0 ? { Prev: references[index - 1] } : {}),
      ...(index < references.length - 1 ? { Next: references[index + 1] } : {}),
    }));
  });
  context.assign(root, context.obj({
    Type: PDFName.of('Outlines'),
    First: references[0],
    Last: references[references.length - 1],
    Count: references.length,
  }));
  pdf.catalog.set(PDFName.of('Outlines'), root);
}
