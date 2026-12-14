import { layoutMultilineText, PDFDocument, PDFFont, StandardFonts } from 'pdf-lib';
import { toWinAnsiFormFieldText } from './pdf-safe-text';

const CONTINUATION_FONT_SIZE = 11;
const CONTINUATION_MARGIN = 50;

function wrapContinuationText(text: string, font: PDFFont, width: number): string[] {
  const measure = (line: string) => font.widthOfTextAtSize(line, CONTINUATION_FONT_SIZE);

  return text.replace(/\r\n?/g, '\n').split('\n').flatMap((paragraph) => {
    const lines: string[] = [];
    let line = '';
    for (const word of paragraph.match(/\S+/g) ?? []) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= width) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = word;
      if (measure(word) <= width) continue;

      // Long references or URLs still need to fit on the printed page.
      line = '';
      for (const character of word) {
        if (measure(line + character) > width) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    return [...lines, line];
  });
}

export async function fillN119Narrative(
  pdf: PDFDocument,
  fieldName: string,
  question: '4(b)' | '7',
  value: string,
  caseDetails: { landlord_full_name: string; tenant_full_name: string; claim_number?: string },
): Promise<void> {
  const text = toWinAnsiFormFieldText(value);
  if (!text.trim()) return;

  const form = pdf.getForm();
  const field = form.getTextField(fieldName);
  const font = form.getDefaultFont();
  const widgets = field.acroField.getWidgets();
  const fits = field.isMultiline() && widgets.length > 0 && widgets.every((widget) => {
    const rectangle = widget.getRectangle();
    const padding = (widget.getBorderStyle()?.getWidth() ?? 0) + 1;
    const defaultAppearance = widget.getDefaultAppearance() ?? field.acroField.getDefaultAppearance();
    const fontSize = Number(defaultAppearance?.match(/(\d*\.?\d+)\s+Tf\b/)?.[1]) || 10;
    const width = rectangle.width - 2 * padding;
    const height = rectangle.height - 2 * padding;
    const descender = font.heightAtSize(fontSize) - font.heightAtSize(fontSize, { descender: false });
    const lineHeight = font.heightAtSize(fontSize) * 1.2;
    const maxLines = Math.floor((height - descender) / lineHeight);
    // Reject clearly oversized prose before the field layout repeatedly measures it.
    if (font.widthOfTextAtSize(text.replace(/\s/g, ''), fontSize) > width * maxLines) return false;
    const { lines } = layoutMultilineText(text, {
      alignment: field.getAlignment(),
      font,
      fontSize,
      bounds: { x: 0, y: 0, width, height },
    });
    return lines.every((line) => line.y >= descender && line.width <= width);
  });

  if (fits) {
    field.setText(text);
    return;
  }

  field.setText(`See the attached N119 continuation for question ${question}.`);

  const { width, height } = pdf.getPage(0).getSize();
  const bodyWidth = width - 2 * CONTINUATION_MARGIN;
  const bodyTop = height - 155;
  const bodyHeight = bodyTop - CONTINUATION_MARGIN;
  const lineHeight = font.heightAtSize(CONTINUATION_FONT_SIZE) * 1.2;
  const linesPerPage = Math.floor((bodyHeight - 5) / lineHeight);
  const lines = wrapContinuationText(text, font, bodyWidth - 4);
  const pageCount = Math.ceil(lines.length / linesPerPage);
  const titleFont = await pdf.embedFont(StandardFonts.HelveticaBold);
  const parties = toWinAnsiFormFieldText(
    `${caseDetails.landlord_full_name} v ${caseDetails.tenant_full_name}`,
  );
  const partyLines = wrapContinuationText(parties, font, bodyWidth);
  const claimNumber = caseDetails.claim_number
    ? toWinAnsiFormFieldText(`Claim number: ${caseDetails.claim_number}`)
    : 'Claim number: ____________________';
  const sectionTitle = question === '4(b)' ? 'Reasons for possession' : 'Defendant’s circumstances';

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const page = pdf.addPage([width, height]);
    const x = CONTINUATION_MARGIN;
    page.drawText('N119 Continuation Sheet', { x, y: height - 60, font: titleFont, size: 17 });
    page.drawText(claimNumber, { x, y: height - 81, font, size: CONTINUATION_FONT_SIZE });
    page.drawText(partyLines.slice(0, 2).join('\n'), {
      x, y: height - 98, font, size: CONTINUATION_FONT_SIZE, lineHeight: 13,
    });
    page.drawText(`Question ${question} - ${sectionTitle}`, {
      x, y: bodyTop + 12, font: titleFont, size: 12,
    });
    page.drawText(`Question ${question} continuation, page ${pageIndex + 1} of ${pageCount}`, {
      x, y: 31, font, size: 9,
    });

    const continuation = form.createTextField(`N119 continuation ${question} page ${pageIndex + 1}`);
    continuation.enableMultiline();
    const firstLine = pageIndex * linesPerPage;
    continuation.setText(lines.slice(firstLine, firstLine + linesPerPage).join('\n'));
    continuation.addToPage(page, {
      x,
      y: CONTINUATION_MARGIN,
      width: bodyWidth,
      height: bodyHeight,
      borderWidth: 0,
      font,
    });
    continuation.setFontSize(CONTINUATION_FONT_SIZE);
    continuation.updateAppearances(font);
  }
}
